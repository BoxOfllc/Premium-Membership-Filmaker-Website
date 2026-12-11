// WHAT: Backend proxy for ticket validation — calls BLOXoffice to verify QR codes
// WHY: Keeps BLOXoffice API key secure — frontend never touches the key directly
// AUTH: Public function with origin whitelisting — uses X-API-Key header (NOT Bearer)
//       for BLOXoffice validateSoftTicket endpoint (different auth pattern from other endpoints)

Deno.serve(async (req) => {
  // WHAT: Origin validation — restrict to known domains only
  // WHY: Prevents unauthorized sites from validating tickets
  // WHY: Loaded from SiteSettings instead of hardcoded — template must work for any filmmaker
  // NOTE: We import createClientFromRequest here specifically to read SiteSettings for the allowlist
  const { createClientFromRequest: createClient } = await import('npm:@base44/sdk@0.8.20');
  const b44 = createClient(req);
  const canonicalArr = await b44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'canonical_url' }).catch(() => []);
  const previewArr = await b44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'base44_preview_url' }).catch(() => []);
  const allowedOrigins = [
    canonicalArr[0]?.value,
    previewArr[0]?.value
  ].filter(Boolean);
  const requestOrigin = req.headers.get('origin') || '';
  const validOrigin = allowedOrigins.some(allowed => requestOrigin.startsWith(allowed));

  const corsHeaders = {
    'Access-Control-Allow-Origin': validOrigin ? requestOrigin : allowedOrigins[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // WHAT: Block requests from unauthorized origins
  if (requestOrigin && !validOrigin) {
    return new Response(
      JSON.stringify({ access_granted: false, error: 'Forbidden origin' }),
      { status: 403, headers: corsHeaders }
    );
  }

  try {
    // Get API credentials from environment (SECURE — never sent to frontend)
    const BLOXOFFICE_API_KEY = Deno.env.get('BLOXOFFICE_API_KEY');
    const BLOXOFFICE_API_URL = Deno.env.get('BLOXOFFICE_BASE_URL');

    if (!BLOXOFFICE_API_KEY) {
      console.error('[Proxy] BLOXOFFICE_API_KEY not configured');
      return new Response(
        JSON.stringify({ 
          access_granted: false, 
          error: 'Configuration error - BLOXOFFICE_API_KEY not configured. Please add to Base44 secrets.' 
        }),
        { status: 500, headers: corsHeaders }
      );
    }

    if (!BLOXOFFICE_API_URL) {
      console.error('[Proxy] BLOXOFFICE_BASE_URL not configured');
      return new Response(
        JSON.stringify({ 
          access_granted: false, 
          error: 'Configuration error - BLOXOFFICE_BASE_URL not configured. Please add to Base44 secrets.' 
        }),
        { status: 500, headers: corsHeaders }
      );
    }

    // Get ticket code from request
    const { ticket_code } = await req.json();

    if (!ticket_code) {
      return new Response(
        JSON.stringify({ 
          access_granted: false, 
          error: 'Ticket code is required' 
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    console.log(`[Proxy] Validating ticket: ${ticket_code}`);

    // WHAT: Call BLOXoffice validateSoftTicket endpoint
    // WHY: Validates the QR ticket code against BLOXoffice's database
    // NOTE: Uses X-API-Key header (NOT Bearer) — different auth pattern from other endpoints
    // NOTE: URL pattern is ${BLOXOFFICE_BASE_URL}/api/functions/ — if BASE_URL is https://bloxoffice.net
    const response = await fetch(
      `${BLOXOFFICE_API_URL}/api/functions/validateSoftTicket`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': BLOXOFFICE_API_KEY,
        },
        body: JSON.stringify({ ticket_code }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Proxy] BLOXoffice API error:', errorText);
      return new Response(
        JSON.stringify({ 
          access_granted: false, 
          error: 'Validation failed - please try again' 
        }),
        { status: response.status, headers: corsHeaders }
      );
    }

    const data = await response.json();

    console.log(`[Proxy] Validation result:`, data.valid ? 'GRANTED' : 'DENIED');

    // BLOXoffice now provides video_url directly - use it as-is
    // Also forward purchase data for expiry display
    if (data.valid && data.access_granted && data.movie_data) {
      // Add purchase info to movie_data for frontend convenience
      data.movie_data.purchase_info = {
        expires_at: data.purchase?.expires_at || null,
        remaining_seconds: data.purchase?.remaining_seconds || null,
        ticket_type: data.purchase?.ticket_type || 'forevervision',
        is_used: data.purchase?.is_used || false
      };
      
      console.log(`[Proxy] Access granted for ticket type: ${data.purchase?.ticket_type}`);
      console.log(`[Proxy] Video URL provided: ${data.movie_data.video_url ? 'YES' : 'NO'}`);
    }

    // Forward response to frontend
    return new Response(
      JSON.stringify(data),
      { status: 200, headers: corsHeaders }
    );

  } catch (error) {
    console.error('[Proxy] Error:', error);
    return new Response(
      JSON.stringify({
        access_granted: false,
        error: 'Validation failed - please try again',
      }),
      { status: 500, headers: corsHeaders }
    );
  }
});