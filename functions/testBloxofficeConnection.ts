import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const apiKey = Deno.env.get("BLOXOFFICE_API_KEY");
        
        // Diagnostic info
        const diagnostics = {
            apiKeyExists: !!apiKey,
            apiKeyLength: apiKey ? apiKey.length : 0,
            apiKeyPrefix: apiKey ? apiKey.substring(0, 8) + '...' : 'not set',
            timestamp: new Date().toISOString()
        };

        if (!apiKey) {
            return Response.json({ 
                success: false,
                error: 'BLOXOFFICE_API_KEY not configured',
                diagnostics 
            });
        }

        // Test different possible endpoints
        const endpoints = [
            'https://bloxoffice.net/api/filmmaker/analytics',
            'https://bloxoffice.net/api/v1/filmmaker/analytics',
            'https://api.bloxoffice.net/filmmaker/analytics',
            'https://bloxoffice.net/getFilmmakerAnalytics'
        ];

        const results = [];

        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                        'X-API-Key': apiKey
                    }
                });

                results.push({
                    endpoint,
                    status: response.status,
                    statusText: response.statusText,
                    headers: Object.fromEntries(response.headers.entries()),
                    bodyPreview: await response.text().then(text => text.substring(0, 500))
                });
            } catch (error) {
                results.push({
                    endpoint,
                    error: error.message
                });
            }
        }

        return Response.json({
            success: true,
            diagnostics,
            endpointTests: results,
            recommendation: 'Check which endpoint returns a 200 status or valid data'
        });
    } catch (error) {
        return Response.json({ 
            success: false,
            error: error.message,
            stack: error.stack 
        }, { status: 500 });
    }
});