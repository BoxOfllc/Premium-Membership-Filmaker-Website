// WHAT: Pushes locally-created publicist assets to the BLOXoffice filmmaker dashboard
// WHY: Filmmakers create marketing content on their site and need it available on BLOXoffice too
//      Uses the standard BLOXoffice API pattern (Bearer auth, environment toggle, JSON.parse fallback)
// NOTE: BLOXoffice endpoint "syncPublicistAssets" does NOT exist yet — this function is ready
//       for when BLOXoffice builds the matching receiver. Until then, it returns a clear status message.

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        // WHAT: Authenticate the request and verify admin role
        // WHY: Only admins should be able to sync publicist content to external platforms
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // WHAT: Parse the incoming payload — expects an array of asset objects to sync
        const { assets } = await req.json();

        if (!assets || !Array.isArray(assets) || assets.length === 0) {
            return Response.json({ error: 'No assets provided to sync' }, { status: 400 });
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
        const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID');

        if (!apiKey) {
            return Response.json({
                success: false,
                error: `${environment.toUpperCase()} BLOXoffice API key not configured`
            }, { status: 400 });
        }

        if (!movieId) {
            return Response.json({
                success: false,
                error: 'BLOXOFFICE_MOVIE_ID not configured'
            }, { status: 400 });
        }

        // WHAT: Format assets for the BLOXoffice API payload
        // WHY: BLOXoffice may expect a different shape — this mapping layer keeps it clean
        const payload = {
            movie_id: movieId,
            assets: assets.map(a => ({
                local_id: a.id,
                asset_type: a.asset_type,
                title: a.title,
                content: a.content,
                source: 'filmmaker_site',
                created_date: a.created_date,
                metadata: a.metadata || {}
            }))
        };

        // WHAT: Call the BLOXoffice syncPublicistAssets endpoint
        // WHY: This is the push direction — sending our local assets to BLOXoffice
        // NOTE: This endpoint does NOT exist on BLOXoffice yet — will return an error
        //       until BLOXoffice builds the matching receiver
        const response = await fetch('https://bloxoffice.net/functions/syncPublicistAssets', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(payload)
        });

        // WHAT: Handle BLOXoffice response — they may return text/plain for valid JSON
        // WHY: Known BLOXoffice API quirk documented in project rules
        const bodyText = await response.text();
        let parsed = null;
        try { parsed = JSON.parse(bodyText); } catch {}

        if (!response.ok) {
            // WHAT: Return structured error so the UI can show a helpful message
            // WHY: If BLOXoffice endpoint doesn't exist yet, we want a clear explanation
            return Response.json({
                success: false,
                error: parsed?.error || `BLOXoffice returned ${response.status}`,
                status_code: response.status,
                hint: response.status === 404
                    ? 'The BLOXoffice syncPublicistAssets endpoint is not yet available. Assets are saved locally and will sync when the endpoint is ready.'
                    : undefined
            });
        }

        // WHAT: On success, return the BLOXoffice response with any assigned remote IDs
        // WHY: We need to store bloxoffice_asset_id on our local records for future updates
        return Response.json({
            success: true,
            synced_count: assets.length,
            bloxoffice_response: parsed || bodyText,
            environment
        });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});