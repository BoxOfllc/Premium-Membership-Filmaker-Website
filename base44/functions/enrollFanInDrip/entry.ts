// WHAT: Enrolls a fan into all eligible active drip campaigns
// WHY: Called by entity automation when a new Fan is created, or manually by admin
//      Checks trigger type and patron level filters before enrolling

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json();

    // WHAT: Support both entity automation payload (event.data) and manual invocation
    // WHY: Entity automations send { event, data } while manual calls send { fan_id }
    let fan = null;

    if (body.data && body.event) {
      // WHAT: Entity automation payload — fan data is in body.data
      fan = body.data;
      if (!fan || !fan.id) {
        // WHAT: If payload_too_large, fetch the fan by ID
        if (body.event?.entity_id) {
          fan = await base44.asServiceRole.entities.Fan.get(body.event.entity_id);
        } else {
          return Response.json({ error: 'No fan data in event' }, { status: 400 });
        }
      }
    } else if (body.fan_id) {
      // WHAT: Manual invocation with fan_id
      const user = await base44.auth.me();
      if (user?.role !== 'admin') {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
      try {
        fan = await base44.asServiceRole.entities.Fan.get(body.fan_id);
      } catch (fetchErr) {
        return Response.json({ error: 'Fan not found: ' + body.fan_id }, { status: 404 });
      }
    } else {
      return Response.json({ error: 'fan_id or event data required' }, { status: 400 });
    }

    if (!fan || !fan.email) {
      return Response.json({ error: 'Invalid fan data' }, { status: 400 });
    }

    // WHAT: Only enroll subscribed fans
    if (fan.is_subscribed === false) {
      return Response.json({ message: 'Fan is unsubscribed, skipping enrollment', enrolled: 0 });
    }

    // WHAT: Load all active campaigns with new_fan trigger
    const campaigns = await base44.asServiceRole.entities.DripCampaign.filter({ status: 'active' });
    const eligibleCampaigns = campaigns.filter(c => c.trigger === 'new_fan');

    // WHAT: Check existing enrollments to avoid duplicates
    const existingEnrollments = await base44.asServiceRole.entities.DripEnrollment.filter({ fan_id: fan.id });
    const enrolledCampaignIds = new Set(existingEnrollments.map(e => e.campaign_id));

    const now = new Date();
    let enrolled = 0;

    for (const campaign of eligibleCampaigns) {
      // WHAT: Skip if already enrolled in this campaign
      if (enrolledCampaignIds.has(campaign.id)) continue;

      // WHAT: Check patron level filter if set
      if (campaign.target_patron_levels?.length > 0) {
        if (!campaign.target_patron_levels.includes(fan.patron_level || 'subscriber')) {
          continue;
        }
      }

      // WHAT: Calculate when the first email should send
      const firstEmail = campaign.emails?.find(e => e.step === 1);
      if (!firstEmail) continue;

      const firstSendAt = new Date(now.getTime() + firstEmail.delay_hours * 60 * 60 * 1000);

      // WHAT: Create the enrollment record
      await base44.asServiceRole.entities.DripEnrollment.create({
        campaign_id: campaign.id,
        fan_id: fan.id,
        fan_email: fan.email,
        fan_name: fan.name || '',
        current_step: 0,
        next_send_at: firstSendAt.toISOString(),
        status: 'active',
        enrolled_at: now.toISOString()
      });

      // WHAT: Increment enrolled count on the campaign
      await base44.asServiceRole.entities.DripCampaign.update(campaign.id, {
        total_enrolled: (campaign.total_enrolled || 0) + 1
      });

      enrolled++;
    }

    return Response.json({
      message: `Fan enrolled in ${enrolled} campaign(s)`,
      fan_email: fan.email,
      enrolled
    });
  } catch (error) {
    console.error('enrollFanInDrip error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});