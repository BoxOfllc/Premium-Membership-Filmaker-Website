import React from 'react';
import DocSection from './DocSection';

export default function DocTechnical() {
  return (
    <div className="space-y-6">
      <DocSection
        title="Data Models (Entities)"
        text="All entities have built-in fields: id, created_date, updated_date, created_by. User entity is built-in (id, email, full_name, role, created_date). Fields marked with * are required."
        subsections={[
          {
            title: "Fan",
            text: "email*, name, source (enum: development/preproduction/crowdfunding/website/screening/social_media/referral/other), patron_level (subscriber/supporter/patron/executive_producer), tags[], notes, is_subscribed, has_donated, donation_amount, has_watched_trailer, last_engagement_date, engagement_score. RLS: public create, admin-only read/update/delete."
          },
          {
            title: "MediaAsset",
            text: "title*, type* (key_art/poster/still/behind_scenes/trailer/press_kit/other), file_url, thumbnail_url, description, is_featured, is_downloadable, display_order. RLS: public read for featured, admin full access."
          },
          {
            title: "SEO",
            text: "page_path*, meta_title*, meta_description*, meta_keywords, og_image, is_active. RLS: public read for active, admin full access."
          },
          {
            title: "SiteSettings",
            text: "setting_key*, value*, description. Used for: bloxoffice_environment, trailer_url, hero_image_url, social links, etc. RLS: public read, admin create/update/delete."
          },
          {
            title: "Newsletter",
            text: "subject*, content*, status (draft/scheduled/sent), target_tags[], target_patron_levels[], sent_count, sent_date. RLS: admin only."
          },
          {
            title: "Merchandise",
            text: "title*, product_type*, price*, category* (digital_streaming/physical_media/merchandise/nft), description, image_url, stock_quantity, is_active, stripe_product_id, stripe_price_id, bloxoffice_product_id, nft_contract_address, nft_metadata_url, display_order, custom_attributes{}, tax_code, last_synced, last_synced_bloxoffice, preorder_settings{is_preorder, collect_payment_upfront, release_date, preorder_message, merchandise_type, converts_to_soft_ticket, soft_ticket_id}. RLS: public read for active, admin full access."
          },
          {
            title: "ProductAttribute",
            text: "attribute_name*, attribute_type (dropdown/text/number), options[], is_required, display_order, is_active. RLS: admin only."
          },
          {
            title: "PreOrderInterest",
            text: "merchandise_id*, customer_email*, customer_name, quantity, status (pending/notified/converted/cancelled), notes, notified_date, converted_date, merchandise_type, converts_to_soft_ticket, soft_ticket_id, soft_ticket_code. RLS: public create, admin read/update/delete."
          },
          {
            title: "WaterfallTier",
            text: "tier_name*, tier_order*, tier_type* (expense/investor/deferred/backend/profit_share), total_amount, amount_paid, percentage_share, recipient_name, recipient_email, is_recouped, notes. RLS: admin only."
          },
          {
            title: "DistributionChannel",
            text: "channel_name*, channel_type* (FAST/TVOD/SVOD/AVOD/THEATRICAL/AIRLINE/CRUISE/HOTEL/OTHER), platform, status (pending/approved/active/inactive/rejected), managed_by_bloxoffice, contract_start_date, contract_end_date, revenue_share_percentage, territory, total_revenue, notes. RLS: admin only."
          },
          {
            title: "RightsDocument",
            text: "document_name*, document_type* (distribution_contract/music_license/actor_release/location_release/chain_of_title/insurance/other), file_url, expiration_date, related_channel_id, status (active/expired/pending_renewal/archived), reminder_sent, notes. RLS: admin only. NOTE: Entity exists but no UI implemented yet."
          },
          {
            title: "BugReport",
            text: "title*, description*, reporter_email, page, user_agent, screenshot_url, attachment_urls[], status (new/in_progress/resolved/closed), priority (low/medium/high/critical), admin_notes. RLS: public create, admin read/update/delete."
          },
          {
            title: "DashboardConfig",
            text: "module_id*, is_enabled, display_order, module_data{title, description, icon, href, color}. RLS: admin only."
          },
          {
            title: "MarketingPlanData",
            text: "plan_name*, total_budget*, revenue_goal*, timeline_months*, target_views*, unions{sag, dga, wga, iatse, teamsters}, action_plan[{category, actions[{text, completed}]}]. RLS: admin only."
          },
          {
            title: "MerchandisePurchase",
            text: "order_id*, source* (shopify/stripe/bloxoffice), customer_email*, customer_name, product_title*, product_sku, quantity, unit_price, total_price*, currency, status (pending/paid/fulfilled/refunded/cancelled), fulfillment_status (unfulfilled/partial/fulfilled), shipping_address{}, bloxoffice_movie_id, shopify_order_number, metadata{}, notes. RLS: admin only."
          }
        ]}
      />

      <DocSection
        title="Backend Functions Reference"
        subsections={[
          {
            title: "getRevenueAnalytics",
            text: "Admin-only. Fetches analytics from BLOXoffice getFilmmakerAnalytics. Uses Bearer auth. Environment-aware (test/live via SiteSettings). Parses body as JSON regardless of Content-Type (BLOXoffice returns text/plain for valid JSON). Falls back to 502 only if JSON.parse fails. SDK: 0.8.20.",
            code: "POST https://bloxoffice.net/functions/getFilmmakerAnalytics\nAuth: Bearer {API_KEY}\nBody: { period: '30d', include_revenue: true }\n\nResponse includes aliased fields:\n  totalRevenue, netRevenue, totalSales, revenueByType, revenueOverTime, payoutHistory"
          },
          {
            title: "getBloxofficeTicketData",
            text: "Public. Fetches movie data from BLOXoffice. Environment-aware. SDK: 0.8.6.",
            code: "POST https://bloxoffice.net/functions/getMovieDataAPI\nAuth: Bearer {API_KEY}\nBody: { movie_id: BLOXOFFICE_MOVIE_ID }"
          },
          {
            title: "initiateBloxofficeTicketCheckout",
            text: "Public. Creates BLOXoffice-managed Stripe checkout for tickets. Origin-validated. Environment-aware. SDK: 0.8.6.",
            code: "POST https://bloxoffice.net/functions/initiateFilmmakerCheckout\nAuth: Bearer {API_KEY}"
          },
          {
            title: "initiateStripeCheckout",
            text: "Public. Creates Stripe checkout session on filmmaker's own Stripe for merchandise. Origin-validated. Requires product to have stripe_price_id. SDK: 0.8.6.",
            code: "Uses: STRIPE_SECRET_KEY\nStripe API: 2023-10-16"
          },
          {
            title: "syncStripeWebhook",
            text: "Webhook handler. Validates Stripe signature, processes checkout.session.completed events, registers purchases with BLOXoffice. CRITICAL: Uses constructEventAsync (Deno async crypto). SDK: 0.8.20.",
            code: "POST https://bloxoffice.net/functions/registerExternalTicketPurchase\nAuth: Bearer {API_KEY}\nRequires: STRIPE_WEBHOOK_SECRET"
          },
          {
            title: "validateTicket",
            text: "Public proxy. Validates ticket codes with BLOXoffice. NOTE: Uses X-API-Key header (not Bearer) — different auth pattern. No SDK auth (CORS-open). Forwards movie_data + purchase_info.",
            code: "POST {BLOXOFFICE_BASE_URL}/api/functions/validateSoftTicket\nAuth: X-API-Key {API_KEY}"
          },
          {
            title: "sendBloxofficeOptOut",
            text: "Admin-only. Sends opt-out notice to BLOXoffice. Tries API first (Bearer auth), falls back to email via Core.SendEmail. SDK: 0.8.20.",
            code: "POST https://bloxoffice.net/functions/receiveOptOutNotice\nAuth: Bearer {API_KEY}"
          },
          {
            title: "syncProductsToStripe",
            text: "Admin-only. Syncs Merchandise to Stripe with duplicate prevention (checks existing Stripe products by name). Supports tax codes. SDK: 0.8.6."
          },
          {
            title: "syncProductsToBLOXoffice / syncMerchandise",
            text: "Admin-only. Pushes active merchandise to BLOXoffice marketplace. Includes NFT config. SDK: 0.8.6. Endpoint unverified."
          },
          {
            title: "getBloxofficeMerchandise",
            text: "Public. Fetches active merchandise from BLOXoffice. NOTE: Currently points to film-plan-go.base44.app — needs URL update. SDK: 0.8.6."
          },
          {
            title: "registerPreOrderInterest",
            text: "Public. Registers pre-order interest. Origin-validated. Sends confirmation email. Validates product has preorder_settings.is_preorder. SDK: 0.8.6."
          },
          {
            title: "generateSitemap",
            text: "Public. Generates XML sitemap from SEO entities. Uses canonical base URL."
          },
          {
            title: "exportWaterfallToSheets",
            text: "Admin-only. Formats waterfall data for Google Sheets. OAuth not yet authorized."
          },
          {
            title: "testBloxofficeConnection",
            text: "Admin-only. Diagnostic tool — tests apiStatus health check (no auth), getFilmmakerAnalytics (Bearer auth), and getMovieDataAPI (Bearer auth). Environment-aware. Parses JSON from any Content-Type. Returns summary with pass/fail counts. SDK: 0.8.20.",
            code: "Tests: apiStatus (GET, no auth), getFilmmakerAnalytics (POST, Bearer), getMovieDataAPI (POST, Bearer)\nAll 3 tests passing as of 2026-03-06"
          },
          {
            title: "getAnalytics",
            text: "Admin-only. Legacy analytics function — uses X-API-Key header and BLOXOFFICE_BASE_URL. Superseded by getRevenueAnalytics which uses Bearer auth and hardcoded endpoint. Consider deprecating."
          },
          {
            title: "sendNewsletterNotification",
            text: "Sends email notifications for newsletter-related events."
          },
          {
            title: "createStripeCoupon",
            text: "Admin-only. Creates Stripe coupons/discounts."
          },
          {
            title: "initiateBloxofficeMerchandisePurchase",
            text: "Public. Creates BLOXoffice-managed Stripe checkout for physical products. Environment-aware."
          },
          {
            title: "receiveShopifyWebhook",
            text: "Webhook handler. Verifies Shopify HMAC signature (Web Crypto API, async). Handles orders/create, orders/fulfilled, orders/refunded. Creates/updates MerchandisePurchase entities via asServiceRole. Forwards sale data to BLOXoffice receiveShopifyWebhook (non-blocking). SDK: 0.8.20.",
            code: "Shopify Headers: x-shopify-hmac-sha256, x-shopify-topic, x-shopify-shop-domain\nHMAC: SHA-256 of raw body with SHOPIFY_WEBHOOK_SECRET\nRequires: SHOPIFY_WEBHOOK_SECRET env secret"
          }
        ]}
      />

      <DocSection
        title="Authentication & Authorization Patterns"
        subsections={[
          {
            title: "Frontend Authentication",
            bullets: [
              "base44.auth.me() → returns current user object or throws",
              "base44.auth.isAuthenticated() → returns Promise<boolean>",
              "base44.auth.redirectToLogin(returnUrl) → redirects to login page",
              "base44.auth.logout(redirectUrl?) → logs out, redirects",
              "base44.auth.updateMe(data) → update current user's custom fields",
              "Admin check pattern: const user = await base44.auth.me(); if (!user || user.role !== 'admin') redirectToLogin()"
            ]
          },
          {
            title: "Backend Authentication",
            bullets: [
              "const base44 = createClientFromRequest(req); → initializes SDK from request headers",
              "const user = await base44.auth.me(); → validates token, returns user",
              "base44.asServiceRole → elevated admin-level access for entity operations",
              "Admin-only functions: check user.role === 'admin' after auth, return 401/403 if not",
              "Webhook functions: validate request via provider signature (Stripe constructEventAsync), then use asServiceRole"
            ]
          },
          {
            title: "BLOXoffice API Authentication",
            bullets: [
              "Most endpoints: Authorization: Bearer {BLOXOFFICE_API_KEY} header",
              "Exception: validateSoftTicket uses X-API-Key: {BLOXOFFICE_API_KEY} header",
              "Environment toggle: SiteSettings 'bloxoffice_environment' → test uses BLOXOFFICE_TEST_API_KEY, live uses BLOXOFFICE_API_KEY"
            ]
          }
        ]}
      />

      <DocSection
        title="Security Considerations"
        bullets={[
          "API keys stored in Base44 environment secrets — never exposed to frontend",
          "Backend functions act as secure proxies — frontend never calls external APIs directly",
          "Origin validation on public-facing functions: allowedOrigins whitelist includes production domain + preview domain",
          "Stripe webhook signature validation using constructEventAsync (async crypto in Deno)",
          "Shopify webhook HMAC verification using Web Crypto API (SubtleCrypto) — SHA-256 of raw body against SHOPIFY_WEBHOOK_SECRET",
          "Entity RLS (Row-Level Security): controls who can create/read/update/delete each entity type",
          "File uploads via Base44 Core.UploadFile — no server-side file validation beyond Base44 platform",
          "Image compression client-side only (browser-image-compression) — reduces upload size but no server validation",
          "CORS handled by Base44 platform for SDK calls; custom CORS headers on validateTicket proxy",
          "No rate limiting implemented on backend functions (platform-level may apply)"
        ]}
      />

      <DocSection
        title="BLOXoffice Integration API Summary"
        subsections={[
          {
            title: "Base Configuration",
            code: "Base URL: https://bloxoffice.net/functions/\nAuth: Bearer {FilmmakerAPIKey}\nFormat: POST with JSON body\nResponse: JSON with {success, data/error}"
          },
          {
            title: "Confirmed Working Endpoints",
            bullets: [
              "initiateFilmmakerCheckout — Ticket purchasing (creates Stripe session)",
              "getMovieDataAPI — Movie info + ticket types/pricing",
              "validateSoftTicket — Ticket code validation + video access (uses X-API-Key auth)",
              "registerExternalTicketPurchase — Webhook sync for direct Stripe purchases (live since 2026-02-23)"
            ]
          },
          {
            title: "Recently Fixed Endpoints (All Confirmed Working 2026-03-06)",
            bullets: [
              "getFilmmakerAnalytics — FIXED & VERIFIED. Was 403 (API key hash mismatch). Now supports Bearer + X-API-Key, period param alias, aliased response fields (totalRevenue, netRevenue, revenueByType, etc.). Returns text/plain Content-Type for valid JSON.",
              "receiveOptOutNotice — FIXED & VERIFIED. Was 502 (function was named receiveFilmmakerOptOut). New function created matching our expected name with payload translation.",
              "apiStatus — NEW & VERIFIED. Health check endpoint returning full API directory with all endpoint schemas. No auth required. GET or POST."
            ]
          },
          {
            title: "Endpoints Still Unverified",
            bullets: [
              "syncMerchandise — Unverified. May not be deployed yet on BLOXoffice.",
              "listPhysicalProducts — Currently on film-plan-go.base44.app, needs migration to bloxoffice.net"
            ]
          },
          {
            title: "Revenue Split Model",
            text: "External website ticket sales: 90% filmmaker / 10% BLOXoffice. Physical merchandise via BLOXoffice: 90% filmmaker / 10% BLOXoffice. Direct Stripe merchandise (filmmaker's Stripe): 100% filmmaker minus Stripe fees."
          }
        ]}
      />
    </div>
  );
}