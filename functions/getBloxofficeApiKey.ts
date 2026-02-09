// Helper function to get the correct BLOXoffice API key based on environment setting
// Returns BLOXOFFICE_API_KEY (live) or BLOXOFFICE_TEST_API_KEY (test)

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Get environment setting from SiteSettings
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({
      setting_key: 'bloxoffice_environment'
    });
    
    const environment = settings && settings.length > 0 ? settings[0].value : 'live';
    
    // Return appropriate API key
    const apiKey = environment === 'test' 
      ? Deno.env.get('BLOXOFFICE_TEST_API_KEY')
      : Deno.env.get('BLOXOFFICE_API_KEY');
    
    return Response.json({ 
      apiKey,
      environment,
      success: true 
    });
    
  } catch (error) {
    console.error('Error getting BLOXoffice API key:', error);
    return Response.json({ 
      error: error.message,
      success: false
    }, { status: 500 });
  }
});