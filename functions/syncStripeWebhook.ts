// WHAT: Handles Stripe webhook events — registers ticket purchases with BLOXoffice
//       and creates a local Transaction record for revenue tracking
// WHY: When a customer buys via filmmaker's direct Stripe, BLOXoffice needs to know
//      so it can generate the QR ticket and grant film access. The local Transaction
//      record feeds the waterfall revenue distribution system.
// AUTH: Webhook — Stripe signature verification (constructEventAsync for Deno)
//       Entity writes use base44.asServiceRole (bypasses RLS — safe because
//       Stripe signature is validated before any writes occur)
// 🔒 SACRED: Revenue split is 90% Filmmaker / 10% BLOXoffice — do not modify

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import Stripe from 'npm:stripe@17.5.0';

// WHAT: Revenue split constants for local tracking
// WHY: Makes the sacred 90/10 rule visible and easy to locate in the codebase
// 🔒 SACRED: Do not change these values without explicit owner approval
const FILMMAKER_REVENUE_SHARE = 0.90;
const PLATFORM_REVENUE_SHARE = 0.10;

Deno.serve(async (req) => {
  try {
    // Initialize Base44 client FIRST (before Stripe operations)
    const base44 = createClientFromRequest(req);
    
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    
    if (!stripeSecretKey) {
      return Response.json({ error: 'Stripe not configured' }, { status: 500 });
    }

    const stripe = new Stripe(stripeSecretKey, { apiVersion: '2024-12-18.acacia' });
    
    // Get the raw body for signature verification
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature || !stripeWebhookSecret) {
      console.error('Missing signature or webhook secret');
      return Response.json({ error: 'Webhook verification failed' }, { status: 400 });
    }

    // Verify webhook signature (MUST use async version with Deno)
    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(
        body,
        signature,
        stripeWebhookSecret
      );
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      
      // Extract ticket information from metadata or line items
      const customerEmail = session.customer_details?.email;
      const ticketType = session.metadata?.ticket_type || 'unknown';
      const productName = session.metadata?.product_name || 'Seed of Doubt Ticket';
      
      if (!customerEmail) {
        console.error('No customer email in session');
        return Response.json({ error: 'Missing customer email' }, { status: 400 });
      }

      // Get BLOXoffice API key
      const settings = await base44.asServiceRole.entities.SiteSettings.filter({
        setting_key: 'bloxoffice_environment'
      });
      const environment = settings && settings.length > 0 ? settings[0].value : 'live';
      const bloxofficeApiKey = environment === 'test' 
        ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
        : Deno.env.get('BLOXOFFICE_API_KEY');
      const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID');

      if (!bloxofficeApiKey) {
        console.error('BLOXoffice API key not configured');
        return Response.json({ error: 'BLOXoffice not configured' }, { status: 500 });
      }

      if (!movieId) {
        console.error('BLOXOFFICE_MOVIE_ID not configured');
        return Response.json({ error: 'BLOXOFFICE_MOVIE_ID not configured' }, { status: 500 });
      }

      // Register ticket purchase with BLOXoffice using confirmed API contract
      try {
        const customerName = session.customer_details?.name || '';
        
        const bloxofficeResponse = await fetch('https://bloxoffice.net/functions/registerExternalTicketPurchase', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${bloxofficeApiKey}`
          },
          body: JSON.stringify({
            movie_id: movieId,
            ticket_type: ticketType, // 'forevervision', 'sevenday', 'one_time', 'platform_rental'
            buyer_email: customerEmail,
            buyer_name: customerName,
            payment_reference_id: session.payment_intent || session.id, // Payment Intent ID or Session ID
            purchase_date: new Date(session.created * 1000).toISOString(),
            purchase_price: session.amount_total / 100, // Convert cents to dollars
            purchase_metadata: {
              stripe_customer_id: session.customer || null,
              stripe_checkout_session_id: session.id,
              product_name: productName,
              currency: session.currency
            },
            stripe_account_type: 'filmmaker_direct' // Required: identifies external purchase origin
          })
        });

        if (!bloxofficeResponse.ok) {
          const errorText = await bloxofficeResponse.text();
          console.error('BLOXoffice registration failed:', errorText);
          return Response.json({ 
            error: 'Failed to register with BLOXoffice', 
            details: errorText 
          }, { status: 500 });
        }

        // WHAT: Parse BLOXoffice response — may return text/plain for valid JSON
        // WHY: BLOXoffice API quirk documented in project rules
        const bloxofficeText = await bloxofficeResponse.text();
        let bloxofficeData;
        try {
          bloxofficeData = JSON.parse(bloxofficeText);
        } catch {
          bloxofficeData = { data: {} };
        }

        // WHAT: Create a local Transaction record for revenue tracking
        // WHY: The waterfall distribution system (distributeRevenue) processes
        //      Transaction records to attribute revenue to waterfall tiers.
        //      This only runs AFTER BLOXoffice registration succeeds — if
        //      BLOXoffice failed, we would have returned an error above,
        //      preventing orphaned Transaction records for unregistered tickets.
        // AUTH: Uses asServiceRole because this is a webhook handler (no user session).
        //       Safe because Stripe signature was validated at the top of this function.
        const grossAmount = session.amount_total / 100; // Stripe uses cents
        const bloxofficeTicketCode = bloxofficeData?.data?.access_code
          || bloxofficeData?.data?.ticket_code
          || null;

        await base44.asServiceRole.entities.Transaction.create({
          transaction_id: session.id,
          source: 'stripe_direct',
          transaction_date: new Date(session.created * 1000).toISOString(),
          gross_amount: grossAmount,
          filmmaker_share: grossAmount * FILMMAKER_REVENUE_SHARE,
          bloxoffice_share: grossAmount * PLATFORM_REVENUE_SHARE,
          ticket_type: session.metadata?.ticket_type || 'unknown',
          buyer_email: customerEmail,
          stripe_session_id: session.id,
          bloxoffice_ticket_code: bloxofficeTicketCode,
          is_distributed: false,
          notes: null
        });

        return Response.json({ 
          success: true, 
          message: 'Ticket registered with BLOXoffice and Transaction recorded',
          data: bloxofficeData.data
        });

      } catch (error) {
        console.error('Error registering with BLOXoffice:', error);
        return Response.json({ 
          error: 'BLOXoffice registration error', 
          details: error.message 
        }, { status: 500 });
      }
    }

    // Return success for other event types
    return Response.json({ success: true, event_type: event.type });

  } catch (error) {
    console.error('Webhook handler error:', error);
    return Response.json({ 
      error: 'Webhook processing failed', 
      details: error.message 
    }, { status: 500 });
  }
});