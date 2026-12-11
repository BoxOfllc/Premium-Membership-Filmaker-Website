// WHAT: Creates a BLOXoffice-hosted checkout session for merchandise purchases
// WHY: Routes merchandise payments through BLOXoffice's Stripe account (90/10 revenue split)
//      Frontend calls this proxy — never touches BLOXoffice API directly

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // WHAT: Validate request origin against allowlist
    // WHY: Prevents unauthorized sites from initiating merchandise checkouts
    const origin = req.headers.get('origin');
    const allowedOrigins = [
      'https://www.seedofdoubtmovie.com',
      'https://seedofdoubtmovie.com',
      'https://preview--seed-of-doubt.base44.app'
    ];
    if (origin && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      return Response.json({ error: 'Forbidden origin' }, { status: 403 });
    }

    const { product_id, quantity, customer_email, customer_name } = await req.json();

    if (!product_id || !quantity || !customer_email) {
      return Response.json({ error: 'Missing required fields: product_id, quantity, and customer_email' }, { status: 400 });
    }

    // WHAT: Get environment-appropriate API key (test vs live)
    // WHY: Allows filmmaker to test purchases in sandbox mode before going live
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({
      setting_key: 'bloxoffice_environment'
    });
    const environment = settings && settings.length > 0 ? settings[0].value : 'live';
    const BLOXOFFICE_API_KEY = environment === 'test' 
      ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
      : Deno.env.get('BLOXOFFICE_API_KEY');
    
    if (!BLOXOFFICE_API_KEY) {
      return Response.json({ error: 'BLOXoffice API key not configured' }, { status: 500 });
    }

    // WHAT: Call BLOXoffice to create a merchandise checkout session
    // WHY: BLOXoffice handles Stripe checkout on their account, applies revenue split
    // NOTE: Domain corrected from film-plan-go.base44.app to bloxoffice.net
    const response = await fetch('https://bloxoffice.net/functions/createMerchandiseCheckout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BLOXOFFICE_API_KEY}`
      },
      body: JSON.stringify({
        product_id,
        quantity,
        customer_email,
        customer_name: customer_name || '',
        success_url: 'https://www.seedofdoubtmovie.com/Home?purchase=success',
        cancel_url: 'https://www.seedofdoubtmovie.com/Home?purchase=cancelled'
      })
    });

    if (!response.ok) {
      throw new Error(`BLOXoffice API error: ${response.statusText}`);
    }

    // WHY: BLOXoffice may return text/plain Content-Type for valid JSON
    const bodyText = await response.text();
    let data;
    try {
      data = JSON.parse(bodyText);
    } catch (parseErr) {
      return Response.json({ 
        error: 'BLOXoffice returned non-JSON response',
        details: bodyText.substring(0, 150)
      }, { status: 502 });
    }

    return Response.json({ checkout_url: data.checkout_url });

  } catch (error) {
    console.error('Error initiating BLOXoffice purchase:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});