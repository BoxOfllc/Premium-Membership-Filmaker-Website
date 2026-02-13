// Backend Proxy for Ticket Validation
// KEEPS API KEY SECURE - Frontend calls this, this calls BLOXoffice

Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    // Get API credentials from environment (SECURE!)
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

    // Call BLOXoffice API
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

    console.log(`[Proxy] Validation result:`, data.access_granted ? 'GRANTED' : 'DENIED');

    // Map ticket type to stream URL
    const streamUrls = {
      'forevervision': 'https://vod-lb-cdn.tvstartupengine.com/tvs-vod/prod/media/5b6de909-626f-4885-b817-f79a2005d9f5/42a33e97-436d-45a8-b246-7a1a411968c3/videos/79cdeeb3-62e1-4a88-aab0-67a43e6eba52/output/media-2/stream.m3u8',
      'sevenday': 'https://vod-lb-cdn.tvstartupengine.com/tvs-vod/prod/media/5b6de909-626f-4885-b817-f79a2005d9f5/42a33e97-436d-45a8-b246-7a1a411968c3/videos/056dba2a-fff4-4323-bad9-38f28e2cd52a/output/media-2/stream.m3u8',
      '7day': 'https://vod-lb-cdn.tvstartupengine.com/tvs-vod/prod/media/5b6de909-626f-4885-b817-f79a2005d9f5/42a33e97-436d-45a8-b246-7a1a411968c3/videos/056dba2a-fff4-4323-bad9-38f28e2cd52a/output/media-2/stream.m3u8',
    };

    // If access granted, inject the correct stream URL based on ticket type
    if (data.access_granted && data.movie_data) {
      const ticketType = data.movie_data.ticket_type || data.ticket_type || 'forevervision';
      const streamUrl = streamUrls[ticketType.toLowerCase()] || streamUrls['forevervision'];
      
      data.movie_data.stream_url = streamUrl;
      console.log(`[Proxy] Assigned stream URL for ticket type: ${ticketType}`);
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