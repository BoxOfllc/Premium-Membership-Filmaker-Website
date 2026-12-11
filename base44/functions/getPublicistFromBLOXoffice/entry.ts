// WHAT: Pulls publicist assets from the BLOXoffice filmmaker dashboard into this site
// WHY: Filmmakers may create marketing content on BLOXoffice and want it available here too
//      This is the "pull" direction — importing from BLOXoffice to local
//      Now supports asset_type, limit, and offset filters for granular pulling
// AUTH: Admin only
// SDK: @base44/sdk@0.8.20

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        // WHAT: Authenticate the request and verify admin role
        // WHY: Only admins should be able to import content from external platforms
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // WHAT: Parse optional filter parameters from the frontend request
        // WHY: BLOXoffice supports asset_type, limit, offset for pagination and filtering
        const body = await req.json().catch(() => ({}));
        const { asset_type, limit, offset } = body;

        // WHAT: Get environment-appropriate BLOXoffice API key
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

        // WHAT: Build the request body — include optional filters if provided
        // WHY: Allows the frontend to pull only specific asset types, or paginate large lists
        const requestBody = { movie_id: movieId };
        if (asset_type) requestBody.asset_type = asset_type;
        if (limit) requestBody.limit = limit;
        if (offset) requestBody.offset = offset;

        // WHAT: Call the BLOXoffice getPublicistAssets endpoint
        const response = await fetch('https://bloxoffice.net/functions/getPublicistAssets', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(requestBody)
        });

        // WHAT: Handle BLOXoffice response — they may return text/plain for valid JSON
        const bodyText = await response.text();
        let parsed = null;
        try { parsed = JSON.parse(bodyText); } catch {}

        if (!response.ok) {
            return Response.json({
                success: false,
                error: parsed?.error || `BLOXoffice returned ${response.status}`,
                status_code: response.status,
                hint: response.status === 404
                    ? 'The BLOXoffice getPublicistAssets endpoint is not yet available. This feature will work once BLOXoffice adds publicist sync support.'
                    : undefined
            });
        }

        // WHAT: Return the assets from BLOXoffice for the UI to display and optionally import
        // WHY: The frontend will let the filmmaker choose which assets to import locally
        const remoteAssets = parsed?.assets || [];

        return Response.json({
            success: true,
            assets: remoteAssets,
            count: remoteAssets.length,
            environment,
            filters_applied: { asset_type, limit, offset }
        });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});