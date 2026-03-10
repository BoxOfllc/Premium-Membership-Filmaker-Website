// WHAT: Initiates a BLOXoffice-hosted ticket checkout (primary purchase flow)
// WHY: BLOXoffice handles Stripe checkout on their account — 90% filmmaker / 10% BLOXoffice split
// AUTH: Public function with origin whitelisting — no user auth required

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Validate origin to prevent abuse
    const origin = req.headers.get('origin');
    // WHAT: Origin allowlist — production domains + Base44 preview
    // WHY: Prevents unauthorized sites from initiating ticket checkouts
    const allowedOrigins = ['https://www.seedofdoubtmovie.com', 'https://seedofdoubtmovie.com', 'https://preview--seed-of-doubt.base44.app'];
    if (origin && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      return Response.json({ error: 'Forbidden origin' }, { status: 403 });
    }
    
    // Get authenticated user (if any)
    let userEmail = null;
    try {
      const user = await base44.auth.me();
      if (user && user.email) {
        userEmail = user.email;
      }
    } catch (error) {
      // User not authenticated - that's okay, we'll require email in request
      console.log('User not authenticated, will use provided email');
    }
    
    // Get environment-appropriate API key
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({
      setting_key: 'bloxoffice_environment'
    });
    const environment = settings && settings.length > 0 ? settings[0].value : 'live';
    const apiKey = environment === 'test' 
      ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
      : Deno.env.get('BLOXOFFICE_API_KEY');
    const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID');

    if (!apiKey) {
      return Response.json({ 
        success: false,
        error: 'BLOXoffice API key not configured. Please contact support.' 
      }, { status: 500 });
    }

    if (!movieId) {
      return Response.json({ 
        success: false,
        error: 'BLOXOFFICE_MOVIE_ID not configured. Please contact support.' 
      }, { status: 500 });
    }

    const { ticketType, buyerEmail } = await req.json();

    // Use authenticated user email if available, otherwise require it in request
    const finalEmail = userEmail || buyerEmail;

    if (!ticketType) {
      return Response.json({ 
        success: false,
        error: 'Ticket type is required' 
      }, { status: 400 });
    }

    if (!finalEmail) {
      return Response.json({ 
        success: false,
        error: 'Email address is required. Please provide your email or log in.' 
      }, { status: 400 });
    }

    const response = await fetch('https://bloxoffice.net/functions/initiateFilmmakerCheckout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        movie_id: movieId,
        ticket_type: ticketType,
        buyer_email: finalEmail,
        payment_method: 'stripe'
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('BLOXoffice API error:', errorText);
      return Response.json({ 
        success: false,
        error: `Unable to initiate checkout. BLOXoffice API returned: ${response.status}`,
        details: errorText
      }, { status: response.status });
    }

    const data = await response.json();
    return Response.json({
      success: true,
      ...data
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return Response.json({ 
      success: false,
      error: 'An unexpected error occurred during checkout. Please try again or contact support.',
      details: error.message 
    }, { status: 500 });
  }
});