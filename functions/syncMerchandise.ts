// WHAT: Syncs local Merchandise products to BLOXoffice marketplace
// WHY: Keeps BLOXoffice catalog in sync with filmmaker's product inventory
//      BLOXoffice confirmed this endpoint is live as of March 2026
// AUTH: Admin only
// SDK: @base44/sdk@0.8.20

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        // WHAT: Verify admin authentication — only admins can trigger external syncs
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
        }

        // WHAT: Get environment-appropriate BLOXoffice API key
        // WHY: Filmmaker can toggle between test and live environments via SiteSettings
        const settings = await base44.asServiceRole.entities.SiteSettings.filter({
            setting_key: 'bloxoffice_environment'
        });
        const environment = settings && settings.length > 0 ? settings[0].value : 'live';
        const apiKey = environment === 'test'
            ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
            : Deno.env.get('BLOXOFFICE_API_KEY');

        if (!apiKey) {
            return Response.json({
                error: `${environment.toUpperCase()} BLOXoffice API key not configured`
            }, { status: 500 });
        }

        // WHAT: Fetch all active merchandise using service role
        // WHY: This function may be called from admin context — asServiceRole ensures
        //      it works regardless of whether a user session is attached
        const products = await base44.asServiceRole.entities.Merchandise.filter({ is_active: true });

        if (!products || products.length === 0) {
            return Response.json({ success: true, message: 'No active products to sync', synced: 0, failed: 0 });
        }

        const syncResults = [];

        for (const product of products) {
            try {
                // WHAT: Build the payload for BLOXoffice — using external_sync_id for deduplication
                // WHY: BLOXoffice uses external_sync_id to match our local record on subsequent syncs
                //      so updates don't create duplicate products on their platform
                const bloxofficeData = {
                    external_sync_id: product.id,  // Our local ID — BLOXoffice uses this for deduplication
                    title: product.title,
                    description: product.description || '',
                    price: product.price,
                    image_url: product.image_url || '',
                    product_type: product.product_type,
                    stock_quantity: product.stock_quantity || 0,
                    category: product.category,
                    is_active: product.is_active
                };

                // ⛔ NFT FUNCTIONALITY BLOCKED — legal hold, pending attorney approval
                // Do NOT add nft_config to bloxofficeData until legal clears.

                const response = await fetch('https://bloxoffice.net/functions/syncMerchandise', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify(bloxofficeData)
                });

                // WHAT: Handle BLOXoffice response — may return text/plain for valid JSON
                // WHY: Known BLOXoffice API quirk documented in project rules
                const bodyText = await response.text();
                let result = null;
                try { result = JSON.parse(bodyText); } catch { result = { raw: bodyText }; }

                if (!response.ok) {
                    throw new Error(
                        result?.error || `BLOXoffice returned ${response.status}` +
                        (response.status === 404 ? ' — endpoint may not be available' : '')
                    );
                }

                // WHAT: Store the BLOXoffice product ID back on our local record for future updates
                // WHY: Having their ID means future syncs can do an update instead of create
                if (result?.product_id || result?.id) {
                    await base44.asServiceRole.entities.Merchandise.update(product.id, {
                        bloxoffice_product_id: result.product_id || result.id,
                        last_synced_bloxoffice: new Date().toISOString()
                    });
                }

                syncResults.push({
                    product_id: product.id,
                    title: product.title,
                    status: 'success',
                    bloxoffice_id: result?.product_id || result?.id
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
            details: syncResults,
            environment
        });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});