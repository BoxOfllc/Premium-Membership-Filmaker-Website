// WHAT: Changelog tab for the Admin Documentation hub
// WHY: Base44 does not support arbitrary root-level files, so the changelog
//      lives here as a React component instead of a CHANGELOG.md file.
//      This is better for filmmaker deployments — no repo access needed,
//      the changelog is readable right inside the admin dashboard.

import React, { useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, GitCommit, Plus, RefreshCw, Wrench, Trash2, Shield, Ban } from 'lucide-react';

// WHAT: All changelog entries — add new ones at the TOP of this array
// WHY: Newest-first is the convention and is more useful for developers
//      checking "what changed recently"
const CHANGELOG = [
  {
    version: '1.1.0',
    date: '2026-03-15',
    sections: [
      {
        type: 'added',
        items: [
          {
            title: 'Onboarding Guide tab — Admin Documentation',
            detail: 'Interactive 3-phase deployment checklist for new filmmaker sites.',
            files: ['components/docs/DocOnboarding.jsx', 'pages/AdminDocumentation.jsx'],
          },
          {
            title: 'Changelog tab — Admin Documentation',
            detail: 'This file. Tracks all template changes with affected file paths for easy patching of downstream deployments.',
            files: ['components/docs/DocChangelog.jsx', 'pages/AdminDocumentation.jsx'],
          },
        ],
      },
      {
        type: 'changed',
        items: [
          {
            title: 'Admin Documentation tab order',
            detail: 'Onboarding Guide is now tab 1 so new developers see it first.',
            files: ['pages/AdminDocumentation.jsx'],
          },
        ],
      },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-03-01',
    label: 'Initial Template Release — SEEDofDOUBTmovie.com',
    sections: [
      {
        type: 'added',
        items: [
          {
            title: 'Core public pages',
            detail: 'Home, BuyTicket, Merchandise, Screenings, PressKit, VideoPlayer, WatchFilm, WatchMovie.',
            files: ['pages/Home.jsx', 'pages/BuyTicket.jsx', 'pages/Merchandise.jsx', 'pages/Screenings.jsx', 'pages/PressKit.jsx', 'pages/VideoPlayer.jsx', 'pages/WatchFilm.jsx', 'pages/WatchMovie.jsx'],
          },
          {
            title: 'Admin dashboard suite (20 pages)',
            detail: 'AdminDashboard, AdminSettings, AdminFans, AdminMedia, AdminNewsletters, AdminSEO, AdminMerchandise, AdminWaterfall, AdminRevenueAnalytics, AdminPublicist, AdminMarketingAssistant, AdminScreenings, AdminDripCampaigns, AdminTrailers, AdminBloxofficeIntegration, AdminBloxofficeTest, AdminBloxofficeReport, AdminRoadmap, AdminDashboardSettings, AdminDocumentation.',
            files: ['pages/Admin*.jsx (all admin pages)'],
          },
          {
            title: 'SiteSettings entity',
            detail: 'Central key/value store for all filmmaker-specific configuration. Replaces all hardcoded film content. Public read for is_public:true records; admin-only write.',
            files: ['entities/SiteSettings.json'],
          },
          {
            title: 'Dynamic Layout — bug report button',
            detail: 'Bug report button visibility controlled via SiteSettings bug_report_enabled. No hardcoded filmmaker references.',
            files: ['layout.jsx', 'components/shared/BugReportDialog.jsx', 'entities/BugReport.json'],
          },
          {
            title: 'QR-based soft ticketing (Soft-Minting Protocol)',
            detail: 'BLOXoffice API integration for ticket validation via QR code. No blockchain minting. validateSoftTicket uses X-API-Key header (not Bearer).',
            files: ['functions/validateTicket.js', 'pages/BuyTicket.jsx'],
          },
          {
            title: 'Stripe checkout proxy',
            detail: "Filmmaker's own Stripe account for merchandise. 90% filmmaker / 10% BLOXoffice revenue split enforced server-side.",
            files: ['functions/initiateStripeCheckout.js', 'functions/syncStripeWebhook.js', 'entities/Transaction.json'],
          },
          {
            title: 'Revenue waterfall system',
            detail: 'Tiered recoupment with immutable audit log. BLOXoffice cut applied first, then production costs, then net profit tiers.',
            files: ['functions/distributeRevenue.js', 'entities/WaterfallTier.json', 'entities/RevenueDistributionLog.json'],
          },
          {
            title: 'Fan lifecycle system',
            detail: 'Signup, segmentation, tagging, drip campaigns, engagement scoring, newsletter send.',
            files: ['functions/registerFan.js', 'functions/enrollFanInDrip.js', 'functions/processDripCampaigns.js', 'functions/calculateFanEngagement.js', 'functions/sendNewsletterNotification.js', 'entities/Fan.json', 'entities/DripCampaign.json', 'entities/DripEnrollment.json', 'entities/Newsletter.json'],
          },
          {
            title: 'Merchandise system',
            detail: 'Stripe + BLOXoffice + Shopify (toggle via SiteSettings shopify_enabled). Pre-order interest capture with soft ticket conversion support.',
            files: ['functions/syncProductsToStripe.js', 'functions/syncProductsToBLOXoffice.js', 'functions/receiveShopifyWebhook.js', 'functions/registerPreOrderInterest.js', 'entities/Merchandise.json', 'entities/MerchandisePurchase.json', 'entities/PreOrderInterest.json'],
          },
          {
            title: 'AI Publicist',
            detail: 'Generates press releases, social copy, EPK sections, taglines, and festival materials via LLM. BLOXoffice sync supported.',
            files: ['pages/AdminPublicist.jsx', 'entities/PublicistAsset.json'],
          },
          {
            title: 'Distribution & Rights management',
            detail: 'Channel tracking, contract dates, expiration reminders, rights document vault.',
            files: ['entities/DistributionChannel.json', 'entities/RightsDocument.json'],
          },
          {
            title: 'Google Sheets export',
            detail: 'Waterfall, ticket sales, and merchandise data export via authorized Google Sheets connector.',
            files: ['functions/exportWaterfallToSheets.js', 'functions/syncTicketSalesToSheets.js', 'functions/syncMerchandiseSalesToSheets.js', 'components/admin/GoogleSheetsExportPanel.jsx'],
          },
          {
            title: 'Marketing Plan generator',
            detail: 'AI-assisted marketing plan with editable action checklist, budget, and revenue goals.',
            files: ['pages/MarketingPlan.jsx', 'entities/MarketingPlanData.json'],
          },
          {
            title: 'SEO management',
            detail: 'Per-page meta tags, OG image, keywords stored in entity.',
            files: ['pages/AdminSEO.jsx', 'entities/SEO.json', 'components/SEOHead.jsx'],
          },
          {
            title: 'System Documentation hub',
            detail: 'Five-section living documentation (Architecture, Features, Status, Technical, Operations) accessible via Admin menu.',
            files: ['pages/AdminDocumentation.jsx', 'components/docs/DocArchitecture.jsx', 'components/docs/DocFeatures.jsx', 'components/docs/DocStatus.jsx', 'components/docs/DocTechnical.jsx', 'components/docs/DocOperations.jsx'],
          },
          {
            title: 'Waterfall AI agent + Distribution Consultant AI agent',
            detail: 'Conversational interfaces for waterfall analysis and distribution strategy.',
            files: ['agents/waterfall_manager_agent.json', 'agents/distribution_consultant.json', 'components/admin/WaterfallAgentChat.jsx', 'components/admin/DistributionConsultantChat.jsx'],
          },
          {
            title: 'Press Kit PDF + ZIP export',
            detail: 'Generates downloadable press kit assets.',
            files: ['functions/generatePressKitPDF.js', 'functions/generatePressKitZip.js'],
          },
          {
            title: 'Media asset management',
            detail: 'Upload, tag, and feature images/video for public gallery and press kit use.',
            files: ['pages/AdminMedia.jsx', 'entities/MediaAsset.json'],
          },
          {
            title: 'Trailer management with Clappr HLS player',
            detail: 'Multiple trailers with .m3u8 stream support via TVStartup/Roku.',
            files: ['pages/AdminTrailers.jsx', 'entities/FilmTrailer.json', 'components/shared/ClapprPlayer.jsx'],
          },
        ],
      },
      {
        type: 'security',
        items: [
          {
            title: 'Origin whitelist validation on all public functions',
            detail: 'registerFan, registerPreOrderInterest, initiateStripeCheckout, validateTicket. Both production domain and Base44 preview URL required.',
            files: ['functions/registerFan.js', 'functions/registerPreOrderInterest.js', 'functions/initiateStripeCheckout.js', 'functions/validateTicket.js'],
          },
          {
            title: 'Stripe webhook async signature validation',
            detail: 'Uses constructEventAsync (not constructEvent) — required for Deno SubtleCrypto async context.',
            files: ['functions/syncStripeWebhook.js'],
          },
          {
            title: 'Shopify HMAC SHA-256 webhook validation',
            detail: 'Raw body validated before any entity writes.',
            files: ['functions/receiveShopifyWebhook.js'],
          },
          {
            title: 'SiteSettings is_public:false for sensitive keys',
            detail: 'filmmaker_email, bloxoffice_environment, base44_preview_url excluded from public RLS reads.',
            files: ['entities/SiteSettings.json'],
          },
        ],
      },
      {
        type: 'blocked',
        items: [
          {
            title: '⛔ Algorand NFT / blockchain minting — ALL features',
            detail: 'Legal hold pending attorney approval. No on-chain minting code exists. QR is the complete ticketing mechanism.',
            files: [],
          },
        ],
      },
    ],
  },
];

// WHAT: Badge styling per section type
const TYPE_CONFIG = {
  added:   { label: 'Added',   icon: Plus,       color: 'bg-green-100 text-green-800 border-green-200' },
  changed: { label: 'Changed', icon: RefreshCw,  color: 'bg-blue-100 text-blue-800 border-blue-200' },
  fixed:   { label: 'Fixed',   icon: Wrench,     color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  removed: { label: 'Removed', icon: Trash2,     color: 'bg-red-100 text-red-800 border-red-200' },
  security:{ label: 'Security',icon: Shield,     color: 'bg-purple-100 text-purple-800 border-purple-200' },
  blocked: { label: 'Blocked', icon: Ban,        color: 'bg-slate-100 text-slate-600 border-slate-200' },
};

// WHAT: A single changelog entry (one version)
function VersionBlock({ entry }) {
  const [open, setOpen] = useState(entry.version === CHANGELOG[0].version); // newest open by default

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden mb-4">
      {/* Version header — click to expand/collapse */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-5 py-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
      >
        {open ? <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
        <GitCommit className="w-4 h-4 text-slate-500 shrink-0" />
        <span className="font-mono font-bold text-slate-800 text-sm">v{entry.version}</span>
        <span className="text-slate-400 text-sm">{entry.date}</span>
        {entry.label && (
          <span className="text-xs bg-amber-100 text-amber-800 border border-amber-200 rounded px-2 py-0.5 ml-1">
            {entry.label}
          </span>
        )}
      </button>

      {open && (
        <div className="divide-y divide-slate-100">
          {entry.sections.map((section, si) => {
            const cfg = TYPE_CONFIG[section.type] || TYPE_CONFIG.added;
            const Icon = cfg.icon;
            return (
              <div key={si} className="px-5 py-4">
                <div className={`inline-flex items-center gap-1.5 text-xs font-semibold border rounded px-2 py-0.5 mb-3 ${cfg.color}`}>
                  <Icon className="w-3 h-3" />
                  {cfg.label}
                </div>
                <ul className="space-y-3">
                  {section.items.map((item, ii) => (
                    <li key={ii} className="text-sm">
                      <p className="font-medium text-slate-800">{item.title}</p>
                      <p className="text-slate-500 mt-0.5">{item.detail}</p>
                      {item.files && item.files.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {item.files.map((f, fi) => (
                            <code key={fi} className="text-xs bg-slate-100 text-slate-600 rounded px-1.5 py-0.5 border border-slate-200">
                              {f}
                            </code>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// WHAT: Main changelog component rendered inside the Admin Documentation tab
export default function DocChangelog() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Template Changelog</h2>
        <p className="text-slate-500 text-sm mt-1">
          Every meaningful change to the template is logged here with affected file paths.
          Filmmaker developers: use this to apply targeted patches without re-cloning.
        </p>
      </div>

      {/* Patch guide callout */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-900">
        <p className="font-semibold mb-1">How to patch a downstream filmmaker deployment</p>
        <ol className="list-decimal list-inside space-y-1 text-amber-800">
          <li>Read every changelog entry between your current version and the target version.</li>
          <li><strong>New files (Added):</strong> copy the file from the template at the listed path.</li>
          <li><strong>Modified files (Changed / Fixed):</strong> compare template vs. your copy — apply only the described change. Do NOT overwrite the whole file (it may contain filmmaker-specific content).</li>
          <li><strong>Entity changes:</strong> update <code className="bg-amber-100 rounded px-1">entities/&#123;Name&#125;.json</code>. RLS changes are legally significant — apply carefully.</li>
          <li><strong>New secrets:</strong> check Operations docs for any new required secrets and add to the filmmaker's Base44 environment.</li>
          <li>Test in preview before publishing to production.</li>
        </ol>
      </div>

      {/* Version entries */}
      <div>
        {CHANGELOG.map((entry) => (
          <VersionBlock key={entry.version} entry={entry} />
        ))}
      </div>
    </div>
  );
}