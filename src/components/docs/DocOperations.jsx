import React from 'react';
import DocSection from './DocSection';

export default function DocOperations() {
  return (
    <div className="space-y-6">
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
            text: "Button visibility depends on external ILS API check (ils.base44.app/api/functions/getBugReportStatus). If ILS is down, button won't show. Check Layout.js for the fetch call."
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