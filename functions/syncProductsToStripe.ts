import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.10.0';

Deno.serve(async (req) => {
  const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
  
  if (!stripeSecretKey) {
    return Response.json({ error: 'Stripe API key not configured' }, { status: 500 });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2023-10-16',
  });

  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }
    
    const { products } = await req.json();

    if (!products || !Array.isArray(products)) {
      return Response.json({ error: 'Invalid products array' }, { status: 400 });
    }

    const results = [];
    const errors = [];

    for (const productData of products) {
      try {
        const stripeProduct = await stripe.products.create({
          name: productData.name,
          description: productData.description || '',
          metadata: {
            ...productData.metadata,
            campaign: productData.metadata.campaign || '',
            referral_partner: productData.metadata.referral_partner || '',
          },
        });

        const stripePrice = await stripe.prices.create({
          product: stripeProduct.id,
          unit_amount: Math.round(productData.price * 100),
          currency: 'usd',
          metadata: productData.metadata,
        });

        await base44.entities.Merchandise.update(productData.id, {
          stripe_product_id: stripeProduct.id,
          stripe_price_id: stripePrice.id,
          last_synced: new Date().toISOString(),
        });

        results.push({
          name: productData.name,
          stripe_product_id: stripeProduct.id,
          stripe_price_id: stripePrice.id,
          success: true,
        });

        console.log('✓ Created Stripe product:', stripeProduct.id, productData.name);
      } catch (error) {
        console.error('✗ Error creating product:', productData.name, error);
        errors.push({
          name: productData.name,
          error: error.message,
        });
      }
    }

    return Response.json({
      success: true,
      results,
      errors,
      summary: {
        total: products.length,
        succeeded: results.length,
        failed: errors.length,
      },
    });
  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});