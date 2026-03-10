// WHAT: Feature Status documentation tab — the most critical section for developer onboarding
// WHY: Authoritative answer to "what is built vs. what is missing" — must be kept current
// MAINTENANCE RULE: Update this whenever a feature is added, changed, or fixed

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, Circle, Clock, Ban } from 'lucide-react';

const StatusItem = ({ icon: Icon, iconClass, text }) => (
  <li className="text-zinc-300 text-sm flex items-start gap-3">
    <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${iconClass}`} />
    <span className="flex-1">{text}</span>
  </li>
);

export default function DocStatus() {
  return (
    <div className="space-y-6">
      {/* Fully Implemented */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            <CardTitle className="text-white text-lg font-light">Fully Implemented</CardTitle>
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Production Ready</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "Public website: Hero (auto-play trailer, grain effect), Synopsis, Gallery (masonry + lightbox), Cast, Purchase section, Merchandise carousel, Newsletter signup, Footer with social links",
              "Admin authentication and role-based access control on all /Admin* routes",
              "Admin Dashboard with entity statistics, customizable quick actions grid (DashboardConfig), site map",
              "Fan Manager: Manual add, CSV import (AI extraction + duplicate detection), advanced segmentation, CSV export, engagement tracking",
              "Media Manager: Upload with browser-side compression (>5MB), metadata editing, featured/downloadable toggles, type categorization",
              "SEO Manager: Page-level metadata CRUD, AI-assisted generation, active/inactive toggle, dynamic meta injection, XML sitemap generation",
              "Newsletter System: Creation with rich HTML editor, targeting by tags/patron levels, status tracking (draft/scheduled/sent)",
              "Revenue Analytics: BLOXoffice API fully operational — live data ($113.88 revenue, 18 tickets), diagnostic tool (3/3 tests passing), graceful $0 fallback on API failure",
              "AI Marketing Assistant: Campaign, content calendar, budget plan, outreach template generation via InvokeLLM",
              "AI Publicist Toolkit: Press releases, social posts, taglines, email pitches, festival submissions via InvokeLLM",
              "Waterfall Management: Tiered obligations with payment recording, auto-recoupment, progress visualization",
              "Distribution Channels: Multi-platform CRUD with revenue logging, contract management, BLOXoffice-managed flag",
              "Merchandise Manager: Full product CRUD, image upload, Stripe sync (with duplicate prevention + tax codes), BLOXoffice sync, NFT config",
              "Product Attributes: Flexible custom fields (dropdown/text/number) per product with required/optional toggle",
              "Pre-Order System: Interest registration, confirmation emails, converts_to_soft_ticket support",
              "BLOXoffice Ticket Integration: ForeverVision NFT + Collector's Edition checkout via BLOXoffice API (90/10 split)",
              "Stripe Checkout: Direct merchandise sales (DVD, Blu-Ray) on filmmaker's own Stripe account",
              "Stripe Webhook: syncStripeWebhook handles checkout.session.completed, registers purchases with BLOXoffice retroactively",
              "Ticket Validation: Backend proxy (validateTicket) validates codes with BLOXoffice, grants film access with video_url",
              "Film Player: WatchFilm page with Clappr.js, ticket code input, cinematic dark theme, fullscreen/PiP support",
              "Bug Report System: BugReport entity, in-app dialog with screenshot capture, email notifications, admin management panel",
              "BLOXoffice API Issue Report: Documented issues with status updates and BLOXoffice team responses",
              "Marketing Plan: Interactive budget planner with union considerations, saves to MarketingPlanData entity",
              "Dashboard Customization: AdminDashboardSettings page to toggle/reorder modules via DashboardConfig entity",
              "Site Settings: Configurable trailer URLs, social links, hero image, BLOXoffice environment (test/live) toggle",
              "Feature Roadmap: AdminRoadmap page with implemented/planned feature tracking",
              "Opt-Out Workflow: sendBloxofficeOptOut with API-first + email fallback pattern",
              "AI Waterfall Assistant: waterfall_manager_agent with document upload, file parsing, entity CRUD across WaterfallTier/DistributionChannel/RightsDocument",
              "Shopify Integration: receiveShopifyWebhook with HMAC verification, MerchandisePurchase entity, admin toggle, Shopify/Stripe mode switching",
              "MerchandisePurchase tracking: Records from Shopify webhooks (orders/create, fulfilled, refunded) with BLOXoffice analytics forwarding"
            ].map((text, i) => (
              <StatusItem key={i} icon={CheckCircle2} iconClass="text-green-400" text={text} />
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* ⛔ Blocked Features */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Ban className="w-5 h-5 text-red-500" />
            <CardTitle className="text-white text-lg font-light">Blocked Features</CardTitle>
            <Badge className="bg-red-500/20 text-red-300 border-red-500/30">Cannot Proceed</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "⛔ Algorand NFT Minting — Legal hold, pending attorney approval. All on-chain functionality paused. QR-based soft tickets via BLOXoffice are the complete ticket mechanism.",
              "⛔ NFT Contract Deployment — Blocked by same legal hold. Merchandise entity retains nft_contract_address and nft_metadata_url fields but they are dormant. NFT fields hidden in admin UI behind nft_features_enabled SiteSettings flag (set to false).",
              "⛔ NFT Marketplace Integration — Cannot proceed until legal clears blockchain/NFT operations.",
              "⛔ syncMerchandise NFT Config Sync — Previously sent nft_config to BLOXoffice. Code path removed; will not send NFT data until legal approval."
            ].map((text, i) => (
              <StatusItem key={i} icon={Ban} iconClass="text-red-500" text={text} />
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Partially Implemented */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <CardTitle className="text-white text-lg font-light">Partially Implemented / Known Gaps</CardTitle>
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">Needs Work</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "Revenue Analytics: Dashboard fully operational. Real data flowing: $113.88 gross revenue, 18 tickets sold, $91.08 net. Data transformation maps BLOXoffice object format to chart arrays.",
              "Opt-Out Notice: BLOXoffice receiveOptOutNotice endpoint confirmed working. Our sendBloxofficeOptOut uses API path; email fallback only triggers on network failure.",
              "Newsletter Sending: Email creation works, bulk sending loops Core.SendEmail per recipient (no batch API). Slow for large lists. Needs Promise.allSettled concurrency optimization.",
              "Google Sheets Export: exportWaterfallToSheets returns formatted data but OAuth connector not authorized — requires Google Sheets app connector setup.",
              "Merchandise BLOXoffice Sync: syncMerchandise function coded, SDK updated to 0.8.20, but BLOXoffice syncMerchandise endpoint unverified. Sync button disabled in admin UI with tooltip. Set bloxoffice_sync_verified=true in SiteSettings once BLOXoffice confirms.",
              "Social Media Links: Footer renders social icons but links may be placeholders if not configured in SiteSettings.",
              "Press Kit Download: Individual assets downloadable, no batch ZIP download implemented."
            ].map((text, i) => (
              <StatusItem key={i} icon={AlertTriangle} iconClass="text-amber-400" text={text} />
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Resolved Issues */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-blue-400" />
            <CardTitle className="text-white text-lg font-light">Recently Resolved</CardTitle>
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">Fixed</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "RESOLVED 2026-02-23: Ticketing purchase flow fully integrated with BLOXoffice. registerExternalTicketPurchase endpoint confirmed live. Stripe webhook operational.",
              "RESOLVED 2026-03-06: Bug Report tool rewired from external ILS API to local BugReport entity + email notification. Reports now persist in database and appear in admin panel.",
              "RESOLVED 2026-03-10: Layout.js raw fetch() replaced with TanStack Query reading from SiteSettings entity (bug_report_enabled key). Removed fragile external ILS API dependency entirely.",
              "RESOLVED 2026-03-10: All backend functions standardized to @base44/sdk@0.8.20 (was mixed 0.8.6/0.8.20).",
              "RESOLVED 2026-03-10: getBloxofficeMerchandise domain fixed from film-plan-go.base44.app to bloxoffice.net/functions.",
              "RESOLVED 2026-03-10: initiateBloxofficeMerchandisePurchase domain fixed from film-plan-go.base44.app to bloxoffice.net/functions.",
              "RESOLVED 2026-03-10: Origin whitelisting standardized across all public functions — removed localhost, added www.seedofdoubtmovie.com and preview domain.",
              "RESOLVED 2026-03-10: validateTicket CORS changed from Access-Control-Allow-Origin: * to origin-validated allowlist.",
              "RESOLVED 2026-03-10: NFT fields hidden in Merchandise Manager behind nft_features_enabled SiteSettings flag.",
              "RESOLVED 2026-03-10: syncMerchandise NFT config code path disabled (was sending nft_config to BLOXoffice for NFT products).",
              "RESOLVED 2026-03-10: File upload validation added to RightsDocumentManager — enforces type allowlist and 50MB size limit.",
              "RESOLVED 2026-03-10: Code annotation standard applied to all modified backend functions (WHAT/WHY comments).",
              "RESOLVED 2026-03-06: getRevenueAnalytics updated to parse JSON regardless of Content-Type (BLOXoffice returns text/plain). Falls back to 502 only if JSON.parse fails.",
              "RESOLVED 2026-03-06: AdminRevenueAnalytics data transformation added — converts BLOXoffice object-format revenueByType/salesByType to chart-friendly arrays, maps aliased fields to dashboard KPIs.",
              "RESOLVED 2026-03-06: AdminBloxofficeReport refactored into tabbed view with BLOXoffice API Issues + Bug Reports tabs.",
              "RESOLVED 2026-03-06: BLOXoffice Issue #1 & #3 — getFilmmakerAnalytics 403 fixed. Root cause: API key hash mismatch (searched raw key instead of SHA-256 hash). BLOXoffice added hashAPIKey(), CORS, dual auth headers, period param alias, and response field aliases.",
              "RESOLVED 2026-03-06: BLOXoffice Issue #2 — receiveOptOutNotice 502 fixed. Root cause: endpoint was named receiveFilmmakerOptOut. BLOXoffice created new function matching our expected name with payload translation.",
              "NEW 2026-03-06: BLOXoffice deployed apiStatus health check endpoint (GET/POST, no auth). Diagnostic tool updated to use it.",
              "UPDATED 2026-03-06: testBloxofficeConnection function rewritten to test apiStatus, getFilmmakerAnalytics, and getMovieDataAPI with environment-aware API keys."
            ].map((text, i) => (
              <StatusItem key={i} icon={CheckCircle2} iconClass="text-blue-400" text={text} />
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Not Implemented */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Circle className="w-5 h-5 text-zinc-500" />
            <CardTitle className="text-white text-lg font-light">Not Yet Implemented</CardTitle>
            <Badge className="bg-zinc-500/20 text-zinc-300 border-zinc-500/30">Planned</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "Titlepool Rights Management integration (planned for legal document management within waterfall system)",
              "Rights document expiration alerts and automated reminders (RightsDocument entity exists but no UI/automation)",
              "Automated waterfall payments from BLOXoffice revenue (currently manual tracking only)",
              "Revenue attribution to specific waterfall tiers (per-channel attribution)",
              "Automated email sequences / drip campaigns (currently manual newsletter sends)",
              "Fan engagement scoring automation (engagement_score field exists but manually set)",
              "A/B testing for newsletters or marketing campaigns",
              "Advanced analytics beyond BLOXoffice (website traffic, conversion rates, engagement metrics)",
              "Social media scheduling or direct posting",
              "Film festival submission tracking",
              "Crowdfunding integration beyond manual donor tracking in Fan entity",
              "Mobile app / PWA packaging",
              "Multi-language support",
              "User-uploaded content or community features",
              "Screening calendar with ticket purchase links (planned, high priority on roadmap)",
              "Behind-the-scenes blog / content management",
              "IMDb data integration (pull cast/crew, ratings)",
              "Batch press kit ZIP download"
            ].map((text, i) => (
              <StatusItem key={i} icon={Circle} iconClass="text-zinc-500" text={text} />
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Known Constraints */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white text-lg font-light">Known Constraints & Assumptions</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "TICKETING DUAL MODE: BLOXoffice checkout is primary; direct Stripe is fallback. Both sync to BLOXoffice.",
              "API KEY PERMISSIONS: FilmmakerAPIKey must have 'register_external_purchase' permission for webhook sync.",
              "STRIPE METADATA: Direct Stripe payment links should include ticket_type and product_name in session metadata.",
              "EMAIL COLLECTION: BLOXoffice checkout requires email upfront for ticket delivery and access management.",
              "CANONICAL URL: All internal links, sitemap, and SEO use https://www.seedofdoubtmovie.com/PageName format.",
              "NO SSR: SEO meta tags update client-side only — not server-rendered for search bots.",
              "ENVIRONMENT TOGGLE: SiteSettings 'bloxoffice_environment' switches between test/live API keys for BLOXoffice.",
              "PREVIEW DOMAINS: initiateBloxofficeTicketCheckout and initiateStripeCheckout allow preview--seed-of-doubt.base44.app.",
              "FAN vs USER: Fan entity is separate from built-in User entity. Fans don't need app accounts.",
              "IMAGE COMPRESSION: Client-side only, on upload. No batch optimization or CDN beyond Base44.",
              "FILE STORAGE: Limited by Base44 plan. No automated backups (platform-managed).",
              "BLOXOFFICE API: Base URL https://bloxoffice.net/functions/ — may change, requires manual update.",
              "validateTicket uses X-API-Key header (not Bearer) for BLOXoffice — different auth pattern from other endpoints."
            ].map((text, i) => (
              <StatusItem key={i} icon={Clock} iconClass="text-zinc-600" text={text} />
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Testing Checklist */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white text-lg font-light">Critical Testing Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[
              "1. BLOXoffice Checkout: Enter email → click Purchase → verify redirect to BLOXoffice Stripe checkout",
              "2. Ticket Code Generation: Complete purchase → verify ticket code arrives via email from BLOXoffice",
              "3. Film Access: Enter ticket code on WatchFilm → verify video player loads and allows viewing",
              "4. Direct Stripe Fallback: Toggle to direct Stripe → complete purchase → verify webhook registers with BLOXoffice",
              "5. Webhook Handler: Configure Stripe webhook → trigger test payment → check function logs for BLOXoffice registration",
              "6. Preview Environment: Verify purchases work from preview--seed-of-doubt.base44.app domain",
              "7. Error Handling: Test invalid emails, network failures, BLOXoffice API errors — verify graceful fallback messages",
              "8. Bug Report: Submit bug report from public page → verify appears in admin panel + email sent",
              "9. Merchandise Checkout: Buy DVD/Blu-Ray → verify Stripe session creation on filmmaker's account",
              "10. End-to-End: Homepage → Buy Ticket → Receive Code → Watch Film (full journey)"
            ].map((text, i) => (
              <StatusItem key={i} icon={CheckCircle2} iconClass="text-zinc-600" text={text} />
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}