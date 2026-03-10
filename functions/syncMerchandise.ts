// WHAT: Syncs local Merchandise products to BLOXoffice marketplace
// WHY: Keeps BLOXoffice catalog in sync with filmmaker's product inventory
// STATUS: ⚠️ PARTIAL — BLOXoffice syncMerchandise endpoint unverified

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const apiKey = Deno.env.get('BLOXOFFICE_API_KEY');
        if (!apiKey) {
            return Response.json({ error: 'BLOXoffice API key not configured' }, { status: 500 });
        }

        // Get all active merchandise
        const products = await base44.entities.Merchandise.filter({ is_active: true });

        // Sync each product with BLOXoffice
        const syncResults = [];
        for (const product of products) {
            try {
                // Prepare product data for BLOXoffice
                const bloxofficeData = {
                    title: product.title,
                    description: product.description,
                    price: product.price,
                    image_url: product.image_url,
                    product_type: product.product_type,
                    stock_quantity: product.stock_quantity || 0,
                    metadata: {
                        category: product.category,
                        film: 'Seed of Doubt'
                    }
                };

                // Add NFT-specific data if applicable
                if (product.product_type === 'nft') {
                    bloxofficeData.nft_config = {
                        contract_address: product.nft_contract_address,
                        metadata_url: product.nft_metadata_url,
                        is_serialized: true
                    };
                }

                // Make API call to BLOXoffice
                // Note: This endpoint may need to be confirmed with BLOXoffice
                const response = await fetch('https://bloxoffice.net/functions/syncMerchandise', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify(bloxofficeData)
                });

                if (!response.ok) {
                    throw new Error(`BLOXoffice API error: ${response.status}`);
                }

                const result = await response.json();
                
                // Update local product with BLOXoffice ID if returned
                if (result.product_id) {
                    await base44.asServiceRole.entities.Merchandise.update(product.id, {
                        bloxoffice_product_id: result.product_id
                    });
                }

                syncResults.push({
                    product_id: product.id,
                    title: product.title,
                    status: 'success',
                    bloxoffice_id: result.product_id
                });
            } catch (error) {
                syncResults.push({
                    product_id: product.id,
                    title: product.title,
                    status: 'error',
                    error: error.message
                });
            }
        }

        return Response.json({
            success: true,
            synced: syncResults.filter(r => r.status === 'success').length,
            failed: syncResults.filter(r => r.status === 'error').length,
            details: syncResults
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});