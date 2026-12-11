// WHAT: Sends email notification when a new subscriber joins the Inner Circle
// WHY: Filmmaker wants immediate awareness of new fan signups

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // WHAT: Validate request origin against allowlist loaded from SiteSettings
    // WHY: Hardcoding domain names breaks the template for other filmmakers —
    //      each filmmaker has a different domain. SiteSettings is the right place for this.
    const origin = req.headers.get('origin');
    const canonicalSettings = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'canonical_url' });
    const previewSettings = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'base44_preview_url' });
    const canonicalUrl = canonicalSettings.length > 0 ? canonicalSettings[0].value : '';
    const previewUrl = previewSettings.length > 0 ? previewSettings[0].value : '';
    const allowedOrigins = [canonicalUrl, previewUrl].filter(Boolean);
    if (origin && allowedOrigins.length > 0 && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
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
    
    // WHAT: Fall back to admin email from SiteSettings if no dedicated notification email set
    // WHY: Never hardcode a film-specific email — template must work for any filmmaker
    const adminEmailSettings = notificationSettings && notificationSettings.length === 0
      ? await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'admin_email' })
      : [];
    const notificationEmail = notificationSettings && notificationSettings.length > 0
      ? notificationSettings[0].value
      : adminEmailSettings.length > 0 ? adminEmailSettings[0].value : '';

    // Send notification email
    if (!notificationEmail) {
      return Response.json({ success: true, message: 'Signup recorded — no notification email configured' });
    }

    // WHAT: Pull site title for email sender name — never hardcode film names
    const siteTitleSettings = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'site_title' });
    const senderName = siteTitleSettings.length > 0 ? siteTitleSettings[0].value : 'BLOXoffice Film';

    await base44.integrations.Core.SendEmail({
      from_name: senderName,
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