// WHAT: Sends email notification when a new subscriber joins the Inner Circle
// WHY: Filmmaker wants immediate awareness of new fan signups

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // WHAT: Validate request origin against allowlist
    // WHY: Prevents spam signups — only our production site and Base44 preview can call this
    const origin = req.headers.get('origin');
    const allowedOrigins = [
      'https://www.seedofdoubtmovie.com',
      'https://seedofdoubtmovie.com',
      'https://preview--seed-of-doubt.base44.app'
    ];
    if (origin && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { email, name } = await req.json();

    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }

    // Get notification email from settings or use default
    const notificationSettings = await base44.asServiceRole.entities.SiteSettings.filter({
      setting_key: 'notification_email'
    });
    
    const notificationEmail = notificationSettings && notificationSettings.length > 0 
      ? notificationSettings[0].value 
      : 'notifications@seedofdoubtmovie.com';

    // Send notification email
    await base44.integrations.Core.SendEmail({
      from_name: 'Seed of Doubt',
      to: notificationEmail,
      subject: 'New Inner Circle Signup',
      body: `<p><strong>New subscriber to the Inner Circle:</strong></p>
             <p>Email: ${email}</p>
             <p>Name: ${name || 'Not provided'}</p>
             <p>Source: Website</p>`
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error sending newsletter notification:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});