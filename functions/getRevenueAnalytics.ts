import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get environment-appropriate API key
        const settings = await base44.asServiceRole.entities.SiteSettings.filter({
            setting_key: 'bloxoffice_environment'
        });
        const environment = settings && settings.length > 0 ? settings[0].value : 'live';
        const apiKey = environment === 'test' 
            ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
            : Deno.env.get('BLOXOFFICE_API_KEY');
        if (!apiKey) {
            return Response.json({ error: 'API key not configured' }, { status: 500 });
        }

        const response = await fetch('https://bloxoffice.net/functions/getFilmmakerAnalytics', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                period: '30d',
                include_revenue: true
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            return Response.json({ 
                error: `BLOXoffice API error: ${response.status} ${response.statusText}`,
                details: errorText.substring(0, 200),
                endpoint: 'https://bloxoffice.net/functions/getFilmmakerAnalytics',
                method: 'POST'
            }, { status: response.status });
        }

        // Validate Content-Type before parsing — BLOXoffice may return HTML (SPA fallback) with 200 status
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            const bodyPreview = await response.text();
            return Response.json({ 
                error: 'BLOXoffice returned non-JSON response (possible SPA fallback)',
                details: `Content-Type: ${contentType}. Body preview: ${bodyPreview.substring(0, 150)}`,
                endpoint: 'https://bloxoffice.net/functions/getFilmmakerAnalytics'
            }, { status: 502 });
        }

        const data = await response.json();
        return Response.json(data);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});