import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

async function verifyShopifyHmac(body, hmacHeader, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
  const computedHmac = btoa(String.fromCharCode(...new Uint8Array(signature)));
  return computedHmac === hmacHeader;
}

Deno.serve(async (req) => {
  // Only accept POST
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-Shopify-Hmac-Sha256, X-Shopify-Topic, X-Shopify-Shop-Domain'
      }
    });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const shopifySecret = Deno.env.get('SHOPIFY_WEBHOOK_SECRET');
    if (!shopifySecret) {
      console.error('SHOPIFY_WEBHOOK_SECRET not configured');
      return Response.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }

    // Get raw body and Shopify headers
    const body = await req.text();
    const hmacHeader = req.headers.get('x-shopify-hmac-sha256');
    const shopifyTopic = req.headers.get('x-shopify-topic');
    const shopifyDomain = req.headers.get('x-shopify-shop-domain');

    if (!hmacHeader) {
      console.error('Missing Shopify HMAC header');
      return Response.json({ error: 'Missing signature' }, { status: 401 });
    }

    // Verify HMAC signature
    const isValid = await verifyShopifyHmac(body, hmacHeader, shopifySecret);
    if (!isValid) {
      console.error('Invalid Shopify webhook signature');
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    console.log(`Received Shopify webhook: ${shopifyTopic} from ${shopifyDomain}`);

    const payload = JSON.parse(body);

    // Initialize Base44 client with service role for webhook processing
    const base44 = createClientFromRequest(req);
    const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID') || '';

    // Handle different Shopify webhook topics
    if (shopifyTopic === 'orders/create' || shopifyTopic === 'orders/paid') {
      // Process each line item as a separate MerchandisePurchase
      const lineItems = payload.line_items || [];
      const createdRecords = [];

      for (const item of lineItems) {
        const purchaseData = {
          order_id: String(payload.id),
          source: 'shopify',
          customer_email: payload.email || payload.customer?.email || '',
          customer_name: [payload.customer?.first_name, payload.customer?.last_name].filter(Boolean).join(' ') || '',
          product_title: item.title || 'Unknown Product',
          product_sku: item.sku || item.variant_title || '',
          quantity: item.quantity || 1,
          unit_price: parseFloat(item.price) || 0,
          total_price: parseFloat(item.price) * (item.quantity || 1),
          currency: payload.currency || 'USD',
          status: payload.financial_status === 'paid' ? 'paid' : 'pending',
          fulfillment_status: payload.fulfillment_status || 'unfulfilled',
          bloxoffice_movie_id: movieId,
          shopify_order_number: payload.name || `#${payload.order_number}`,
          metadata: {
            shopify_domain: shopifyDomain,
            shopify_product_id: String(item.product_id || ''),
            shopify_variant_id: String(item.variant_id || ''),
            shopify_line_item_id: String(item.id || ''),
            tags: payload.tags || '',
            note: payload.note || ''
          }
        };

        // Add shipping address if present
        if (payload.shipping_address) {
          purchaseData.shipping_address = {
            address1: payload.shipping_address.address1 || '',
            address2: payload.shipping_address.address2 || '',
            city: payload.shipping_address.city || '',
            province: payload.shipping_address.province || '',
            zip: payload.shipping_address.zip || '',
            country: payload.shipping_address.country || ''
          };
        }

        const record = await base44.asServiceRole.entities.MerchandisePurchase.create(purchaseData);
        createdRecords.push(record);
      }

      console.log(`Created ${createdRecords.length} MerchandisePurchase records for order ${payload.name}`);

      // Optionally notify BLOXoffice about the sale
      const bloxofficeApiKey = Deno.env.get('BLOXOFFICE_API_KEY');
      if (bloxofficeApiKey && movieId) {
        try {
          await fetch('https://bloxoffice.net/functions/receiveShopifyWebhook', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${bloxofficeApiKey}`
            },
            body: JSON.stringify({
              movie_id: movieId,
              order_id: String(payload.id),
              order_number: payload.name,
              customer_email: payload.email,
              total_price: parseFloat(payload.total_price),
              currency: payload.currency,
              line_items: lineItems.map(item => ({
                title: item.title,
                sku: item.sku,
                quantity: item.quantity,
                price: parseFloat(item.price)
              })),
              source: 'shopify',
              shopify_domain: shopifyDomain
            })
          });
          console.log('BLOXoffice notified of Shopify sale');
        } catch (bloxError) {
          console.error('Failed to notify BLOXoffice (non-blocking):', bloxError.message);
        }
      }

      return Response.json({
        success: true,
        message: `Processed ${createdRecords.length} items from order ${payload.name}`,
        records_created: createdRecords.length
      });
    }

    if (shopifyTopic === 'orders/fulfilled') {
      // Update fulfillment status for existing records
      const existingRecords = await base44.asServiceRole.entities.MerchandisePurchase.filter({
        order_id: String(payload.id),
        source: 'shopify'
      });

      let updatedCount = 0;
      for (const record of existingRecords) {
        await base44.asServiceRole.entities.MerchandisePurchase.update(record.id, {
          fulfillment_status: 'fulfilled',
          status: 'fulfilled'
        });
        updatedCount++;
      }

      console.log(`Updated ${updatedCount} records to fulfilled for order ${payload.name}`);
      return Response.json({ success: true, records_updated: updatedCount });
    }

    if (shopifyTopic === 'orders/refunded' || shopifyTopic === 'refunds/create') {
      // Mark as refunded
      const existingRecords = await base44.asServiceRole.entities.MerchandisePurchase.filter({
        order_id: String(payload.id || payload.order_id),
        source: 'shopify'
      });

      let updatedCount = 0;
      for (const record of existingRecords) {
        await base44.asServiceRole.entities.MerchandisePurchase.update(record.id, {
          status: 'refunded'
        });
        updatedCount++;
      }

      console.log(`Marked ${updatedCount} records as refunded for order ${payload.name || payload.id}`);
      return Response.json({ success: true, records_updated: updatedCount });
    }

    // Acknowledge but don't process other topics
    console.log(`Ignoring unhandled Shopify topic: ${shopifyTopic}`);
    return Response.json({ success: true, message: `Topic ${shopifyTopic} acknowledged but not processed` });

  } catch (error) {
    console.error('Shopify webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});