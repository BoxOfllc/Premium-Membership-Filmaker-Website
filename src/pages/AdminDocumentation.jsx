import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, BookOpen, Box, Workflow, CheckCircle2, Code, 
  Settings, Film, Users, Mail, DollarSign, Image as ImageIcon,
  Search, FileText, Database, Shield, Zap, ExternalLink
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function AdminDocumentation() {
  const [searchTerm, setSearchTerm] = useState('');

  const sections = {
    architecture: {
      title: "System & Architecture Overview",
      icon: Box,
      content: [
        {
          title: "Application Purpose",
          text: "This platform is an indie filmmaker website builder designed for 'Seed of Doubt' by Jon L. Julsrud. It provides a complete solution for film marketing, fan engagement, and distribution management."
        },
        {
          title: "Core Architecture",
          text: "Built on Base44 platform using React, Tailwind CSS, and TypeScript. Backend-as-a-Service architecture with built-in authentication, database, and integrations. Serverless functions via Deno Deploy for external API integrations."
        },
        {
          title: "Key Modules",
          bullets: [
            "Public Website: Landing page, gallery, cast, purchase options, newsletter signup",
            "Admin Dashboard: Central management hub for all administrative functions",
            "Fan Management: Email list building, segmentation, CSV import/export",
            "Media Management: Asset library with upload, editing, and organization",
            "SEO Management: Page-level metadata with AI-assisted generation",
            "Newsletter System: Email campaign creation and management",
            "Revenue Analytics: BLOXoffice integration for sales and revenue tracking",
            "Marketing Tools: AI-powered content generation for campaigns and press materials",
            "Waterfall & Rights Management: Investor payback tracking, distribution channel management",
            "Merchandise Manager: Product catalog with NFT support via BLOXoffice marketplace"
          ]
        },
        {
          title: "Component Interaction",
          text: "The public website fetches data from Base44 entities (SiteSettings, MediaAsset, SEO) to render dynamic content. Admin pages authenticate users, verify admin role, and interact with entities via the Base44 SDK. Backend functions handle external API integrations (BLOXoffice, AI services) with proper authentication and error handling."
        }
      ]
    },
    features: {
      title: "Features & Workflows",
      icon: Workflow,
      content: [
        {
          title: "User Roles & Permissions",
          bullets: [
            "Admin: Full access to all administrative features, data management, and system configuration",
            "Regular User: Limited to public website viewing (authentication not required for public pages)",
            "Built-in User Entity: Managed automatically by Base44 with email, full_name, and role fields",
            "Admin-Only Routes: All /Admin* pages verify user.role === 'admin' before rendering"
          ]
        },
        {
          title: "Fan Management Workflow",
          bullets: [
            "Add fans manually via form (email required, name/source/patron level optional)",
            "Import fans via CSV with AI-powered data extraction",
            "Duplicate detection on email, name, or address with resolution options (skip/replace/keep both)",
            "Advanced segmentation by source, patron level, tags, engagement metrics",
            "Export filtered fan lists to CSV",
            "Track engagement: donations, trailer views, engagement scores"
          ]
        },
        {
          title: "Media Management Workflow",
          bullets: [
            "Upload images/videos with automatic compression for images >5MB",
            "Edit metadata: title, type, description, display order after upload",
            "Toggle featured status for homepage display",
            "Mark assets as downloadable for press kit inclusion",
            "Organize by type: key art, poster, still, behind scenes, trailer, press kit",
            "Display in public gallery with lightbox viewer"
          ]
        },
        {
          title: "SEO Management Workflow",
          bullets: [
            "Create SEO metadata per page path (title, description, keywords, OG image)",
            "AI-assisted generation of meta tags based on page context",
            "Toggle active/inactive status per page",
            "Dynamic meta tag injection on public pages via SEOHead component",
            "Automatic sitemap generation at /functions/generateSitemap using canonical base URL https://www.seedofdoubtmovie.com"
          ]
        },
        {
          title: "Newsletter Workflow",
          bullets: [
            "Create newsletters with subject, HTML content, target filters",
            "Target by tags, patron levels, or all subscribers",
            "Track status: draft, scheduled, sent",
            "Record sent count and sent date",
            "Integration with Fan entity for recipient management"
          ]
        },
        {
          title: "Revenue Analytics Workflow",
          bullets: [
            "Integration with BLOXoffice API for filmmaker analytics",
            "Display total revenue, net revenue, sales, rentals, average price",
            "Revenue trends over time with charts",
            "Revenue and sales breakdown by format (NFT, DVD, VHS, etc.)",
            "Payout history tracking",
            "Diagnostic tool for troubleshooting BLOXoffice connection"
          ]
        },
        {
          title: "Marketing Tools Workflow",
          bullets: [
            "Marketing Assistant: AI-generated campaign strategies, content calendars, budget plans, outreach templates",
            "Publicist Tool: AI-generated press releases, social media posts, taglines, emails, festival submissions",
            "Custom prompts with film context",
            "Copy to clipboard and download generated content"
          ]
        },
        {
          title: "Waterfall & Rights Management Workflow",
          bullets: [
            "Create waterfall tiers with priority ordering (expense, investor, deferred, backend, profit share)",
            "Track total obligations, amount paid, and remaining balance per tier",
            "Record payments via 'Record Payment' dialog with automatic recoupment status updates",
            "Calculate recoupment progress with visual progress bars and percentage indicators",
            "Automatic tier status changes to 'Recouped' when fully paid",
            "Add distribution channels (FAST, TVOD, SVOD, AVOD, Theatrical, Airline, Cruise, Hotel)",
            "Log channel revenue via 'Log Revenue' dialog to track income per distribution source",
            "Mark channels as BLOXoffice-managed for platform oversight",
            "Set contract dates, revenue share percentages, and territory restrictions",
            "Track channel status (pending, approved, active, inactive, rejected)",
            "Revenue Overview dashboard with real-time BLOXoffice sync and refresh button",
            "Display total revenue, total obligations, amount paid, and available balance",
            "Error handling for BLOXoffice API connection issues with clear user feedback",
            "Send opt-out notices to BLOXoffice when leaving platform",
            "Export waterfall data to Google Sheets for external analysis",
            "Access BLOXoffice portals: artwork creation, physical media production, filmmaker dashboard",
            "Future: Titlepool Rights Management integration for legal documents"
          ]
        },
        {
          title: "Merchandise Management Workflow",
          bullets: [
            "Add physical, digital, or NFT products with title, description, price, and images",
            "Configure NFT-specific fields: contract address, metadata URL for serialized editions",
            "Track stock quantities for physical items",
            "Categorize products: apparel, collectible, poster, limited edition, NFT, other",
            "Toggle active/inactive status per product",
            "Sync products with BLOXoffice marketplace for integrated fulfillment",
            "Set display order for storefront presentation",
            "Define custom product attributes (Size, Color, State, etc.) with dropdown, text, or number inputs",
            "Configure unlimited custom options per product (e.g., T-shirt sizes: S, M, L, XL)",
            "Mark attributes as required or optional",
            "Attributes sync to BLOXoffice in custom_attributes object"
          ]
        },
        {
          title: "External Website Merchandise Display & Purchase Workflow",
          bullets: [
            "Filmmaker website fetches merchandise via getBloxofficeMerchandise backend function",
            "Function authenticates with BLOXoffice using BLOXOFFICE_API_KEY",
            "BLOXoffice returns active PhysicalProduct items for the authenticated filmmaker",
            "Merchandise displayed on filmmaker's home page with title, image, description, price, format",
            "User clicks 'Buy Now' button to initiate purchase",
            "initiateBloxofficeMerchandisePurchase backend function creates Stripe checkout session via BLOXoffice",
            "User redirected to Stripe Checkout (hosted by BLOXoffice's Stripe account)",
            "On successful payment, BLOXoffice webhook creates PhysicalProductPurchase record",
            "BLOXoffice updates stock quantities and sends confirmation emails to buyer and filmmaker",
            "Revenue split: 90% to filmmaker, 10% to BLOXoffice for external website sales",
            "Filmmaker tracks orders via BLOXoffice dashboard (PhysicalProductPurchase entity)",
            "All payments, fulfillment, and customer data managed by BLOXoffice platform"
          ]
        }
      ]
    },
    status: {
      title: "Feature Status",
      icon: CheckCircle2,
      content: [
        {
          title: "✅ Fully Implemented Features",
          bullets: [
            "Public website with hero section, synopsis, gallery, cast, purchase options, newsletter signup",
            "Admin authentication and role-based access control",
            "Fan Manager: Manual add, CSV import with duplicate detection, advanced segmentation, export",
            "Media Manager: Upload with compression, edit metadata, featured toggle, downloadable press kit",
            "SEO Manager: Page-level metadata, AI generation, active/inactive toggle",
            "Newsletter creation and targeting (sending mechanism uses Core.SendEmail)",
            "Revenue Analytics: BLOXoffice integration with diagnostic tool",
            "Marketing Assistant: Campaign, calendar, budget, outreach generation",
            "Publicist: Press release, social media, taglines, email, festival submission generation",
            "Merchandise Manager: Product CRUD with image upload, pricing, stock tracking, NFT configuration, custom product attributes, Stripe Tax Code integration, duplicate prevention sync logic",
            "Homepage Merchandise Carousel: Dynamic display of merchandise items on the public homepage",
            "Stripe Checkout Integration: Seamless payment processing for DVD and Blu-Ray merchandise directly on filmmaker's site",
            "BLOXoffice Ticket Integration: ForeverVision NFT and Collector's Edition purchases via BLOXoffice API with 90/10 revenue split",
            "Product Attributes: Flexible dropdown/text/number fields for product variants (size, color, state, etc.)",
            "Waterfall Management: Tiered investor obligations with payment tracking, automatic recoupment status, and revenue overview dashboard",
            "Distribution Channels: Multi-platform rights management with revenue logging per channel (FAST, TVOD, SVOD, AVOD, Theatrical, etc.)",
            "BLOXoffice Revenue Sync: Real-time revenue data with manual refresh button and error handling",
            "BLOXoffice Integration: Full API integration for revenue sync, merchandise display/purchase, movie tickets, analytics",
            "External Website Integration: Backend functions for displaying/purchasing merchandise and tickets from filmmaker websites",
            "Admin Dashboard with statistics and quick actions",
            "Settings page for site configuration",
            "Roadmap page for feature planning"
          ]
        },
        {
          title: "⚠️ Partially Implemented Features",
          bullets: [
            "Newsletter Sending: Email creation works, but bulk sending requires Core.SendEmail per recipient (not batch)",
            "Revenue Analytics: Requires correct BLOXoffice API endpoint and authentication method (currently being diagnosed)",
            "Social Media Links: Placeholder links in footer (not connected to actual accounts)",
            "Press Kit Download: Individual images downloadable, but no batch ZIP download"
          ]
        },
        {
          title: "✅ RESOLVED: Ticketing Purchase Flow (BLOXoffice Integration Complete)",
          text: "UPDATED 2026-02-23: Ticketing system fully integrated with BLOXoffice. Stripe webhook confirmed operational. registerExternalTicketPurchase endpoint deployed by BLOXoffice team.",
          bullets: [
            "PROBLEM (RESOLVED): Original BuyTicket page used direct Stripe payment links, bypassing BLOXoffice tracking entirely",
            "ROOT CAUSE: initiateBloxofficeTicketCheckout function existed but wasn't integrated into the purchase flow",
            "SOLUTION: BuyTicket page now uses initiateBloxofficeTicketCheckout backend function as primary purchase method",
            "DUAL PURCHASE MODES: Users can toggle between BLOXoffice checkout (recommended) and direct Stripe links (fallback with webhook sync)",
            "STRIPE WEBHOOK: syncStripeWebhook function handles checkout.session.completed events, calls BLOXoffice registerExternalTicketPurchase endpoint",
            "BLOXOFFICE API CONFIRMED: registerExternalTicketPurchase endpoint is LIVE (deployed by BLOXoffice dev team 2026-02-23)",
            "API KEY PERMISSION: FilmmakerAPIKey must have 'register_external_purchase' permission enabled in BLOXoffice portal",
            "BLOXOFFICE ENTITY UPDATES: SoftTicketPurchase now includes external_payment_reference_id, purchase_metadata (object), purchase_source='external_direct'",
            "WEBHOOK PAYLOAD: Sends movie_id, ticket_type, buyer_email, buyer_name, payment_reference_id, purchase_date, purchase_price, purchase_metadata, stripe_account_type='filmmaker_direct'",
            "RESPONSE: BLOXoffice returns ticket_id, access_code (BLOX-MOVIEID-FV-XXXXXX format), movie_title, ticket_type, buyer_email, purchase_price",
            "ENVIRONMENT: STRIPE_WEBHOOK_SECRET configured ✅, webhook endpoint registered in Stripe dashboard ✅",
            "STATUS: Ready for end-to-end testing"
          ]
        },
        {
          title: "❌ Not Yet Implemented Features",
          bullets: [
            "Titlepool Rights Management integration (planned for rights documents)",
            "Google Sheets export for waterfall data (OAuth authorization needed)",
            "Rights document expiration alerts and management",
            "Automated waterfall payments from BLOXoffice revenue",
            "Revenue attribution to specific waterfall tiers",
            "Physical media production workflow (currently external BLOXoffice portal)",
            "Artwork creation portal (currently external BLOXoffice portal)",
            "Automated email sequences or drip campaigns",
            "Fan engagement scoring automation (currently manual field)",
            "A/B testing for newsletters or campaigns",
            "Advanced analytics beyond BLOXoffice (e.g., website traffic, engagement metrics)",
            "Social media scheduling or posting",
            "Film festival submission tracking",
            "Crowdfunding integration beyond manual donor tracking",
            "Mobile app or PWA",
            "Multi-language support",
            "User-uploaded content or community features"
          ]
        },
        {
          title: "Known Constraints & Assumptions",
          bullets: [
            "TICKETING DUAL MODE: Direct Stripe purchases are synced via syncStripeWebhook → registerExternalTicketPurchase (confirmed operational)",
            "API KEY PERMISSIONS: FilmmakerAPIKey must have 'register_external_purchase' permission for webhook sync to work",
            "STRIPE METADATA REQUIREMENT: Direct Stripe payment links should include ticket_type and product_name in session metadata for accurate BLOXoffice registration",
            "Dual Purchase Modes: BuyTicket page supports both BLOXoffice integrated checkout (recommended) and direct Stripe links (fallback with webhook sync)",
            "Email Collection Required: BLOXoffice checkout requires email upfront for ticket delivery and access management",
            "Preview Domain Access: initiateBloxofficeTicketCheckout allows preview--seed-of-doubt.base44.app for testing",
            "BLOXoffice API: Base URL https://bloxoffice.net/functions/ confirmed for all endpoints",
            "Waterfall Payments: Manual tracking only - automated payments from BLOXoffice revenue not yet implemented",
            "Google Sheets Export: Requires OAuth connector authorization (currently returns formatted data only)",
            "Rights Documents: Entity exists but UI/upload workflow not implemented (future Titlepool integration)",
            "Fan Entity: Built-in User entity is separate from Fan entity (fans don't need accounts)",
            "Image Compression: Automatic for images >5MB, but no manual quality control",
            "Newsletter Targeting: Filters work, but actual sending is manual or requires custom backend function",
            "SEO: Meta tags update on page load, but no server-side rendering for bots",
            "Media Assets: No CDN or optimization beyond upload-time compression"
          ]
        },
        {
          title: "Testing Checklist: Ticketing Purchase Flow",
          text: "CRITICAL: These tests must be completed to verify the ticketing system works correctly.",
          bullets: [
            "1. Test BLOXoffice Checkout Flow: Enter email, click Purchase, verify redirect to BLOXoffice Stripe checkout",
            "2. Test Ticket Code Generation: Complete purchase, verify ticket code arrives via email from BLOXoffice",
            "3. Test Film Access: Use ticket code on WatchFilm page, verify video player loads and allows viewing",
            "4. Test Direct Stripe Fallback: Toggle to direct Stripe link, complete purchase, verify webhook registers with BLOXoffice",
            "5. Test Webhook Handler: Configure Stripe webhook, trigger test payment, check function logs for BLOXoffice registration",
            "6. Test Preview Environment: Verify purchases work from preview--seed-of-doubt.base44.app domain",
            "7. Test Error Handling: Try invalid emails, network failures, BLOXoffice API errors - verify graceful fallback messages",
            "8. Test Email Validation: Verify proper email format required before purchase attempt",
            "9. Verify BLOXoffice Dashboard: Check that purchases appear in BLOXoffice filmmaker dashboard for revenue tracking",
            "10. End-to-End User Journey: Complete full flow from homepage → buy ticket → receive code → watch film"
          ]
        }
      ]
    },
    technical: {
      title: "Technical Implementation",
      icon: Code,
      content: [
        {
          title: "Technology Stack",
          bullets: [
            "Frontend: React 18.2, Tailwind CSS, TypeScript",
            "UI Components: shadcn/ui (Radix UI primitives)",
            "Icons: Lucide React",
            "Animations: Framer Motion",
            "Charts: Recharts",
            "Forms: React Hook Form",
            "Backend: Base44 BaaS (authentication, database, entities)",
            "Functions: Deno Deploy serverless functions",
            "Image Processing: browser-image-compression",
            "State Management: React useState/useEffect, TanStack Query"
          ]
        },
        {
          title: "Data Models (Entities)",
          bullets: [
            "Fan: email*, name, source, patron_level, tags[], notes, is_subscribed, has_donated, donation_amount, has_watched_trailer, engagement_score",
            "MediaAsset: title*, type*, file_url, thumbnail_url, description, is_featured, is_downloadable, display_order",
            "SEO: page_path*, meta_title*, meta_description*, meta_keywords, og_image, is_active",
            "SiteSettings: setting_key*, value*, description",
            "Newsletter: subject*, content*, status, target_tags[], target_patron_levels[], sent_count, sent_date",
            "Merchandise: title*, product_type*, price*, image_url, stock_quantity, is_active, stripe_product_id, stripe_price_id, bloxoffice_product_id, nft_contract_address, nft_metadata_url, category, display_order, custom_attributes{}, tax_code",
            "ProductAttribute: attribute_name*, attribute_type, options[], is_required, display_order, is_active",
            "WaterfallTier: tier_name*, tier_order*, tier_type*, total_amount, amount_paid, percentage_share, recipient_name, recipient_email, is_recouped, notes",
            "DistributionChannel: channel_name*, channel_type*, platform, status, managed_by_bloxoffice, contract_start_date, contract_end_date, revenue_share_percentage, territory, total_revenue",
            "RightsDocument: document_name*, document_type*, file_url, expiration_date, related_channel_id, status, reminder_sent",
            "User (built-in): id, email, full_name, role (admin/user), created_date"
          ]
        },
        {
          title: "Authentication & Authorization",
          bullets: [
            "Base44 Authentication: base44.auth.me() returns current user or null",
            "Admin Check: if (!user || user.role !== 'admin') redirect to login",
            "Login Redirect: base44.auth.redirectToLogin(returnUrl)",
            "Logout: base44.auth.logout()",
            "Public Pages: No authentication required (Home, public routes)",
            "Protected Routes: All /Admin* pages check admin role on mount"
          ]
        },
        {
          title: "API Integration Patterns",
          bullets: [
            "Base44 SDK: import { base44 } from '@/api/base44Client'",
            "Entity Operations: base44.entities.EntityName.list/create/update/delete",
            "Functions: base44.functions.invoke('functionName', params)",
            "Integrations: base44.integrations.Core.InvokeLLM/SendEmail/UploadFile/GenerateImage",
            "Backend Functions: createClientFromRequest(req) for authenticated context",
            "Service Role: base44.asServiceRole for admin-level operations in functions"
          ]
        },
        {
          title: "Backend Functions",
          bullets: [
            "getRevenueAnalytics: Fetches analytics from BLOXoffice API with error handling (returns totalRevenue, sales data, payouts)",
            "testBloxofficeConnection: Diagnostics for BLOXoffice API connectivity",
            "generateSitemap: Creates XML sitemap from SEO entities",
            "syncProductsToStripe: Syncs merchandise to Stripe with duplicate prevention and tax code support",
            "syncProductsToBLOXoffice: Syncs physical products to BLOXoffice marketplace",
            "initiateStripeCheckout: Creates Stripe checkout session for filmmaker's own merchandise (DVD, Blu-Ray)",
            "getBloxofficeTicketData: Fetches movie and ticket data from BLOXoffice (https://bloxoffice.net/functions/getMovieDataAPI)",
            "initiateBloxofficeTicketCheckout: Initiates BLOXoffice ticket purchase (ForeverVision, Collector's Edition) - NOW INTEGRATED IN BuyTicket PAGE",
            "syncStripeWebhook: NEW - Handles Stripe webhook events for direct payment link purchases, registers tickets with BLOXoffice retroactively (requires STRIPE_WEBHOOK_SECRET)",
            "validateTicket: Backend proxy for BLOXoffice ticket validation, grants film access based on ticket code verification",
            "sendBloxofficeOptOut: Sends opt-out notice to BLOXoffice platform",
            "exportWaterfallToSheets: Formats waterfall data for Google Sheets export"
          ]
        },
        {
          title: "Security Considerations",
          bullets: [
            "Role-Based Access: Admin routes protected by role check",
            "Environment Variables: API keys stored in BLOXOFFICE_API_KEY secret",
            "Authentication: Base44 handles session management and token refresh",
            "CORS: Handled by Base44 platform",
            "Input Validation: Forms use required fields and type validation",
            "File Uploads: Compressed before upload, no server-side validation beyond Base44",
            "BLOXoffice API Authentication: Uses FilmmakerAPIKey for secure server-to-server communication"
          ]
        },
        {
          title: "BLOXoffice Integration API",
          bullets: [
            "Authentication: BLOXOFFICE_API_KEY environment variable (FilmmakerAPIKey on BLOXoffice)",
            "Base URL: https://bloxoffice.net/functions/",
            "listPhysicalProducts: Returns active merchandise for filmmaker (90/10 revenue split on external sales)",
            "createMerchandiseCheckout: Creates Stripe checkout session for physical products",
            "listSoftTickets: Returns movie ticket classes (ForeverVision, One-Time, Rental)",
            "initiateSoftTicketPurchase: Creates Stripe checkout session for movie tickets",
            "initiateFilmmakerCheckout: Creates BLOXoffice-managed Stripe checkout for ticket purchases from filmmaker websites",
            "registerExternalTicketPurchase: NEW (2026-02-23) - Registers direct Stripe purchases with BLOXoffice for tracking and ticket code generation",
            "  → Required fields: movie_id, ticket_type, buyer_email, payment_reference_id, purchase_date, purchase_price, stripe_account_type='filmmaker_direct'",
            "  → Optional fields: buyer_name, purchase_metadata (object for analytics)",
            "  → Returns: ticket_id, access_code (BLOX-MOVIEID-FV-XXXXXX), movie_title, ticket_type, buyer_email, purchase_price",
            "  → Requires 'register_external_purchase' permission on FilmmakerAPIKey",
            "  → SoftTicketPurchase entity stores: external_payment_reference_id, purchase_metadata, purchase_source='external_direct'",
            "verifyTicketAccess: Validates QR codes/ticket codes and grants viewing access",
            "getFilmmakerAnalyticsExternal: Returns sales analytics for filmmaker dashboards",
            "Request Format: POST with JSON body, Authorization: Bearer <API_KEY> header",
            "Response Format: JSON with {success, data/error} structure",
            "Revenue Attribution: External website sales attributed to filmmaker at 90% share",
            "Order Tracking: PhysicalProductPurchase and SoftTicketPurchase entities on BLOXoffice",
            "Email Notifications: Automatic buyer and filmmaker notifications on purchase",
            "Stripe Integration: Dual-mode - BLOXoffice tickets processed through BLOXoffice's Stripe (90/10 split), filmmaker's merchandise (DVD/Blu-Ray) processed through filmmaker's own Stripe account"
          ]
        }
      ]
    },
    operations: {
      title: "Operations & Maintenance",
      icon: Settings,
      content: [
        {
          title: "Environment Setup",
          bullets: [
            "Platform: Base44 (base44.com)",
            "Deployment: Automatic on code push via Base44 platform",
            "Node Version: N/A (Base44 managed runtime)",
            "Build: Vite bundler via @base44/vite-plugin"
          ]
        },
        {
          title: "Configuration & Environment Variables",
          bullets: [
            "BLOXOFFICE_API_KEY: Required for BLOXoffice ticket sales and revenue analytics (LIVE mode)",
            "BLOXOFFICE_TEST_API_KEY: Required for BLOXoffice test environment (TEST mode)",
            "BLOXOFFICE_MOVIE_ID: Movie identifier for BLOXoffice (REQUIRED - set in environment secrets, no default/fallback)",
            "BLOXOFFICE_BASE_URL: Base URL for BLOXoffice API (https://bloxoffice.net/functions/)",
            "STRIPE_SECRET_KEY: Required for direct merchandise sales (DVD, Blu-Ray) via Stripe Checkout",
            "STRIPE_WEBHOOK_SECRET: CRITICAL - Required for syncStripeWebhook to verify authentic Stripe events and register direct purchases with BLOXoffice",
            "BASE44_APP_ID: Auto-populated by platform",
            "Configuration via SiteSettings entity for dynamic values",
            "Environment Mode Toggle: Stored in SiteSettings (bloxoffice_environment: 'test' or 'live')",
            "IMPORTANT: Filmmakers must submit their BLOXoffice-generated API keys to the app admin for secure backend configuration",
            "WEBHOOK SETUP: Filmmaker must add webhook endpoint URL (e.g., https://seedofdoubtmovie.com/functions/syncStripeWebhook) to Stripe dashboard, listening for checkout.session.completed events"
          ]
        },
        {
          title: "Deployment Process",
          bullets: [
            "Code changes pushed to Base44 platform",
            "Automatic build and deployment",
            "Entity schemas can be updated via write_file tool",
            "Backend functions auto-deploy on file change",
            "No downtime for deployments"
          ]
        },
        {
          title: "Maintenance Tasks",
          bullets: [
            "Monitor BLOXoffice API status and update endpoint if needed",
            "Review fan engagement scores and adjust segmentation",
            "Clean up old or unused media assets",
            "Update SEO metadata for new pages",
            "Archive sent newsletters",
            "Test email deliverability periodically"
          ]
        },
        {
          title: "Extension Points",
          bullets: [
            "Add new entities via entities/*.json files",
            "Create new admin pages in pages/Admin*.js",
            "Add backend functions in functions/*.js",
            "Extend Fan entity with custom fields",
            "Add new AI prompts to Marketing Assistant/Publicist",
            "Create custom components in components/ directory",
            "Define new product attributes for merchandise variants",
            "Add distribution channels for new platforms (airline, cruise, hotel, etc.)",
            "Create waterfall tiers for different investor structures"
          ]
        },
        {
          title: "Known Limitations",
          bullets: [
            "Canonical URL format: https://www.seedofdoubtmovie.com/PageName — enforced in sitemap, SEOHead, and all internal links",
            "No server-side rendering for SEO (meta tags update client-side, canonical tags injected dynamically)",
            "CSV import processes serially (can be slow for large files)",
            "Image compression happens on upload only (no batch optimization)",
            "Newsletter sending requires loop per recipient (no batch API)",
            "BLOXoffice API endpoint may change (requires manual update)",
            "No automated backups of entity data (Base44 platform handles)",
            "File storage limited by Base44 plan"
          ]
        },
        {
          title: "Troubleshooting",
          bullets: [
            "Revenue Analytics Not Loading: Use /AdminBloxofficeTest to diagnose",
            "CSV Import Fails: Check file format (email column required)",
            "Images Not Compressing: Verify browser-image-compression package installed",
            "Admin Access Denied: Verify user.role === 'admin' in User entity",
            "Function Errors: Check browser console and Base44 function logs"
          ]
        },
        {
          title: "Filmmaker FAQ: BLOXoffice + Stripe Connect",
          text: "Note: This version of the site does not use Stripe Connect, but when deployed as a template for other filmmakers using BLOXoffice, they will need to set up Stripe Connect for direct revenue payouts.",
          bullets: [
            "Q: What is Stripe Connect and why do I need it? A: Stripe Connect lets BLOXoffice pay your 80% revenue share directly to your bank via Stripe, without manual invoices or PayPal.",
            "Q: Do I need a Stripe account first? A: Yes. You either connect your existing Stripe account or Stripe creates one for you during onboarding.",
            "Q: Will I have my own login and control? A: Yes. You keep control of your Stripe account, see payouts, update bank details, and download reports in your own Stripe dashboard (Standard/Express account).",
            "Q: How do payouts work? A: When someone buys a ticket to your film, BLOXoffice routes 80% of net revenue to your Stripe account on a schedule defined in Stripe (daily/weekly/monthly).",
            "Q: What about fees? A: Card processing fees plus small Connect fees are taken out before your 80% is calculated or paid; BLOXoffice covers its own platform costs from its 10% share.",
            "Q: What do I have to provide during onboarding? A: You'll need legal name, business type, tax information, and bank account or debit card for payouts to satisfy KYC/AML checks."
          ]
        },
        {
          title: "Step-by-Step Guide: Filmmaker Onboarding",
          bullets: [
            "1. Receive invite link from BLOXoffice - BLOXoffice sends you a secure 'Connect with Stripe' or 'Complete payout setup' link.",
            "2. Open the Stripe onboarding page - Click the link; you'll land on Stripe's hosted onboarding, branded as BLOXoffice payouts.",
            "3. Choose account type - Either sign into an existing Stripe account or create a new one. Confirm your country and business type (individual/sole proprietor, LLC, etc.).",
            "4. Enter personal and business details - Legal name, address, date of birth. Business name and website (can be your film site or social profile if indie).",
            "5. Provide payout details - Add a bank account or debit card for payouts. Confirm payout schedule (as allowed by BLOXoffice settings).",
            "6. Finish and return to BLOXoffice - Once Stripe says 'Done' or 'Return to BLOXoffice,' you'll be redirected and your account is linked.",
            "7. Verify everything is active - In BLOXoffice, your payout status should show as 'Active' or similar. In Stripe, you should see the BLOXoffice platform under 'Settings → Authorized applications' (wording may vary)."
          ]
        },
        {
          title: "Roku Channel SEO Optimization Guide",
          text: "Complete guide for optimizing your film's Roku channel listing via TVstartup integration.",
          bullets: [
            "SEO Title (Max 100 chars): 'Seed of Doubt | Award-Winning Psychological Thriller' - Includes film title, social proof, and genre for search visibility.",
            "SEO Description (Max 350 chars): 'Dive into the gripping psychological thriller, Seed of Doubt. Experience a chilling mystery with a shocking twist from director Jon L. Julsrud. Stream the critically acclaimed film today on Roku.' - Action verb start, genre mentions, director name-drop, social proof, clear CTA.",
            "Tags/Keywords: Seed of Doubt, psychological thriller, indie film, mystery, drama, award-winning, Jon L. Julsrud, full movie, watch online, horror, suspense, thriller movies, independent cinema - Mix of film-specific, genre, modifiers, and user intent terms.",
            "Best Practices: Lead with brand (film title first), keep under 60 chars for search display, hook in first 100 chars of description, include main keyword in first sentence, use 10-15 optimized tags mixing broad + specific terms.",
            "Required Assets: Channel Poster (540x405px), HD Poster (290x218px), Background Image (1920x1080px), Thumbnail (400x225px 16:9 ratio).",
            "Cross-Platform Strategy: Website embeds Clappr player for direct viewing, Roku channel for TV/living room discovery, BLOXoffice for ticketing and physical media, all interconnected via CTAs and links.",
            "Analytics Tracking: Monitor total views, watch time/completion rate, drop-off points, geographic distribution, device types via TVstartup dashboard; track embedded player engagement and conversion to purchase on website.",
            "Discoverability Tactics: Submit to Roku editorial team for featuring, run Roku ads targeting thriller fans, optimize for voice search, create trailers/clips for channel, add behind-the-scenes bonus content, use QR codes on physical media linking to Roku channel."
          ]
        },
        {
          title: "Video Player Integration: WatchFilm Page",
          text: "Dedicated cinematic movie player page with ticket-gating roadmap.",
          bullets: [
            "Player Technology: Uses Clappr.js player with .m3u8 stream from TVstartup/Roku infrastructure.",
            "Features: Auto-hiding controls (Netflix-style), fullscreen support, picture-in-picture mode, loading states with film reel spinner, error handling with retry, responsive design (desktop/tablet/mobile).",
            "User Experience: Immersive dark theme with cinematic grain effect, gradient overlays, film info panel with synopsis/director/runtime, back button to navigate home, minimal distractions focused on video.",
            "Current Implementation (Phase 1): Player accessible at /WatchFilm route, no authentication or ticketing restrictions, purely focused on polished viewing experience.",
            "Phase 2 Roadmap (Ticketgating): Add ticket code input form/modal, create backend function to verify tickets with BLOXoffice API, grant access upon valid ticket, store session token or enable player for authenticated user, display clear messages for invalid/expired tickets.",
            "BLOXoffice Ticket Integration: QR code tickets generated by BLOXoffice, verification endpoint validates ticket ownership, supports ForeverVision NFT tickets (lifetime access) and One-Time Watch tickets, tracks viewing analytics per ticket.",
            "Technical Notes: Loads Clappr library dynamically, handles player events (ready, error), supports fullscreen API, manages control visibility with mouse movement detection, graceful error states with retry functionality."
          ]
        }
      ]
    }
  };

  const quickLinks = [
    { title: "Base44 Documentation", url: "https://docs.base44.com", icon: ExternalLink },
    { title: "BLOXoffice Integration Specs", url: "/AdminBloxofficeIntegration", icon: ExternalLink },
    { title: "React Documentation", url: "https://react.dev", icon: ExternalLink },
    { title: "Tailwind CSS", url: "https://tailwindcss.com", icon: ExternalLink },
    { title: "shadcn/ui", url: "https://ui.shadcn.com", icon: ExternalLink }
  ];

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-red-500" />
                  System Documentation
                </h1>
                <p className="text-zinc-500 text-sm mt-1">Complete technical reference and implementation guide</p>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Search documentation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64 bg-zinc-900 border-zinc-800 text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Tabs defaultValue="architecture" className="space-y-8">
          <TabsList className="bg-zinc-900 border border-zinc-800 p-1">
            {Object.entries(sections).map(([key, section]) => {
              const Icon = section.icon;
              return (
                <TabsTrigger 
                  key={key} 
                  value={key}
                  className="data-[state=active]:bg-red-600"
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {section.title}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {Object.entries(sections).map(([key, section]) => (
            <TabsContent key={key} value={key} className="space-y-6">
              {section.content.map((item, index) => (
                <Card key={index} className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-white text-lg font-light">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {item.text && (
                      <p className="text-zinc-300 leading-relaxed">{item.text}</p>
                    )}
                    {item.bullets && (
                      <ul className="space-y-2">
                        {item.bullets.map((bullet, i) => (
                          <li key={i} className="text-zinc-300 flex items-start gap-3">
                            <span className="text-red-500 mt-1.5">•</span>
                            <span className="flex-1">{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          ))}
        </Tabs>

        {/* Quick Links */}
        <Card className="bg-zinc-900 border-zinc-800 mt-8">
          <CardHeader>
            <CardTitle className="text-white text-lg font-light flex items-center gap-2">
              <Zap className="w-5 h-5 text-red-500" />
              Quick Reference Links
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-5 gap-4">
              {quickLinks.map((link, index) => (
                link.url.startsWith('http') ? (
                  <a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors text-zinc-300 hover:text-white"
                  >
                    <link.icon className="w-4 h-4" />
                    <span className="text-sm">{link.title}</span>
                  </a>
                ) : (
                  <Link
                    key={index}
                    to={link.url}
                    className="flex items-center gap-2 p-3 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors text-zinc-300 hover:text-white"
                  >
                    <link.icon className="w-4 h-4" />
                    <span className="text-sm">{link.title}</span>
                  </Link>
                )
              ))}
            </div>
          </CardContent>
        </Card>

        {/* All Features Summary */}
        <Card className="bg-zinc-900/50 border-zinc-800 mt-8">
          <CardHeader>
            <CardTitle className="text-white text-lg font-light">Complete Feature List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6 text-sm">
              <div>
                <h4 className="text-red-400 font-medium mb-2">Content Management</h4>
                <ul className="text-zinc-400 space-y-1">
                  <li>• Media Manager</li>
                  <li>• Fan Manager (Inner Circle)</li>
                  <li>• Newsletter System</li>
                  <li>• SEO Manager</li>
                  <li>• Site Settings</li>
                </ul>
              </div>
              <div>
                <h4 className="text-red-400 font-medium mb-2">Business Operations</h4>
                <ul className="text-zinc-400 space-y-1">
                  <li>• Revenue Analytics</li>
                  <li>• Waterfall & Rights Management</li>
                  <li>• Merchandise Manager</li>
                  <li>• Product Attributes System</li>
                  <li>• BLOXoffice Integration</li>
                </ul>
              </div>
              <div>
                <h4 className="text-red-400 font-medium mb-2">Marketing & AI Tools</h4>
                <ul className="text-zinc-400 space-y-1">
                  <li>• AI Marketing Assistant</li>
                  <li>• AI Publicist Toolkit</li>
                  <li>• Campaign Planning</li>
                  <li>• Content Generation</li>
                  <li>• Press Release Creation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Version Info */}
        <div className="mt-8 text-center text-zinc-600 text-sm">
          <p>Documentation Last Updated: March 6, 2026</p>
          <p className="mt-1">Platform: Base44 | Application: Seed of Doubt Filmmaker Website</p>
          <p className="mt-1 text-zinc-700">Universal BLOXoffice Co-op Filmmaker Platform</p>
        </div>
      </div>
    </div>
  );
}