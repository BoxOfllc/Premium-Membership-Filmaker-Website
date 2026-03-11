// WHAT: Syncs physical products to BLOXoffice for marketplace listing
// WHY: BLOXoffice handles the marketplace storefront — products must be registered there
// NOTE: Uses BLOXOFFICE_BASE_URL env var — verify it points to bloxoffice.net/functions

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  const bloxofficeApiKey = Deno.env.get('BLOXOFFICE_API_KEY');
  // WHAT: Get BLOXoffice base URL from environment, with correct fallback
  // WHY: Previously had wrong fallback domain (film-plan-go.base44.app)
  const bloxofficeBaseUrl = Deno.env.get('BLOXOFFICE_BASE_URL') || 'https://bloxoffice.net/functions';

  if (!bloxofficeApiKey) {
    return Response.json({ error: 'BLOXoffice API key not configured' }, { status: 500 });
  }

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

    const physicalProducts = products.filter(p => p.type.startsWith('physical'));
    
    for (const product of physicalProducts) {
      try {
        // WHAT: Skip products that already have a BLOXoffice product ID — they're already synced
        // WHY: Prevents creating duplicate products in BLOXoffice on repeated sync clicks
        if (product.bloxoffice_product_id) {
          console.log('⏭ Skipping already-synced product:', product.name, '→', product.bloxoffice_product_id);
          results.push({
            name: product.name,
            bloxoffice_product_id: product.bloxoffice_product_id,
            success: true,
            skipped: true,
          });
          continue;
        }

        const bloxofficeProduct = {
          title: product.name,
          product_type: product.type.replace('physical_', ''),
          price: product.price,
          image_url: product.image_url || '',
          stock_quantity: product.stock || 0,
          is_active: true,
          category: 'physical_media',
          display_order: 0,
          custom_attributes: JSON.stringify({
            film: product.metadata?.film || 'Seed of Doubt',
            edition: product.metadata?.edition,
            territory: product.metadata?.territory,
          }),
        };

        const response = await fetch(`${bloxofficeBaseUrl}/createMerchandise`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${bloxofficeApiKey}`,
          },
          body: JSON.stringify(bloxofficeProduct),
        });

        if (!response.ok) {
          throw new Error(`BLOXoffice API error: ${response.statusText}`);
        }

        const bloxofficeData = await response.json();

        await base44.entities.Merchandise.update(product.id, {
          bloxoffice_product_id: bloxofficeData.product_id,
          last_synced_bloxoffice: new Date().toISOString(),
        });

        results.push({
          name: product.name,
          bloxoffice_product_id: bloxofficeData.product_id,
          success: true,
        });

        console.log('✓ Synced to BLOXoffice:', product.name);
      } catch (error) {
        console.error('✗ Error syncing product:', product.name, error);
        errors.push({
          name: product.name,
          error: error.message,
        });
      }
    }

    return Response.json({
      success: true,
      results,
      errors,
      summary: {
        total: physicalProducts.length,
        succeeded: results.length,
        failed: errors.length,
      },
    });
  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});