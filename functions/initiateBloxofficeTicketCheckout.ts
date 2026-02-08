import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const apiKey = Deno.env.get('BLOXOFFICE_API_KEY');
    const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID') || '6987ec81c4c27593a98b64ae';

    if (!apiKey) {
      return Response.json({ error: 'BLOXoffice API key not configured' }, { status: 500 });
    }

    const { ticketType, buyerEmail } = await req.json();

    if (!ticketType || !buyerEmail) {
      return Response.json({ error: 'Ticket type and buyer email are required' }, { status: 400 });
    }

    const response = await fetch('https://bloxoffice.net/functions/initiateFilmmakerCheckout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        movie_id: movieId,
        ticket_type: ticketType,
        buyer_email: buyerEmail,
        payment_method: 'stripe'
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return Response.json({ 
        error: `BLOXoffice API error: ${response.status} ${response.statusText}`,
        details: errorText
      }, { status: response.status });
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});