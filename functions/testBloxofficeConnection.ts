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
        const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID');

        const diagnostics = {
            environment,
            apiKeyExists: !!apiKey,
            apiKeyLength: apiKey ? apiKey.length : 0,
            apiKeyPrefix: apiKey ? apiKey.substring(0, 8) + '...' : 'not set',
            movieIdExists: !!movieId,
            movieId: movieId || 'not set',
            timestamp: new Date().toISOString()
        };

        if (!apiKey) {
            return Response.json({ 
                success: false,
                error: `${environment.toUpperCase()} BLOXOFFICE API key not configured`,
                diagnostics,
                tests: []
            });
        }

        const tests = [];

        // Test 1: apiStatus health check (no auth needed)
        try {
            const statusRes = await fetch('https://bloxoffice.net/functions/apiStatus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const statusData = await statusRes.text();
            let parsed = null;
            try { parsed = JSON.parse(statusData); } catch {}
            tests.push({
                name: 'API Status Health Check',
                endpoint: 'https://bloxoffice.net/functions/apiStatus',
                status: statusRes.status,
                success: statusRes.ok,
                data: parsed || statusData.substring(0, 500)
            });
        } catch (err) {
            tests.push({
                name: 'API Status Health Check',
                endpoint: 'https://bloxoffice.net/functions/apiStatus',
                success: false,
                error: err.message
            });
        }

        // Test 2: getFilmmakerAnalytics (auth required)
        try {
            const analyticsRes = await fetch('https://bloxoffice.net/functions/getFilmmakerAnalytics', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({ period: '30d', include_revenue: true })
            });
            const contentType = analyticsRes.headers.get('content-type') || '';
            const isJson = contentType.includes('application/json');
            const bodyText = await analyticsRes.text();
            let parsed = null;
            if (isJson) { try { parsed = JSON.parse(bodyText); } catch {} }
            tests.push({
                name: 'Revenue Analytics',
                endpoint: 'https://bloxoffice.net/functions/getFilmmakerAnalytics',
                status: analyticsRes.status,
                success: analyticsRes.ok && isJson,
                contentType,
                isJson,
                data: parsed ? { 
                    hasRevenue: parsed.totalRevenue !== undefined,
                    hasSales: parsed.totalSales !== undefined,
                    fields: Object.keys(parsed).slice(0, 15)
                } : bodyText.substring(0, 300)
            });
        } catch (err) {
            tests.push({
                name: 'Revenue Analytics',
                endpoint: 'https://bloxoffice.net/functions/getFilmmakerAnalytics',
                success: false,
                error: err.message
            });
        }

        // Test 3: getMovieDataAPI (auth required)
        if (movieId) {
            try {
                const movieRes = await fetch('https://bloxoffice.net/functions/getMovieDataAPI', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({ movie_id: movieId })
                });
                const contentType = movieRes.headers.get('content-type') || '';
                const bodyText = await movieRes.text();
                let parsed = null;
                try { parsed = JSON.parse(bodyText); } catch {}
                tests.push({
                    name: 'Movie Data API',
                    endpoint: 'https://bloxoffice.net/functions/getMovieDataAPI',
                    status: movieRes.status,
                    success: movieRes.ok,
                    data: parsed ? { fields: Object.keys(parsed).slice(0, 10) } : bodyText.substring(0, 300)
                });
            } catch (err) {
                tests.push({
                    name: 'Movie Data API',
                    endpoint: 'https://bloxoffice.net/functions/getMovieDataAPI',
                    success: false,
                    error: err.message
                });
            }
        }

        const allPassed = tests.every(t => t.success);

        return Response.json({
            success: allPassed,
            summary: allPassed 
                ? 'All BLOXoffice endpoints responding correctly' 
                : `${tests.filter(t => t.success).length}/${tests.length} tests passed`,
            diagnostics,
            tests
        });
    } catch (error) {
        return Response.json({ 
            success: false,
            error: error.message
        }, { status: 500 });
    }
});