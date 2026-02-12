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