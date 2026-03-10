// WHAT: Fetches active merchandise from BLOXoffice for display on the public site
// WHY: Keeps the public merchandise carousel in sync with BLOXoffice product catalog
//      without exposing API keys to the frontend

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get environment-appropriate API key (test vs live)
    // WHY: Allows filmmaker to test with sandbox data before going live
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({
      setting_key: 'bloxoffice_environment'
    });
    const environment = settings && settings.length > 0 ? settings[0].value : 'live';
    const BLOXOFFICE_API_KEY = environment === 'test' 
      ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
      : Deno.env.get('BLOXOFFICE_API_KEY');
    
    if (!BLOXOFFICE_API_KEY) {
      return Response.json({ error: 'BLOXoffice API key not configured' }, { status: 500 });
    }

    // WHAT: Call BLOXoffice to get the list of active physical products
    // WHY: BLOXoffice is the source of truth for merchandise available through their platform
    // NOTE: Endpoint confirmed at bloxoffice.net — previously pointed to wrong domain (film-plan-go.base44.app)
    const response = await fetch('https://bloxoffice.net/functions/listPhysicalProducts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BLOXOFFICE_API_KEY}`
      },
      body: JSON.stringify({
        is_active: true
      })
    });

    if (!response.ok) {
      throw new Error(`BLOXoffice API error: ${response.statusText}`);
    }

    // WHY: BLOXoffice may return text/plain Content-Type for valid JSON — always try parsing
    const bodyText = await response.text();
    let merchandise;
    try {
      merchandise = JSON.parse(bodyText);
    } catch (parseErr) {
      return Response.json({ 
        error: 'BLOXoffice returned non-JSON response',
        details: bodyText.substring(0, 150)
      }, { status: 502 });
    }

    return Response.json({ merchandise });

  } catch (error) {
    console.error('Error fetching BLOXoffice merchandise:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});