import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.5.0';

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
      const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID') || '6987ec81c4c27593a98b64ae';

      if (!bloxofficeApiKey) {
        console.error('BLOXoffice API key not configured');
        return Response.json({ error: 'BLOXoffice not configured' }, { status: 500 });
      }

      // Register ticket purchase with BLOXoffice
      try {
        const bloxofficeResponse = await fetch('https://bloxoffice.net/functions/registerExternalTicketPurchase', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${bloxofficeApiKey}`
          },
          body: JSON.stringify({
            movie_id: movieId,
            ticket_type: ticketType,
            buyer_email: customerEmail,
            external_payment_id: session.payment_intent,
            external_payment_method: 'stripe_direct',
            amount_paid: session.amount_total / 100, // Convert cents to dollars
            currency: session.currency,
            product_name: productName,
            purchase_date: new Date().toISOString()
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

        const bloxofficeData = await bloxofficeResponse.json();
        console.log('Successfully registered ticket with BLOXoffice:', bloxofficeData);

        return Response.json({ 
          success: true, 
          message: 'Ticket registered with BLOXoffice',
          ticket_code: bloxofficeData.ticket_code 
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