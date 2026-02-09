import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { product_id, quantity, customer_email, customer_name } = await req.json();

    if (!product_id || !quantity) {
      return Response.json({ error: 'Missing required fields: product_id and quantity' }, { status: 400 });
    }

    // Get environment-appropriate API key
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

    // Call BLOXoffice backend function to create checkout session
    // Note: This assumes BLOXoffice exposes a 'createMerchandiseCheckout' function
    const response = await fetch('https://film-plan-go.base44.app/api/functions/createMerchandiseCheckout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BLOXOFFICE_API_KEY}`
      },
      body: JSON.stringify({
        product_id,
        quantity,
        customer_email: customer_email || user.email,
        customer_name: customer_name || user.full_name,
        success_url: `${new URL(req.url).origin}/Home?purchase=success`,
        cancel_url: `${new URL(req.url).origin}/Home?purchase=cancelled`
      })
    });

    if (!response.ok) {
      throw new Error(`BLOXoffice API error: ${response.statusText}`);
    }

    const { checkout_url } = await response.json();
    return Response.json({ checkout_url });

  } catch (error) {
    console.error('Error initiating BLOXoffice purchase:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});