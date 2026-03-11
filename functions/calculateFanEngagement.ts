// WHAT: Calculates an engagement score (0–100) for every fan in the database
// WHY: Filmmakers need to identify their most engaged supporters for targeted outreach,
//      newsletter segmentation, and patron-level upgrade decisions. This runs on a daily
//      schedule so scores stay current without manual intervention.

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

// WHAT: Scoring weights — each fan attribute contributes points toward a 0–100 score
// WHY: Weighted so that high-value actions (donating, being a patron) score highest,
//      while passive attributes (subscribed, watched trailer) contribute smaller amounts.
//      Total possible raw points exceed 100 so we clamp to 100 at the end.
const SCORING_RULES = {
  // Patron level — higher tiers = more engaged
  patron_level: {
    subscriber: 5,
    supporter: 15,
    patron: 25,
    executive_producer: 35,
  },

  // Boolean flags
  has_donated: 20,
  has_watched_trailer: 10,
  is_subscribed: 10,

  // Donation amount tiers (cumulative with has_donated)
  donation_tiers: [
    { min: 100, points: 15 },
    { min: 50, points: 10 },
    { min: 10, points: 5 },
  ],

  // Recency of last engagement — more recent = more points
  recency_tiers: [
    { withinDays: 7, points: 15 },
    { withinDays: 30, points: 10 },
    { withinDays: 90, points: 5 },
  ],

  // Recency of last email sent (indicates active communication)
  email_recency_tiers: [
    { withinDays: 14, points: 5 },
    { withinDays: 30, points: 3 },
  ],
};

// WHAT: Calculate a single fan's engagement score
// WHY: Pure function so it's easy to test and reason about
function scoreFan(fan) {
  let score = 0;
  const now = Date.now();

  // Patron level points
  score += SCORING_RULES.patron_level[fan.patron_level] || 0;

  // Boolean attribute points
  if (fan.has_donated) score += SCORING_RULES.has_donated;
  if (fan.has_watched_trailer) score += SCORING_RULES.has_watched_trailer;
  if (fan.is_subscribed) score += SCORING_RULES.is_subscribed;

  // Donation amount tier (only the highest matching tier applies)
  if (fan.donation_amount && fan.donation_amount > 0) {
    for (const tier of SCORING_RULES.donation_tiers) {
      if (fan.donation_amount >= tier.min) {
        score += tier.points;
        break;
      }
    }
  }

  // Last engagement recency (only the highest matching tier applies)
  if (fan.last_engagement_date) {
    const daysSinceEngagement = (now - new Date(fan.last_engagement_date).getTime()) / (1000 * 60 * 60 * 24);
    for (const tier of SCORING_RULES.recency_tiers) {
      if (daysSinceEngagement <= tier.withinDays) {
        score += tier.points;
        break;
      }
    }
  }

  // Last email sent recency
  if (fan.last_email_sent) {
    const daysSinceEmail = (now - new Date(fan.last_email_sent).getTime()) / (1000 * 60 * 60 * 24);
    for (const tier of SCORING_RULES.email_recency_tiers) {
      if (daysSinceEmail <= tier.withinDays) {
        score += tier.points;
        break;
      }
    }
  }

  // WHAT: Clamp to 0–100 range
  return Math.min(100, Math.max(0, Math.round(score)));
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // WHAT: Verify admin role before allowing score recalculation
    // WHY: This writes to all Fan records — only admins (or the scheduler) should trigger it
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // WHAT: Fetch all fans using service role (bypasses RLS for full access)
    // WHY: Admin-triggered batch operation needs to read and update every fan record
    const fans = await base44.asServiceRole.entities.Fan.filter({});

    if (fans.length === 0) {
      return Response.json({ message: 'No fans to score', updated: 0 });
    }

    let updated = 0;
    let unchanged = 0;

    // WHAT: Score each fan and collect only the ones that need updating
    // WHY: Avoids unnecessary writes — saves API quota and prevents updated_date churn
    const fansToUpdate = [];
    for (const fan of fans) {
      const newScore = scoreFan(fan);
      const currentScore = fan.engagement_score || 0;

      if (newScore !== currentScore) {
        fansToUpdate.push({ id: fan.id, score: newScore });
      } else {
        unchanged++;
      }
    }

    // WHAT: Update fans in small batches with a delay to avoid rate limits
    // WHY: Base44 API has rate limits — batching 5 at a time with a short pause keeps us safe
    const BATCH_SIZE = 5;
    for (let i = 0; i < fansToUpdate.length; i += BATCH_SIZE) {
      const batch = fansToUpdate.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(({ id, score }) =>
          base44.asServiceRole.entities.Fan.update(id, { engagement_score: score })
        )
      );
      updated += batch.length;

      // WHAT: Small delay between batches to respect rate limits
      if (i + BATCH_SIZE < fansToUpdate.length) {
        await new Promise(r => setTimeout(r, 500));
      }
    }

    return Response.json({
      message: 'Fan engagement scores recalculated',
      total_fans: fans.length,
      updated,
      unchanged,
    });
  } catch (error) {
    console.error('Fan engagement scoring failed:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});