// WHAT: AI-powered drip campaign content generator
// WHY: Lets filmmakers auto-generate entire email sequences or individual email steps
//      using the film's metadata from SiteSettings for context-aware content

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // WHAT: Only admins can generate drip content
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { mode, description, campaign_name, trigger, num_steps, step_index, step_context, total_steps } = body;

    // WHAT: Load film metadata from SiteSettings for AI context
    // WHY: All generated content must be personalized to the filmmaker's actual film
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({});
    const settingsMap = {};
    settings.forEach(s => { settingsMap[s.setting_key] = s.value; });

    const filmTitle = settingsMap.film_title || 'the film';
    const genres = settingsMap.film_genres || 'Independent Film';
    const director = settingsMap.film_director || '';
    const synopsis = settingsMap.film_synopsis_short || '';
    const tagline = settingsMap.film_tagline || '';
    const canonicalUrl = settingsMap.canonical_url || '';

    const filmContext = `Film: "${filmTitle}"
Genre: ${genres}
${director ? `Director: ${director}` : ''}
${synopsis ? `Synopsis: ${synopsis}` : ''}
${tagline ? `Tagline: ${tagline}` : ''}
${canonicalUrl ? `Website: ${canonicalUrl}` : ''}
Distribution: Available on BLOXoffice independent distribution platform`;

    // WHAT: "full_campaign" mode generates an entire drip sequence
    // WHAT: "single_email" mode regenerates one specific email step
    if (mode === 'full_campaign') {
      const stepCount = num_steps || 3;
      const triggerType = trigger || 'new_fan';
      const triggerDescriptions = {
        new_fan: 'new fan who just signed up for the mailing list',
        manual: 'fan who was manually enrolled by the filmmaker',
        tag_added: 'fan who was tagged with a specific interest'
      };

      const prompt = `You are an email marketing expert for independent films. Generate a ${stepCount}-email drip campaign sequence for the following film:

${filmContext}

Campaign context:
- Campaign name: ${campaign_name || 'Untitled Campaign'}
- Trigger: ${triggerDescriptions[triggerType] || triggerType}
- Description from filmmaker: ${description || 'No specific description provided — create a general engagement sequence'}

Requirements:
- Each email should build on the previous one to deepen fan engagement
- Use {{name}} for fan name personalization and {{email}} for their email
- First email should be welcoming and introduce the film
- Middle emails should provide value (behind-the-scenes, exclusive content, film themes)
- Final email should have a strong call-to-action (buy ticket, attend screening, share with friends)
- Subject lines should be compelling and avoid spam triggers
- Body should be HTML formatted with <h2>, <p>, <a>, <strong> tags
- Keep each email body concise — 100-200 words max
- Spacing: first email immediately (0 hours), then increasing delays (24h, 48h, 72h, etc.)

Return ONLY valid JSON matching this exact schema — no markdown, no code fences:
{
  "campaign_name": "suggested name if none provided",
  "description": "2-sentence description of the campaign purpose",
  "emails": [
    {
      "step": 1,
      "delay_hours": 0,
      "subject": "Subject line here",
      "body": "<h2>Heading</h2><p>Body text with {{name}} personalization...</p>"
    }
  ]
}`;

      const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            campaign_name: { type: "string" },
            description: { type: "string" },
            emails: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  step: { type: "number" },
                  delay_hours: { type: "number" },
                  subject: { type: "string" },
                  body: { type: "string" }
                },
                required: ["step", "delay_hours", "subject", "body"]
              }
            }
          },
          required: ["campaign_name", "description", "emails"]
        }
      });

      return Response.json(response);

    } else if (mode === 'single_email') {
      // WHAT: Regenerate just one email's subject + body
      const prompt = `You are an email marketing expert for independent films. Generate a single drip campaign email for:

${filmContext}

Context for this email:
- This is step ${step_index} of ${total_steps} in the sequence
- Campaign description: ${description || 'Fan engagement drip campaign'}
- Additional context: ${step_context || 'Standard engagement email'}
- Use {{name}} for fan name and {{email}} for their email
- Body should be HTML formatted with <h2>, <p>, <a>, <strong> tags
- Keep body concise — 100-200 words
- Subject line should be compelling

${step_index === 1 ? 'This is the FIRST email — make it welcoming and introduce the film.' : ''}
${step_index === total_steps ? 'This is the FINAL email — include a strong call-to-action.' : ''}

Return ONLY valid JSON:
{
  "subject": "Subject line",
  "body": "<h2>Heading</h2><p>Body...</p>"
}`;

      const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            subject: { type: "string" },
            body: { type: "string" }
          },
          required: ["subject", "body"]
        }
      });

      return Response.json(response);
    } else {
      return Response.json({ error: 'Invalid mode. Use "full_campaign" or "single_email".' }, { status: 400 });
    }
  } catch (error) {
    console.error('generateDripContent error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});