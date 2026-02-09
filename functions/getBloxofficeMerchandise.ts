import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get environment-appropriate API key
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

    // Call BLOXoffice backend function to get merchandise
    // Note: This assumes BLOXoffice exposes a 'listPhysicalProducts' function
    const response = await fetch('https://film-plan-go.base44.app/api/functions/listPhysicalProducts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BLOXOFFICE_API_KEY}`
      },
      body: JSON.stringify({
        filmmaker_email: user.email,
        is_active: true
      })
    });

    if (!response.ok) {
      throw new Error(`BLOXoffice API error: ${response.statusText}`);
    }

    const merchandise = await response.json();
    return Response.json({ merchandise });

  } catch (error) {
    console.error('Error fetching BLOXoffice merchandise:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});