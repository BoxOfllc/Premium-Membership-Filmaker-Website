import React from 'react';
import DocSection from './DocSection';

export default function DocFeatures() {
  return (
    <div className="space-y-6">
      <DocSection
        title="User Roles & Permissions"
        bullets={[
          "Admin: Full access to all /Admin* pages, entity CRUD, backend function invocation, system configuration",
          "User (Regular): Can view public pages (Home, BuyTicket, WatchFilm, Merchandise). Can submit bug reports. Cannot access admin pages.",
          "Unauthenticated: Can view all public pages, submit newsletter signups (creates Fan entity), submit pre-order interest. Cannot submit bug reports.",
          "Built-in User Entity: Managed by Base44 — id, email, full_name, role (admin/user), created_date",
          "Entity RLS: Most entities have role-based read/write restrictions. Fans, BugReports, PreOrderInterest allow public create but admin-only read/update/delete.",
          "Backend Functions: Admin-only functions verify user.role === 'admin' and return 401. Public-facing functions (validateTicket, registerPreOrderInterest) have origin validation instead."
        ]}
      />

      <DocSection
        title="Fan Management Workflow"
        bullets={[
          "Add fans manually (email required, name/source/patron_level/tags optional)",
          "Import via CSV with AI-powered extraction (Core.ExtractDataFromUploadedFile)",
          "Duplicate detection on email, name, or address with resolution (skip/replace/keep both)",
          "Advanced segmentation filters: source, patron level, tags, engagement, donations, subscription status",
          "Export filtered fan lists to CSV",
          "Track engagement: donations, trailer views, engagement scores (currently manual)",
          "Newsletter signup on public site creates Fan with source='website', is_subscribed=true"
        ]}
      />

      <DocSection
        title="Media Management Workflow"
        bullets={[
          "Upload images/videos — automatic browser-side compression for images >5MB",
          "Edit metadata post-upload: title, type (key_art/poster/still/behind_scenes/trailer/press_kit), description, display_order",
          "Toggle is_featured for homepage gallery display, is_downloadable for press kit inclusion",
          "Public gallery renders featured assets in masonry layout with lightbox viewer",
          "File storage via Base44 Core.UploadFile integration",
          "Quick link to Trailer Manager (AdminTrailers) from Media Manager header"
        ]}
      />

      <DocSection
        title="Trailer Management Workflow (AdminTrailers)"
        bullets={[
          "✅ IMPLEMENTED — Manage OTT-hosted trailer cuts via FilmTrailer entity",
          "Add multiple trailer cuts: Full Trailer, 60s Spot, 30s Spot, 15s Teaser, etc.",
          "Each trailer stores an HLS stream URL (.m3u8) from TVStartup/Roku CDN",
          "Designate one trailer as 'Default' — plays when visitor clicks 'Watch Trailer' on homepage",
          "Designate one trailer as 'Hero Background' — plays muted/looping behind the hero section (desktop only)",
          "Built-in HLS preview player in admin edit form",
          "Homepage HeroSection pulls trailers from FilmTrailer entity — not from SiteSettings",
          "TrailerSelector component lets viewers switch between multiple active cuts in the modal",
          "Accessible from Admin Dashboard quick actions + Media Manager header link"
        ]}
      />

      <DocSection
        title="Ticketing & Film Access Workflow"
        text="Dual-mode purchase system supporting both BLOXoffice-managed checkout and direct Stripe links."
        subsections={[
          {
            title: "BLOXoffice Checkout (Primary)",
            bullets: [
              "User enters email on BuyTicket page → selects ticket type (ForeverVision NFT / Collector's Edition)",
              "Frontend invokes initiateBloxofficeTicketCheckout backend function",
              "Function fetches env-appropriate API key, POSTs to BLOXoffice initiateFilmmakerCheckout",
              "BLOXoffice creates Stripe session on THEIR Stripe account (90/10 revenue split)",
              "User redirected to Stripe Checkout → completes payment",
              "BLOXoffice generates ticket code (BLOX-MOVIEID-FV-XXXXXX), sends to buyer via email",
              "User enters ticket code on WatchFilm page → validated via validateTicket proxy → grants access"
            ]
          },
          {
            title: "Direct Stripe Fallback + Webhook Sync",
            bullets: [
              "Toggle on BuyTicket page enables direct Stripe payment links",
              "On purchase completion, Stripe fires checkout.session.completed webhook",
              "syncStripeWebhook function validates signature (STRIPE_WEBHOOK_SECRET), extracts metadata",
              "POSTs purchase data to BLOXoffice registerExternalTicketPurchase endpoint",
              "BLOXoffice creates SoftTicketPurchase record with purchase_source='external_direct'",
              "Returns ticket_id, access_code for buyer"
            ]
          },
          {
            title: "Film Access (WatchFilm / WatchMovie / VideoPlayer)",
            bullets: [
              "User enters ticket code → frontend calls validateTicket backend function",
              "Function POSTs to BLOXoffice validateSoftTicket using X-API-Key header",
              "BLOXoffice returns valid/invalid + movie_data with video_url if access granted",
              "Frontend renders video player with Clappr.js / .m3u8 stream from TVstartup/Roku",
              "Supports ForeverVision (lifetime), One-Time Watch (expires), Rental (time-limited)"
            ]
          }
        ]}
      />

      <DocSection
        title="Merchandise & E-Commerce Workflow"
        subsections={[
          {
            title: "Admin Merchandise Management",
            bullets: [
              "Create products: title, type (digital_forevervision/physical_bluray/physical_dvd/physical_vhs/merchandise), price, description, image",
              "Configure NFT fields: contract address, metadata URL for serialized editions",
              "Define custom ProductAttributes: dropdown/text/number inputs (size, color, state, etc.)",
              "✅ FIX: Sync to Stripe now searches for existing products by name before creating — prevents duplicates on re-sync",
              "✅ FIX: Sync to BLOXoffice skips products that already have a bloxoffice_product_id — prevents duplicates",
              "Pre-order support: set is_preorder, release_date, collect_payment_upfront, converts_to_soft_ticket",
              "Shopify toggle: SiteSettings 'shopify_enabled' switches Merchandise Manager between Stripe sync and Shopify store link"
            ]
          },
          {
            title: "Shopify Integration (Optional)",
            bullets: [
              "Enable via AdminSettings → Shopify Integration toggle (SiteSettings: shopify_enabled='true')",
              "When enabled: Merchandise Manager shows 'Open Shopify Store' button instead of 'Sync to Stripe'",
              "Shopify webhooks (orders/create, orders/fulfilled, orders/refunded) received by receiveShopifyWebhook function",
              "HMAC signature verification using SHOPIFY_WEBHOOK_SECRET environment variable",
              "Each Shopify line item creates a MerchandisePurchase entity record with source='shopify'",
              "BLOXoffice is notified of Shopify sales for analytics attribution (non-blocking)",
              "Configure: shopify_store_domain, shopify_storefront_url, bloxoffice_shopify_webhook_url in AdminSettings"
            ]
          },
          {
            title: "Public Purchase Flow (Filmmaker Site)",
            bullets: [
              "Homepage MerchandiseCarousel displays active products fetched from getBloxofficeMerchandise",
              "User clicks Buy → initiateStripeCheckout creates Stripe session on filmmaker's own Stripe account (when Shopify disabled)",
              "When Shopify enabled: physical product purchases redirect to Shopify storefront URL",
              "Physical products (DVD, Blu-Ray) use filmmaker's Stripe or Shopify; tickets always use BLOXoffice's Stripe",
              "Pre-order items: registerPreOrderInterest function captures email/name/quantity, sends confirmation email"
            ]
          }
        ]}
      />

      <DocSection
        title="Waterfall & Rights Management Workflow"
        bullets={[
          "Create waterfall tiers (expense/investor/deferred/backend/profit_share) with priority ordering",
          "Track obligations: total_amount, amount_paid, is_recouped — auto-status on full payment",
          "Record payments via dialog with amount and notes",
          "Distribution channels: FAST/TVOD/SVOD/AVOD/Theatrical/Airline/Cruise/Hotel/Other",
          "Log revenue per channel, set contract dates, revenue share %, territory restrictions",
          "Mark channels as managed_by_bloxoffice for platform oversight",
          "Revenue Overview dashboard syncs with BLOXoffice via getRevenueAnalytics (tolerant JSON parsing, object→array transformation for charts)",
          "Send opt-out notice: tries BLOXoffice API first, falls back to email if 502/500 (sendBloxofficeOptOut)",
          "Export waterfall data to Google Sheets format (exportWaterfallToSheets — requires OAuth, currently returns formatted data)",
          "AI Assistant tab: waterfall_manager_agent — upload PDF/Excel/CSV documents to extract waterfall tiers, distribution channels, and rights data",
          "AI can create/read/update/delete WaterfallTier, DistributionChannel, and RightsDocument entities after user approval",
          "Conversational interface with session history, file upload, and real-time streaming responses"
        ]}
      />

      <DocSection
        title="Newsletter & Email Workflow"
        bullets={[
          "Create newsletters with subject, HTML content (rich editor), target filters (tags, patron levels)",
          "Status tracking: draft → scheduled → sent",
          "Sending uses Core.SendEmail per recipient (no batch API — loops serially)",
          "Admin email notifications for new fan signups via sendNewsletterNotification function",
          "All emails sent from Base44 platform email (configurable from_name)"
        ]}
      />

      <DocSection
        title="SEO & Sitemap Workflow"
        bullets={[
          "Create SEO metadata per page path: meta_title, meta_description, meta_keywords, og_image",
          "AI-assisted meta tag generation via Core.InvokeLLM",
          "Toggle is_active per page — inactive SEO records hidden from non-admin users",
          "Dynamic injection on public pages via SEOHead component (client-side, not SSR)",
          "Canonical URL format: https://www.seedofdoubtmovie.com/PageName",
          "Automatic XML sitemap at /functions/generateSitemap using canonical base URL"
        ]}
      />

      <DocSection
        title="Drip Campaign Workflow (AdminDripCampaigns)"
        subsections={[
          {
            title: "Campaign Management",
            bullets: [
              "✅ IMPLEMENTED — Create automated email sequences with configurable triggers (new_fan, manual, tag_added)",
              "✅ NEW: AI Campaign Generator — describe a campaign and AI drafts the full email sequence (name, description, all steps)",
              "✅ NEW: Per-email AI Rewrite — regenerate individual email subject/body without affecting other steps",
              "Rich HTML editor (ReactQuill) for each email body with {{name}} and {{email}} personalization tokens",
              "Configurable delays between steps (hours), patron level targeting, campaign status (active/paused/archived)",
              "Process Now button manually triggers processDripCampaigns to send due emails"
            ]
          },
          {
            title: "Enrollment Management",
            bullets: [
              "✅ NEW: Manual enrollment — search and select fans from the database to add to any campaign",
              "✅ NEW: Restart capability — re-enroll paused or completed fans from step 0",
              "View enrollment progress with visual progress bars per fan",
              "Remove active enrollments (sets status to paused)",
              "Automatic enrollment via entity automation on new Fan creation (enrollFanInDrip function)",
              "Duplicate detection — fans already in a campaign cannot be re-enrolled"
            ]
          }
        ]}
      />

      <DocSection
        title="Marketing & AI Tools Workflow"
        subsections={[
          {
            title: "AI Marketing Assistant (AdminMarketingAssistant)",
            bullets: [
              "Campaign tab: AI-generated marketing campaign strategies",
              "Calendar tab: AI social media content calendars",
              "Budget tab: AI budget allocation plans",
              "Outreach tab: AI templates for festivals, press, influencers, distributors",
              "✅ UPGRADED: Press Kit tab — section-by-section editable EPK generator with per-section AI regeneration",
              "Press Kit saves to SiteSettings and auto-populates the public /PressKit page",
              "✅ NEW: PDF export generates a visually formatted press kit document via generatePressKitPDF backend function"
            ]
          },
          {
            title: "Distribution Consultant Agent (MarketingPlan → Consultant tab)",
            bullets: [
              "✅ NEW: AI agent with 20+ years of indie film distribution expertise",
              "Specializes in grassroots marketing, festival strategy, social media growth hacking, BLOXoffice distribution",
              "Has read access to: MarketingPlanData, Fan, Screening, Merchandise, DistributionChannel, MediaAsset, SiteSettings, Transaction, DripCampaign, WaterfallTier",
              "Embedded chat interface on the Marketing Plan page with conversation history and suggested starter questions",
              "Accessible from Admin Dashboard via agent backoffice"
            ]
          },
          {
            title: "Other AI Tools",
            bullets: [
              "Publicist Toolkit: AI-generated press releases, social posts, taglines, email pitches",
              "Marketing Plan: Interactive budget planner with union considerations, saves to MarketingPlanData entity",
              "Waterfall AI Assistant: Upload contracts to auto-extract tier data"
            ]
          }
        ]}
      />

      <DocSection
        title="Bug Tracking & Issue Reporting"
        text="Dual-system for internal bug reports and external API issue tracking."
        subsections={[
          {
            title: "User Bug Reports (BugReport entity)",
            bullets: [
              "Floating bug button on public pages (visible when maintenance plan active via ILS API check)",
              "BugReportDialog captures: title, description, email, page URL, user agent, optional screenshot + file attachments",
              "Screenshot auto-captured via html2canvas library",
              "Report saved to BugReport entity (status: new) + email notification to independentlogisticsservices@gmail.com",
              "Admin views/manages reports on AdminBloxofficeReport page → Bug Reports tab (status: new/in_progress/resolved/closed)"
            ]
          },
          {
            title: "BLOXoffice API Issue Tracking",
            bullets: [
              "Documented on AdminBloxofficeReport page → BLOXoffice API Issues tab",
              "Tracks 3 known issues: Revenue Analytics 403, Opt-Out 502→500, Waterfall Revenue (depends on #1)",
              "Updated with BLOXoffice team's response and fix status",
              "Includes confirmed working endpoints and general recommendations"
            ]
          }
        ]}
      />
    </div>
  );
}