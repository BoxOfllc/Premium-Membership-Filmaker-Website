// WHAT: Fetches movie data from BLOXoffice for the ticket purchase page
// WHY: Displays current ticket types, prices, and availability to buyers

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Get environment-appropriate API key
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({
      setting_key: 'bloxoffice_environment'
    });
    const environment = settings && settings.length > 0 ? settings[0].value : 'live';
    const apiKey = environment === 'test' 
      ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
      : Deno.env.get('BLOXOFFICE_API_KEY');
    const movieId = Deno.env.get('BLOXOFFICE_MOVIE_ID');

    if (!apiKey) {
      return Response.json({ error: 'BLOXoffice API key not configured' }, { status: 500 });
    }

    if (!movieId) {
      return Response.json({ error: 'BLOXOFFICE_MOVIE_ID not configured' }, { status: 500 });
    }

    const response = await fetch('https://bloxoffice.net/functions/getMovieDataAPI', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({ movie_id: movieId })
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