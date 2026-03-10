// WHAT: Creates or updates products and prices on the filmmaker's Stripe account
// WHY: Products must exist in Stripe before customers can checkout — this syncs the catalog
// AUTH: Admin only — filmmaker manages their own Stripe product catalog

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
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
        let stripeProduct;
        let stripePrice;

        if (productData.stripe_product_id) {
          // Product exists in Stripe - update it
          stripeProduct = await stripe.products.update(
            productData.stripe_product_id,
            {
              name: productData.name,
              description: productData.description || '',
              metadata: productData.metadata || {},
              tax_code: productData.tax_code || undefined,
            }
          );
          
          // Create new price (Stripe best practice)
          stripePrice = await stripe.prices.create({
            product: stripeProduct.id,
            unit_amount: Math.round(productData.price * 100),
            currency: 'usd',
            metadata: productData.metadata || {},
          });

          await stripe.products.update(stripeProduct.id, {
            default_price: stripePrice.id,
          });

          console.log('✓ Updated Stripe product:', stripeProduct.id, productData.name);

        } else {
          // Product doesn't exist - create new
          stripeProduct = await stripe.products.create({
            name: productData.name,
            description: productData.description || '',
            metadata: productData.metadata || {},
            tax_code: productData.tax_code || undefined,
          });

          stripePrice = await stripe.prices.create({
            product: stripeProduct.id,
            unit_amount: Math.round(productData.price * 100),
            currency: 'usd',
            metadata: productData.metadata || {},
          });

          await stripe.products.update(stripeProduct.id, {
            default_price: stripePrice.id,
          });

          console.log('✓ Created Stripe product:', stripeProduct.id, productData.name);
        }

        await base44.asServiceRole.entities.Merchandise.update(productData.id, {
          stripe_product_id: stripeProduct.id,
          stripe_price_id: stripePrice.id,
          last_synced: new Date().toISOString(),
        });

        results.push({
          id: productData.id,
          name: productData.name,
          stripe_product_id: stripeProduct.id,
          stripe_price_id: stripePrice.id,
          success: true,
        });

      } catch (error) {
        console.error('✗ Error syncing product:', productData.name, error);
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