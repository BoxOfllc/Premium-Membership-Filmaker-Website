// WHAT: Processes all active drip campaign enrollments that are due for their next email
// WHY: Runs on a schedule (every 30 min) to check which fans need the next email in their sequence
//      and sends it via Core.SendEmail, then advances their step counter

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // WHAT: Only admins can trigger this (also runs via scheduled automation)
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const now = new Date();
    let emailsSent = 0;
    let errors = 0;
    let completed = 0;

    // WHAT: Load all active campaigns and their email sequences
    // WHY: We need the campaign definition to know what email to send at each step
    const campaigns = await base44.asServiceRole.entities.DripCampaign.filter({ status: 'active' });

    if (campaigns.length === 0) {
      return Response.json({ message: 'No active campaigns', emailsSent: 0 });
    }

    // WHAT: Build a lookup map of campaigns by ID for fast access
    const campaignMap = {};
    for (const c of campaigns) {
      campaignMap[c.id] = c;
    }

    // WHAT: Load all active enrollments that are due (next_send_at <= now)
    // WHY: We only process enrollments whose scheduled time has passed
    const enrollments = await base44.asServiceRole.entities.DripEnrollment.filter({ status: 'active' });

    // WHAT: Filter to only enrollments whose next_send_at is in the past
    const dueEnrollments = enrollments.filter(e => {
      if (!e.next_send_at) return false;
      return new Date(e.next_send_at) <= now;
    });

    console.log(`Found ${dueEnrollments.length} due enrollments across ${campaigns.length} active campaigns`);

    // WHAT: Get the sender name from SiteSettings for consistent branding
    // WHY: Template must not hardcode filmmaker-specific text
    let senderName = 'BLOXoffice Film';
    try {
      const settings = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'site_title' });
      if (settings.length > 0) senderName = settings[0].value;
    } catch (e) {
      // Fall back to default sender name
    }

    // WHAT: Process each due enrollment one at a time with pauses to avoid rate limits
    // WHY: Base44 SendEmail has rate limits — sequential with delays keeps us safe
    for (let i = 0; i < dueEnrollments.length; i++) {
      const enrollment = dueEnrollments[i];
      const campaign = campaignMap[enrollment.campaign_id];

      // WHAT: Skip if campaign was deleted or paused since we loaded enrollments
      if (!campaign) {
        await base44.asServiceRole.entities.DripEnrollment.update(enrollment.id, { status: 'paused' });
        continue;
      }

      // WHAT: Find the next email step in the sequence
      const nextStep = enrollment.current_step + 1;
      const emailDef = campaign.emails?.find(e => e.step === nextStep);

      if (!emailDef) {
        // WHAT: No more emails — mark enrollment as completed
        await base44.asServiceRole.entities.DripEnrollment.update(enrollment.id, {
          status: 'completed',
          completed_at: now.toISOString()
        });
        completed++;
        continue;
      }

      // WHAT: Send the email for this step
      try {
        // WHAT: Simple personalization — replace {{name}} and {{email}} tokens in subject and body
        // WHY: Filmmakers expect basic personalization in drip emails
        const fanName = enrollment.fan_name || 'Friend';
        const personalizedSubject = emailDef.subject
          .replace(/\{\{name\}\}/g, fanName)
          .replace(/\{\{email\}\}/g, enrollment.fan_email);
        const personalizedBody = emailDef.body
          .replace(/\{\{name\}\}/g, fanName)
          .replace(/\{\{email\}\}/g, enrollment.fan_email);

        await base44.asServiceRole.integrations.Core.SendEmail({
          from_name: senderName,
          to: enrollment.fan_email,
          subject: personalizedSubject,
          body: personalizedBody
        });

        // WHAT: Calculate when the NEXT email after this one should send
        const nextNextStep = nextStep + 1;
        const nextEmailDef = campaign.emails?.find(e => e.step === nextNextStep);

        const updateData = {
          current_step: nextStep,
          last_sent_at: now.toISOString()
        };

        if (nextEmailDef) {
          // WHAT: Schedule the next email based on its delay_hours
          const nextSendDate = new Date(now.getTime() + nextEmailDef.delay_hours * 60 * 60 * 1000);
          updateData.next_send_at = nextSendDate.toISOString();
        } else {
          // WHAT: This was the last email — mark completed
          updateData.status = 'completed';
          updateData.completed_at = now.toISOString();
          updateData.next_send_at = null;
          completed++;
        }

        await base44.asServiceRole.entities.DripEnrollment.update(enrollment.id, updateData);
        emailsSent++;
      } catch (sendError) {
        console.error(`Failed to send drip email to ${enrollment.fan_email}:`, sendError.message);
        errors++;
      }

      // WHAT: Pause every 3 sends to respect rate limits
      if ((i + 1) % 3 === 0 && i + 1 < dueEnrollments.length) {
        await new Promise(r => setTimeout(r, 1000));
      }
    }

    return Response.json({
      message: 'Drip campaigns processed',
      total_due: dueEnrollments.length,
      emails_sent: emailsSent,
      completed,
      errors
    });
  } catch (error) {
    console.error('processDripCampaigns error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});