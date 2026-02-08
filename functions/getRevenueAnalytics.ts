import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const apiKey = Deno.env.get('BLOXOFFICE_API_KEY');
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
                details: errorText,
                endpoint: 'https://bloxoffice.net/functions/getFilmmakerAnalytics',
                method: 'POST'
            }, { status: response.status });
        }

        const data = await response.json();
        return Response.json(data);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});