// WHAT: Creates or updates products and prices on the filmmaker's Stripe account
// WHY: Products must exist in Stripe before customers can checkout — this syncs the catalog
// AUTH: Admin only — filmmaker manages their own Stripe product catalog

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import Stripe from 'npm:stripe@17.5.0';

Deno.serve(async (req) => {
  const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
  
  if (!stripeSecretKey) {
    return Response.json({ error: 'Stripe API key not configured' }, { status: 500 });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2024-12-18.acacia',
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
          // WHAT: Product already has a Stripe ID in our DB — update it
          // WHY: Avoids creating duplicates — we know this product exists in Stripe
          stripeProduct = await stripe.products.update(
            productData.stripe_product_id,
            {
              name: productData.name,
              description: productData.description || '',
              metadata: productData.metadata || {},
              tax_code: productData.tax_code || undefined,
            }
          );
          
          // WHAT: Create new price (Stripe best practice — prices are immutable)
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
          // WHAT: No stripe_product_id stored — search Stripe by name to prevent duplicates
          // WHY: Previous sync runs may have created the product but failed to save the ID back,
          //      or admin may have manually created it in Stripe dashboard
          const existingProducts = await stripe.products.search({
            query: `name:'${productData.name.replace(/'/g, "\\'")}'`,
          });

          if (existingProducts.data.length > 0) {
            // WHAT: Found existing product in Stripe — use it instead of creating duplicate
            stripeProduct = existingProducts.data[0];
            console.log('✓ Found existing Stripe product by name:', stripeProduct.id, productData.name);

            // Update its details to match current state
            await stripe.products.update(stripeProduct.id, {
              description: productData.description || '',
              metadata: productData.metadata || {},
              tax_code: productData.tax_code || undefined,
            });
          } else {
            // WHAT: Genuinely new product — create in Stripe
            stripeProduct = await stripe.products.create({
              name: productData.name,
              description: productData.description || '',
              metadata: productData.metadata || {},
              tax_code: productData.tax_code || undefined,
            });
            console.log('✓ Created new Stripe product:', stripeProduct.id, productData.name);
          }

          stripePrice = await stripe.prices.create({
            product: stripeProduct.id,
            unit_amount: Math.round(productData.price * 100),
            currency: 'usd',
            metadata: productData.metadata || {},
          });

          await stripe.products.update(stripeProduct.id, {
            default_price: stripePrice.id,
          });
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