import React from 'react';
import DocSection from './DocSection';

export default function DocArchitecture() {
  return (
    <div className="space-y-6">
      <DocSection
        title="Application Purpose"
        text="This platform is the BLOXoffice Co-op Filmmaker Website Template — currently deployed for 'Seed of Doubt' by Jon L. Julsrud. It provides a complete solution for film marketing, fan engagement, merchandise sales, ticketing, and distribution management. Designed as a universal template for BLOXoffice filmmakers."
      />

      <DocSection
        title="Core Architecture"
        text="Built on the Base44 platform using React 18.2, Tailwind CSS, and TypeScript. Backend-as-a-Service architecture with built-in authentication, database (entities), and integrations. Serverless backend functions via Deno Deploy handle external API integrations (BLOXoffice, Stripe, AI services)."
        subsections={[
          {
            title: "Platform Stack",
            bullets: [
              "Frontend: React 18.2, Tailwind CSS, shadcn/ui (Radix UI), Lucide React icons",
              "Animations: Framer Motion",
              "Charts: Recharts",
              "Forms: React Hook Form",
              "State: React hooks + TanStack React Query for server state",
              "Backend: Base44 BaaS — authentication, entity CRUD, file uploads, email",
              "Functions: Deno Deploy serverless (npm: imports, Web APIs)",
              "Payments: Stripe (filmmaker merchandise) + BLOXoffice Stripe (tickets, 90/10 split)",
              "Image Processing: browser-image-compression (client-side, >5MB auto-compress)"
            ]
          }
        ]}
      />

      <DocSection
        title="Core Modules"
        bullets={[
          "Public Website — Landing page with hero trailer, synopsis, gallery, cast, purchase options, merchandise carousel, newsletter signup",
          "Admin Dashboard — Central management hub with statistics, quick actions, and customizable module grid (DashboardConfig entity)",
          "Fan Management — Email list building, CSV import with AI extraction, duplicate detection, segmentation by source/patron/tags/engagement, export",
          "Media Management — Asset library with upload, compression, metadata editing, featured/downloadable toggles, organized by type",
          "SEO Management — Page-level metadata with AI-assisted generation, active/inactive toggle, dynamic injection via SEOHead component",
          "Newsletter System — HTML email campaigns with subject, content, targeting by tags/patron level, status tracking (draft/scheduled/sent)",
          "Revenue Analytics — BLOXoffice API integration for sales/revenue metrics with diagnostic tool and fallback states",
          "Marketing Tools — AI Marketing Assistant (campaigns, calendars, budgets) + AI Publicist (press releases, social posts, taglines, festival submissions)",
          "Waterfall & Rights — Tiered investor payback tracking, distribution channel management, revenue logging, opt-out workflow, Google Sheets export",
          "Merchandise Manager — Product catalog (physical/digital/NFT) with Stripe sync, BLOXoffice sync, custom product attributes, pre-order support",
          "Ticketing — BLOXoffice-integrated ticket checkout (ForeverVision NFT, Collector's Edition), Stripe webhook sync, ticket validation for film access",
          "Bug Tracking — User-submitted bug reports saved to BugReport entity, email notification to admin, status management in admin panel",
          "Marketing Plan — Interactive marketing & distribution budget planner with union considerations and action plan checklists"
        ]}
      />

      <DocSection
        title="Component Interaction Pattern"
        text="Public pages fetch data from Base44 entities (SiteSettings, MediaAsset, SEO, Merchandise) to render dynamic content. No authentication required for public pages. Admin pages authenticate via base44.auth.me(), verify admin role, and interact with entities through the Base44 SDK. Backend functions act as secure proxies for external APIs — they hold API keys in environment secrets and validate authentication before forwarding requests. The Layout component wraps all pages with a conditional bug report button (visible on public pages when maintenance plan is active via external ILS API check)."
        subsections={[
          {
            title: "Data Flow: Public Purchase",
            text: "User clicks Buy → Frontend calls base44.functions.invoke('initiateBloxofficeTicketCheckout', {email, ticketType}) → Backend function validates, fetches BLOXoffice API key from env, POSTs to BLOXoffice → BLOXoffice creates Stripe session → Returns checkout_url → Frontend redirects user"
          },
          {
            title: "Data Flow: Admin Analytics",
            text: "Admin opens Revenue Analytics → Frontend calls base44.functions.invoke('getRevenueAnalytics') → Backend verifies admin role, fetches env-appropriate API key (test/live via SiteSettings), POSTs to BLOXoffice getFilmmakerAnalytics → Parses response body as JSON (tolerates text/plain Content-Type) → Returns parsed data → Frontend transforms object-format data to chart-friendly arrays → Renders KPIs, time-series, pie/bar charts"
          }
        ]}
      />
    </div>
  );
}