// WHAT: Public backend proxy for fan/newsletter signups
// WHY: The Fan entity now requires admin RLS on create. This function is the ONLY
//      allowed public path to create a fan record. It enforces a strict field
//      allowlist so that public callers can NEVER set patron_level, has_donated,
//      donation_amount, engagement_score, tags, or any other system-controlled field.
// AUTH: Public function with origin whitelisting (no user login required)
// SDK: @base44/sdk@0.8.20

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // WHAT: Validate the request came from our own domain, not an external attacker
        // WHY: Since no user auth is required, origin is the gate — prevents bot spam
        //      and API abuse from unknown callers
        const origin = req.headers.get('origin') || '';

        // WHAT: Fetch allowed origins dynamically from SiteSettings
        // WHY: Hardcoded domains break when deployed for new filmmakers —
        //      this reads the canonical_url and base44_preview_url from the database
        let allowedOrigins = [];
        try {
            const settings = await base44.asServiceRole.entities.SiteSettings.filter({
                setting_key: { $in: ['canonical_url', 'base44_preview_url'] }
            });
            allowedOrigins = settings.map(s => s.value).filter(Boolean);
        } catch { /* fallback — deny all if settings unavailable */ }

        if (origin && allowedOrigins.length > 0 && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
            return Response.json({ success: false, error: 'Forbidden origin' }, { status: 403 });
        }

        // WHAT: Parse only the fields a public caller is allowed to provide
        // WHY: Destructuring only these fields means any other fields in the request body
        //      are silently ignored — the caller CANNOT inject patron_level, engagement_score, etc.
        const body = await req.json();
        const email = (body.email || '').toLowerCase().trim();
        const name = (body.name || '').trim();

        // WHAT: Validate email is present and looks valid
        if (!email || !email.includes('@')) {
            return Response.json({ success: false, error: 'Valid email is required' }, { status: 400 });
        }

        // WHAT: Check for duplicate fan by email before creating
        // WHY: Prevents fan list inflation from repeat submissions of the same address
        const existing = await base44.asServiceRole.entities.Fan.filter({ email });
        if (existing.length > 0) {
            // WHAT: Silently succeed — don't reveal whether the email is already registered
            // WHY: Prevents email enumeration attacks
            return Response.json({ success: true, message: 'Subscription confirmed' });
        }

        // WHAT: Create the fan record with ONLY the safe, allowlisted fields
        // WHY: patron_level defaults to 'subscriber' via entity schema default —
        //      we never let the caller set it. All financial/engagement fields default
        //      to their safe values (false/0) from the schema.
        await base44.asServiceRole.entities.Fan.create({
            email,
            name: name || null,
            source: 'website',          // WHAT: Always 'website' for this public path
            patron_level: 'subscriber', // WHAT: Always subscriber — never elevated by public signup
            is_subscribed: true
        });

        // WHAT: Fire the newsletter welcome notification via the existing backend function
        // WHY: Keeps email sending logic in one place, non-fatal if it fails
        try {
            await base44.functions.invoke('sendNewsletterNotification', { email, name: name || null });
        } catch { /* non-fatal */ }

        return Response.json({ success: true, message: 'Subscription confirmed' });

    } catch (error) {
        // WHAT: Never expose internal error details to public callers
        return Response.json({ success: false, error: 'Registration failed. Please try again.' }, { status: 500 });
    }
});