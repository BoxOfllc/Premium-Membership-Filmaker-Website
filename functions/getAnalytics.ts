// WHAT: Proxies analytics requests to BLOXoffice API
// WHY: Admin needs to see ticket sales, revenue, and performance metrics
// AUTH: Admin only — uses getFilmmakerAnalytics endpoint with X-API-Key header

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  // WHAT: CORS headers — restricted to known origins only
  // WHY: Admin-only function but still uses proper origin validation
  const requestOrigin = req.headers.get('origin') || '';
  const allowedOrigins = [
    'https://www.seedofdoubtmovie.com',
    'https://seedofdoubtmovie.com',
    'https://preview--seed-of-doubt.base44.app'
  ];
  const validOrigin = allowedOrigins.some(allowed => requestOrigin.startsWith(allowed));
  const corsHeaders = {
    'Access-Control-Allow-Origin': validOrigin ? requestOrigin : allowedOrigins[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    // Authenticate and verify admin role
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized: Admin access required' }),
        { status: 403, headers: corsHeaders }
      );
    }

    // Get credentials from environment (SECURE!)
    // WHAT: Get credentials from environment (SECURE — never sent to frontend)
    // NOTE: This function uses MOVIE_ID env var — other functions use BLOXOFFICE_MOVIE_ID
    //       Consider standardizing to BLOXOFFICE_MOVIE_ID for consistency
    const BLOXOFFICE_API_KEY = Deno.env.get('BLOXOFFICE_API_KEY');
    const BLOXOFFICE_API_URL = Deno.env.get('BLOXOFFICE_BASE_URL');
    const MOVIE_ID = Deno.env.get('MOVIE_ID');

    if (!BLOXOFFICE_API_KEY) {
      console.error('[Analytics Proxy] BLOXOFFICE_API_KEY not configured');
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Configuration error - BLOXOFFICE_API_KEY not configured. Please add to Base44 secrets.' 
        }),
        { status: 500, headers: corsHeaders }
      );
    }

    if (!BLOXOFFICE_API_URL) {
      console.error('[Analytics Proxy] BLOXOFFICE_BASE_URL not configured');
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Configuration error - BLOXOFFICE_BASE_URL not configured. Please add to Base44 secrets.' 
        }),
        { status: 500, headers: corsHeaders }
      );
    }

    if (!MOVIE_ID) {
      console.error('[Analytics Proxy] MOVIE_ID not configured');
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Configuration error - MOVIE_ID not configured. Please add to Base44 secrets.' 
        }),
        { status: 500, headers: corsHeaders }
      );
    }

    // Parse query parameters
    const url = new URL(req.url);
    const startDate = url.searchParams.get('startDate') || '';
    const endDate = url.searchParams.get('endDate') || '';
    const groupBy = url.searchParams.get('groupBy') || 'day';

    // Build BLOXoffice API URL with params
    const params = new URLSearchParams({
      movieId: MOVIE_ID,
      startDate,
      endDate,
      groupBy,
    });

    console.log(`[Analytics Proxy] Fetching data for movie: ${MOVIE_ID}`);

    // Call BLOXoffice API
    const response = await fetch(
      `${BLOXOFFICE_API_URL}/api/functions/getFilmmakerAnalytics?${params}`,
      {
        headers: {
          'X-API-Key': BLOXOFFICE_API_KEY,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Analytics Proxy] BLOXoffice API error:', errorText);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Failed to fetch analytics - please try again' 
        }),
        { status: response.status, headers: corsHeaders }
      );
    }

    const data = await response.json();

    console.log(`[Analytics Proxy] Data retrieved:`, data.success ? 'SUCCESS' : 'FAILED');

    // Forward response to frontend
    return new Response(
      JSON.stringify(data),
      { status: 200, headers: corsHeaders }
    );

  } catch (error) {
    console.error('[Analytics Proxy] Error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'Failed to fetch analytics - please try again' 
      }),
      { status: 500, headers: corsHeaders }
    );
  }
});