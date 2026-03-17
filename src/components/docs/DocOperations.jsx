import React, { useState } from 'react';
import DocSection from './DocSection';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, ClipboardCopy, Check } from 'lucide-react';

// WHAT: Step-by-step clone + deployment guide rendered as an interactive checklist
// WHY: Every new filmmaker site deployment follows this exact sequence. Having it
//      as a clickable checklist means the deploying developer can track progress
//      and never skip a critical step.
const DEPLOY_PHASES = [
  {
    phase: "Phase 0 — Pre-Flight (Before You Touch Base44)",
    color: "text-yellow-400",
    border: "border-yellow-900/40",
    steps: [
      { id: "p0_1", text: "Confirm the source app (Seed of Doubt) is in a known-good, fully-tested state before cloning." },
      { id: "p0_2", text: "Gather all required credentials from the new filmmaker: Stripe account access, BLOXoffice co-op API key, domain registrar access." },
      { id: "p0_3", text: "Confirm the new filmmaker has completed BLOXoffice Stripe Connect onboarding (90/10 split)." },
      { id: "p0_4", text: "Decide the new app's subdomain or custom domain (e.g., mynewfilm.com) before starting." },
    ]
  },
  {
    phase: "Phase 1 — Clone the App in Base44",
    color: "text-blue-400",
    border: "border-blue-900/40",
    steps: [
      { id: "p1_1", text: "Log in to base44.com as the BLOXoffice admin account (the account that owns the Seed of Doubt app)." },
      { id: "p1_2", text: "Open the Seed of Doubt app → click the app name in the top nav → select 'Duplicate App' (or use the Apps dashboard → three-dot menu → Duplicate)." },
      { id: "p1_3", text: "Name the new app clearly: e.g., 'MyFilmTitle — Filmmaker Site'. This name is internal only." },
      { id: "p1_4", text: "Wait for duplication to complete (~30–60 seconds). The new app will appear in your Base44 apps list." },
      { id: "p1_5", text: "Open the new app. Verify all pages, components, entities, and functions are present — spot-check AdminDashboard, Home, and a backend function." },
      { id: "p1_6", text: "IMPORTANT: The new app starts with a COPY of Seed of Doubt's entity DATA (SiteSettings records, fans, transactions, etc). You must clear all film-specific data (see Phase 3)." },
    ]
  },
  {
    phase: "Phase 2 — Secrets & Environment Variables",
    color: "text-orange-400",
    border: "border-orange-900/40",
    steps: [
      { id: "p2_1", text: "In the new app: go to Dashboard → Settings → Environment Variables (Secrets)." },
      { id: "p2_2", text: "Set STRIPE_SECRET_KEY → new filmmaker's Stripe secret key (NOT Seed of Doubt's key — this is their revenue!)." },
      { id: "p2_3", text: "Set STRIPE_WEBHOOK_SECRET → new filmmaker's Stripe webhook signing secret." },
      { id: "p2_4", text: "Set BLOXOFFICE_API_KEY → new filmmaker's BLOXoffice live API key." },
      { id: "p2_5", text: "Set BLOXOFFICE_TEST_API_KEY → new filmmaker's BLOXoffice test API key." },
      { id: "p2_6", text: "Set BLOXOFFICE_MOVIE_ID → the new film's BLOXoffice movie ID." },
      { id: "p2_7", text: "Set BLOXOFFICE_BASE_URL → https://bloxoffice.net/functions/ (same for all deployments)." },
      { id: "p2_8", text: "Set SHOPIFY_WEBHOOK_SECRET → new filmmaker's Shopify webhook secret (if using Shopify; otherwise skip)." },
      { id: "p2_9", text: "Double-check: NONE of these should contain Seed of Doubt's values. Each filmmaker has their own keys." },
    ]
  },
  {
    phase: "Phase 3 — Clear Film-Specific Entity Data",
    color: "text-red-400",
    border: "border-red-900/40",
    steps: [
      { id: "p3_1", text: "⚠️ CRITICAL: The cloned app inherits ALL entity records from Seed of Doubt. You must wipe film-specific data before the new filmmaker's data goes in." },
      { id: "p3_2", text: "Delete all SiteSettings records (they contain Seed of Doubt's film title, images, social links, etc.)." },
      { id: "p3_3", text: "Delete all Fan records (these are Seed of Doubt's fans — GDPR/privacy risk if carried over)." },
      { id: "p3_4", text: "Delete all Merchandise records (product IDs point to wrong Stripe/BLOXoffice products)." },
      { id: "p3_5", text: "Delete all Transaction and RevenueDistributionLog records (financial data from the wrong film)." },
      { id: "p3_6", text: "Delete all WaterfallTier records (these are Seed of Doubt's investors/recoupment structure)." },
      { id: "p3_7", text: "Delete all MediaAsset records (wrong film's images and videos)." },
      { id: "p3_8", text: "Delete all Newsletter, DripCampaign, and DripEnrollment records." },
      { id: "p3_9", text: "Delete all SEO records (wrong film's meta tags)." },
      { id: "p3_10", text: "Delete all PublicistAsset records (wrong film's marketing copy)." },
      { id: "p3_11", text: "Delete all Screening records." },
      { id: "p3_12", text: "Delete all BugReport records." },
      { id: "p3_13", text: "Leave intact: DashboardConfig records (module layout is template-standard), ProductAttribute records (reusable)." },
      { id: "p3_14", text: "Leave intact: All User records IF the same BLOXoffice admin will manage this app. Otherwise clear and re-invite." },
    ]
  },
  {
    phase: "Phase 4 — SiteSettings Population (New Film Content)",
    color: "text-green-400",
    border: "border-green-900/40",
    steps: [
      { id: "p4_1", text: "Go to Admin Settings → Film Identity section. All fields will be blank — that's correct after Phase 3 data wipe." },
      { id: "p4_2", text: "Set Film Title, Tagline, Director, Stars, Genres, Short Synopsis, Full Synopsis, and Featured Quote for the new film. All of these are automatically saved as is_public: true so visitors can read them." },
      { id: "p4_3", text: "Set Filmmaker Email in the Film Identity section — this is automatically saved as is_public: false (private/PII, never shown to visitors)." },
      { id: "p4_4", text: "Set bloxoffice_environment → 'test' in Website Configuration (ALWAYS start in test mode). This is automatically saved as is_public: false." },
      { id: "p4_5", text: "Set hero_image_url → upload hero image via Admin → Media first, then paste the URL here. Saved as is_public: true." },
      { id: "p4_6", text: "Set bloxoffice_url → link to the new film on BLOXoffice. Saved as is_public: true." },
      { id: "p4_7", text: "Set imdb_url, instagram_url, twitter_url, facebook_url, youtube_url → new film's social links. All saved as is_public: true." },
      { id: "p4_8", text: "Set bug_report_enabled → 'false' for now (enable once site is stable)." },
      { id: "p4_9", text: "Leave shopify_enabled → 'false' unless Shopify is confirmed for this filmmaker." },
      { id: "p4_10", text: "⚠️ VERIFY: After saving, log out and visit the public home page as an anonymous visitor. You should see the film title, synopsis, and hero image. If you see placeholder text, check that the records were saved (check Admin → Data) and that is_public=true on all public records." },
    ]
  },
  {
    phase: "Phase 5 — Custom Domain & Publish",
    color: "text-purple-400",
    border: "border-purple-900/40",
    steps: [
      { id: "p5_1", text: "In the new Base44 app: go to Settings → Custom Domain." },
      { id: "p5_2", text: "Enter the new filmmaker's domain (e.g., mynewfilm.com)." },
      { id: "p5_3", text: "Base44 will provide a CNAME or A record. Add this to the filmmaker's DNS (domain registrar: GoDaddy, Cloudflare, Namecheap, etc.)." },
      { id: "p5_4", text: "DNS propagation typically takes 5–60 minutes. Use dnschecker.org to confirm propagation." },
      { id: "p5_5", text: "Verify SSL certificate is provisioned automatically by Base44 after DNS resolves." },
      { id: "p5_6", text: "Update origin allowlists in backend functions: registerFan and registerPreOrderInterest both check allowed origins — add the new domain to each function's ALLOWED_ORIGINS array." },
      { id: "p5_7", text: "Update initiateStripeCheckout success_url and cancel_url to use the new domain." },
    ]
  },
  {
    phase: "Phase 6 — Stripe Webhook Registration",
    color: "text-pink-400",
    border: "border-pink-900/40",
    steps: [
      { id: "p6_1", text: "Log in to the new filmmaker's Stripe dashboard (stripe.com)." },
      { id: "p6_2", text: "Go to Developers → Webhooks → Add Endpoint." },
      { id: "p6_3", text: "Endpoint URL: find the syncStripeWebhook function URL in Base44 → Dashboard → Code → Functions → syncStripeWebhook → copy the endpoint URL." },
      { id: "p6_4", text: "Select events to listen to: checkout.session.completed (minimum required)." },
      { id: "p6_5", text: "Save the webhook. Stripe generates a 'Signing Secret' — copy it." },
      { id: "p6_6", text: "Paste the Signing Secret as STRIPE_WEBHOOK_SECRET in the new app's Base44 secrets (replacing any placeholder)." },
      { id: "p6_7", text: "Test: send a test event from Stripe → verify it appears in function logs and a Transaction record is created." },
    ]
  },
  {
    phase: "Phase 7 — Content Population & Test Run",
    color: "text-cyan-400",
    border: "border-cyan-900/40",
    steps: [
      { id: "p7_1", text: "Upload all media assets (key art, stills, poster) via Admin → Media. Mark key art as is_featured: true." },
      { id: "p7_2", text: "Add trailers via Admin → Trailers (HLS .m3u8 stream URLs from TVStartup/Roku)." },
      { id: "p7_3", text: "Add all ticket types and merchandise via Admin → Merchandise. Set correct prices." },
      { id: "p7_4", text: "Sync merchandise to Stripe (Admin → Merchandise → Sync to Stripe) to generate Stripe product/price IDs." },
      { id: "p7_5", text: "Configure Waterfall tiers (Admin → Waterfall). Set tier order, amounts, and recipient details for this film's deal structure." },
      { id: "p7_6", text: "Configure SEO for the Home page (Admin → SEO)." },
      { id: "p7_7", text: "Go to System Documentation → Onboarding tab — work through the full Phase 1/2/3 checklist." },
      { id: "p7_8", text: "Complete test ticket purchase via BLOXoffice (test mode). Verify QR code is generated and emailed." },
      { id: "p7_9", text: "Complete test Stripe merchandise checkout. Verify Transaction record created and webhook fires." },
      { id: "p7_10", text: "Test newsletter signup from the public home page. Verify Fan record created in Admin → Fans." },
    ]
  },
  {
    phase: "Phase 8 — Invite the Filmmaker & Go Live",
    color: "text-emerald-400",
    border: "border-emerald-900/40",
    steps: [
      { id: "p8_1", text: "Go to Admin Settings → Access Management. Invite the filmmaker by email with role 'filmmaker' or 'admin' (discuss with BLOXoffice team which is appropriate)." },
      { id: "p8_2", text: "Walk the filmmaker through the Onboarding Guide in System Documentation." },
      { id: "p8_3", text: "Switch bloxoffice_environment to 'live' in Admin Settings → Site Settings." },
      { id: "p8_4", text: "Enable bug_report_enabled → 'true' in SiteSettings so the bug report button appears on the public site." },
      { id: "p8_5", text: "Verify the public home page loads correctly on the custom domain with correct film title, hero image, and social links." },
      { id: "p8_6", text: "Verify Admin Dashboard loads for the filmmaker and shows correct analytics." },
      { id: "p8_7", text: "Add an entry to the Seed of Doubt DocChangelog noting this template deployment (include the new film name and date)." },
      { id: "p8_8", text: "Announce launch! 🎬 Send the filmmaker their admin credentials and a link to the Onboarding Guide." },
    ]
  }
];

function DeploymentChecklist() {
  const [completed, setCompleted] = useState(() => {
    try {
      const saved = localStorage.getItem('deploy_checklist_v1');
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });
  const [copied, setCopied] = useState(false);

  const toggle = (id) => {
    const next = { ...completed, [id]: !completed[id] };
    setCompleted(next);
    localStorage.setItem('deploy_checklist_v1', JSON.stringify(next));
  };

  const totalSteps = DEPLOY_PHASES.reduce((a, p) => a + p.steps.length, 0);
  const doneSteps = Object.values(completed).filter(Boolean).length;
  const pct = Math.round((doneSteps / totalSteps) * 100);

  const copyGuide = () => {
    const text = DEPLOY_PHASES.map(p =>
      `## ${p.phase}\n${p.steps.map((s, i) => `  ${i + 1}. ${s.text}`).join('\n')}`
    ).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="p-5">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-white font-medium">New Filmmaker Deployment</h3>
              <p className="text-zinc-500 text-sm mt-0.5">{doneSteps} of {totalSteps} steps complete</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-40 h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
              <Badge className={pct === 100 ? 'bg-green-500/10 text-green-300 border-green-500/20' : 'bg-zinc-800 text-zinc-400 border-zinc-700'}>
                {pct === 100 ? '🚀 Deployed!' : `${pct}%`}
              </Badge>
              <button
                onClick={copyGuide}
                className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy as text'}
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Phases */}
      {DEPLOY_PHASES.map((phase) => {
        const phaseDone = phase.steps.filter(s => completed[s.id]).length;
        const phaseComplete = phaseDone === phase.steps.length;
        return (
          <Card key={phase.phase} className={`border ${phase.border} ${phaseComplete ? 'bg-zinc-900/40' : 'bg-zinc-900'}`}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className={`text-base font-medium ${phase.color}`}>{phase.phase}</CardTitle>
                <span className="text-zinc-600 text-xs">{phaseDone}/{phase.steps.length}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {phase.steps.map((step) => (
                <div
                  key={step.id}
                  onClick={() => toggle(step.id)}
                  className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    completed[step.id] ? 'bg-zinc-800/20' : 'bg-zinc-800/50 hover:bg-zinc-800'
                  }`}
                >
                  {completed[step.id]
                    ? <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                    : <Circle className="w-4 h-4 text-zinc-600 mt-0.5 shrink-0" />
                  }
                  <span className={`text-sm leading-relaxed ${completed[step.id] ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>
                    {step.text}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default function DocOperations() {
  return (
    <div className="space-y-6">

      {/* ── DEPLOYMENT GUIDE (new section at top) ── */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white text-lg font-light">
            🚀 New Filmmaker Deployment Guide
          </CardTitle>
          <p className="text-zinc-500 text-sm mt-1">
            Step-by-step checklist for standing up a new BLOXoffice co-op filmmaker website
            from the Seed of Doubt template. Progress is saved in your browser.
            Complete all 8 phases in order — do not skip Phase 3 (data wipe) or Phase 2 (secrets).
          </p>
        </CardHeader>
        <CardContent>
          <DeploymentChecklist />
        </CardContent>
      </Card>

      <DocSection
        title="Environment Setup"
        bullets={[
          "Platform: Base44 (base44.com) — no separate server/hosting needed",
          "Deployment: Automatic on code change via Base44 platform, zero-downtime",
          "Build: Vite bundler via @base44/vite-plugin",
          "Runtime: React 18.2 frontend, Deno Deploy serverless backend functions",
          "Custom Domain: https://www.seedofdoubtmovie.com (configured in Base44 settings)"
        ]}
      />

      <DocSection
        title="Environment Variables (Secrets)"
        text="All secrets configured in Base44 Dashboard → Settings → Environment Variables. BASE44_APP_ID is auto-populated."
        subsections={[
          {
            title: "Required Secrets",
            bullets: [
              "BLOXOFFICE_API_KEY — Live mode BLOXoffice FilmmakerAPIKey. Required for ticket sales, analytics, merchandise sync.",
              "BLOXOFFICE_TEST_API_KEY — Test mode BLOXoffice key. Used when SiteSettings bloxoffice_environment = 'test'.",
              "BLOXOFFICE_MOVIE_ID — Movie identifier on BLOXoffice. Used by getBloxofficeTicketData. No default/fallback.",
              "BLOXOFFICE_BASE_URL — Base URL for BLOXoffice API (https://bloxoffice.net/functions/). Used by validateTicket.",
              "STRIPE_SECRET_KEY — Filmmaker's own Stripe secret key. Used by initiateStripeCheckout for merchandise sales (DVD, Blu-Ray).",
              "STRIPE_WEBHOOK_SECRET — Stripe webhook signing secret. CRITICAL for syncStripeWebhook signature validation.",
              "SHOPIFY_WEBHOOK_SECRET — Shopify webhook signing secret (HMAC key). Required for receiveShopifyWebhook signature validation. Found in Shopify Admin → Settings → Notifications → Webhooks."
            ]
          },
          {
            title: "SiteSettings Entity (Dynamic Config)",
            bullets: [
              "bloxoffice_environment: 'test' or 'live' — toggles which API key is used",
              "trailer_url: YouTube/Vimeo embed URL for hero section",
              "hero_image_url: Background image for homepage",
              "bloxoffice_url, imdb_url, instagram_url, twitter_url, facebook_url, youtube_url: External links",
              "shopify_enabled: 'true' or 'false' — toggles merchandise sales between Shopify and Stripe",
              "shopify_store_domain: Shopify store domain (e.g., my-store.myshopify.com)",
              "shopify_storefront_url: Public URL for customer browsing",
              "bloxoffice_shopify_webhook_url: BLOXoffice endpoint for Shopify analytics forwarding"
            ]
          }
        ]}
      />

      <DocSection
        title="Deployment Process"
        bullets={[
          "Code changes pushed via Base44 platform editor — auto-build and deploy",
          "Entity schema changes: update entities/*.json — auto-applied",
          "Backend function changes: update functions/*.js — auto-deploy to Deno runtime",
          "No manual CI/CD pipeline needed",
          "Test environment: toggle SiteSettings bloxoffice_environment to 'test'",
          "Production: toggle to 'live' after verification"
        ]}
      />

      <DocSection
        title="Maintenance Tasks"
        bullets={[
          "Monitor BLOXoffice API status — check AdminBloxofficeTest diagnostic tool periodically",
          "Review bug reports in AdminBloxofficeReport → Bug Reports tab — triage and resolve",
          "Update BLOXoffice Issue Report as fixes are confirmed",
          "Review fan engagement scores and adjust segmentation for campaigns",
          "Clean up old/unused media assets to manage storage",
          "Update SEO metadata for new pages or content changes",
          "Archive sent newsletters to keep list manageable",
          "Test email deliverability periodically (newsletter sends, bug report notifications)",
          "Verify Stripe webhook is active in Stripe dashboard",
          "Check SDK version consistency across backend functions (target: 0.8.20)"
        ]}
      />

      <DocSection
        title="Extension Points"
        bullets={[
          "New entities: create entities/*.json with JSON schema + RLS rules",
          "New admin pages: create pages/Admin*.js — add to AdminDashboard quickActions array",
          "New backend functions: create functions/*.js — auto-deploys as Deno endpoint",
          "New product attributes: create via AdminMerchandise → Product Attributes tab",
          "New distribution channels: add via AdminWaterfall → Distribution Channels section",
          "New waterfall tiers: add via AdminWaterfall → Waterfall Tiers section",
          "New AI prompts: extend Marketing Assistant or Publicist with additional generation categories",
          "New components: create in components/ directory (subfolders allowed)",
          "Custom dashboard modules: configure via AdminDashboardSettings → DashboardConfig entity",
          "New fan tags/sources: Fan entity fields accept any string values"
        ]}
      />

      <DocSection
        title="Known Limitations"
        bullets={[
          "No SSR — SEO meta tags update client-side, not visible to bots without JS rendering",
          "CSV import processes serially — slow for large files (>500 rows)",
          "Image compression client-side only — no server-side validation or optimization",
          "Newsletter sending loops per recipient — no batch email API available",
          "BLOXoffice API endpoint URLs hardcoded — require manual update if changed",
          "No automated backups of entity data (platform-managed by Base44)",
          "File storage limited by Base44 plan tier",
          "No rate limiting on backend functions (relies on platform-level protection)",
          "validateTicket uses open CORS (*) — relies on BLOXoffice-side security for ticket validation",
          "Some backend functions use older SDK version (0.8.6) — should standardize to 0.8.20",
          "getBloxofficeMerchandise points to wrong URL (film-plan-go.base44.app instead of bloxoffice.net)",
          "Google Sheets export requires OAuth connector authorization (not yet set up)"
        ]}
      />

      <DocSection
        title="Troubleshooting Guide"
        subsections={[
          {
            title: "Revenue Analytics Not Loading",
            text: "Use /AdminBloxofficeTest diagnostic tool (all 3 tests should pass). Check: (1) SiteSettings bloxoffice_environment set correctly, (2) appropriate API key exists in secrets, (3) BLOXoffice getFilmmakerAnalytics endpoint returning JSON. Note: BLOXoffice returns text/plain Content-Type for valid JSON — our function handles this."
          },
          {
            title: "Ticket Purchase Fails",
            text: "Check: (1) BLOXoffice environment toggle (test vs live), (2) API key has correct permissions, (3) BLOXOFFICE_MOVIE_ID is set, (4) origin domain is in allowedOrigins list."
          },
          {
            title: "Stripe Webhook Not Registering",
            text: "Check: (1) STRIPE_WEBHOOK_SECRET is set in secrets, (2) webhook endpoint URL is registered in Stripe dashboard for checkout.session.completed events, (3) function logs for signature validation errors."
          },
          {
            title: "Bug Report Button Not Visible",
            text: "Button is controlled by SiteSettings record bug_report_enabled = 'true'. Check: (1) the record exists and is set to 'true', (2) is_public is true on that record so the layout can read it, (3) you are on a public-facing page (not an admin page)."
          },
          {
            title: "CSV Import Fails",
            text: "Check file format: email column is required. Verify file is UTF-8 encoded CSV. Large files (>500 rows) may timeout — split into smaller batches."
          },
          {
            title: "Images Not Compressing",
            text: "Verify browser-image-compression package is installed. Compression only triggers for images >5MB. Check browser console for errors."
          },
          {
            title: "Admin Access Denied",
            text: "Verify user.role === 'admin' in Base44 User entity. Users must be invited with admin role."
          }
        ]}
      />

      <DocSection
        title="Filmmaker Onboarding: Stripe Connect (Template Use)"
        text="When deploying as a template for additional filmmakers via BLOXoffice, each filmmaker needs Stripe Connect for direct revenue payouts."
        subsections={[
          {
            title: "Setup Steps",
            bullets: [
              "1. Receive invite link from BLOXoffice with 'Connect with Stripe' CTA",
              "2. Open Stripe onboarding page — sign in or create Stripe account",
              "3. Choose account type (individual/sole proprietor/LLC)",
              "4. Enter personal + business details (name, address, DOB, business name/website)",
              "5. Add payout bank account or debit card, confirm payout schedule",
              "6. Complete and return to BLOXoffice — account linked",
              "7. Verify status shows 'Active' in BLOXoffice + Stripe authorized applications"
            ]
          },
          {
            title: "Revenue Model",
            text: "Ticket sales: 90% filmmaker / 10% BLOXoffice via Stripe Connect split. Card processing fees deducted before split. BLOXoffice covers platform costs from its 10% share."
          }
        ]}
      />

      <DocSection
        title="Roku Channel SEO (TVstartup)"
        text="Film is distributed via Roku channel through TVstartup integration."
        bullets={[
          "SEO Title (max 100 chars): Include film title + social proof + genre",
          "SEO Description (max 350 chars): Action verb start, genre mentions, director name, CTA",
          "Tags: Mix of film-specific, genre, modifiers, and user intent terms (10-15 tags)",
          "Required Assets: Channel Poster (540x405), HD Poster (290x218), Background (1920x1080), Thumbnail (400x225 16:9)",
          "Cross-Platform: Website embeds player, Roku for TV discovery, BLOXoffice for ticketing/physical media",
          "Analytics: TVstartup dashboard for views, watch time, drop-off, geographic distribution"
        ]}
      />
    </div>
  );
}