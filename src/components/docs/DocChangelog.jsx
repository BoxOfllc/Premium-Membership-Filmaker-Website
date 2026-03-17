// WHAT: Changelog tab for the Admin Documentation hub
// WHY: Provides a transparent, version-controlled record of all project changes.
//      Required by protocol — every file change, bug fix, or security update must
//      be logged here so any developer can fully onboard from this record alone.
//      Add new entries to the TOP of the CHANGELOG array (newest first).

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from 'lucide-react';

// WHAT: The authoritative changelog — every meaningful change to this project is recorded here
// WHY: Newest entries go at the TOP. Never delete old entries. Never log PII or secrets.
//      Format: { version, date, changes: [{ type, title, detail, files[] }] }
const CHANGELOG = [
  // ─────────────────────────────────────────────────────────────────────────────
  // ADD NEW ENTRIES TO THE TOP OF THIS ARRAY
  // ─────────────────────────────────────────────────────────────────────────────
  {
    version: "[Unreleased]",
    date: "2026-03-17",
    changes: [
      {
        type: "fixed",
        title: "SiteSettings — is_public never set on create (public content invisible to visitors)",
        detail: "Root cause: AdminSettings.handleSave never passed is_public when creating SiteSettings records, so all new records defaulted to falsy and were blocked by RLS from public reads. Fix: added is_public field to every settingsConfig entry (true for public-facing content, false for PII/operational config). Save logic now sets is_public on both create and update.",
        files: ["pages/AdminSettings.jsx"]
      },
      {
        type: "fixed",
        title: "AdminSettings — film_title, synopsis, director, cast, genres, quote missing from UI",
        detail: "HeroSection and SynopsisSection read film_title, film_tagline, film_director, film_stars, film_genres, film_synopsis_short, film_synopsis_long, film_quote, and filmmaker_email from SiteSettings, but none of these fields existed in the AdminSettings UI. Added all missing fields to settingsConfig under a new 'Film Identity' group. All are marked is_public: true except filmmaker_email (is_public: false — PII).",
        files: ["pages/AdminSettings.jsx"]
      },
      {
        type: "security",
        title: "SiteSettings — is_public enforced on every create and update path",
        detail: "AdminSettings.handleSave now explicitly sets is_public on every SiteSettings record it touches, ensuring the RLS rule ($or: is_public=true OR admin role) works correctly for unauthenticated visitors. filmmaker_email, bloxoffice_environment, and all Shopify config keys are always saved as is_public: false.",
        files: ["pages/AdminSettings.jsx"]
      },
    ]
  },
  {
    version: "[Unreleased-prev]",
    date: "2026-03-16",
    changes: [
      {
        type: "added",
        title: "In-App Changelog Module",
        detail: "Created DocChangelog.jsx and integrated it into AdminDocumentation as a new Changelog tab. Provides a searchable, version-tagged record of all project changes.",
        files: ["components/docs/DocChangelog.jsx", "pages/AdminDocumentation.jsx"]
      },
      {
        type: "added",
        title: "Interactive Onboarding Guide",
        detail: "Created DocOnboarding.jsx — a 3-phase guided checklist for new filmmaker deployments. Progress persists in localStorage. Integrated into AdminDocumentation as a new Onboarding tab.",
        files: ["components/docs/DocOnboarding.jsx", "pages/AdminDocumentation.jsx"]
      },
      {
        type: "added",
        title: "Automated Filmmaker Access Sharing (InviteUserPanel)",
        detail: "Created InviteUserPanel.jsx component that allows admins to invite collaborators (filmmakers, editors, co-admins) via email using base44.users.inviteUser. Wired into AdminSettings page.",
        files: ["components/admin/InviteUserPanel.jsx", "pages/AdminSettings.jsx"]
      },
      {
        type: "changed",
        title: "User Entity — Added filmmaker/editor roles",
        detail: "Extended entities/User.json to define a role field enum that includes filmmaker and editor in addition to admin and user. Supports granular access control for co-op collaborators.",
        files: ["entities/User.json"]
      }
    ]
  },
  {
    version: "1.1.0",
    date: "2026-03-12",
    changes: [
      {
        type: "security",
        title: "Fan entity — admin-only RLS on create",
        detail: "Fan.create now requires admin role. Public fan signup routes through registerFan backend function which enforces a strict field allowlist, preventing callers from spoofing patron_level, engagement_score, or donation_amount.",
        files: ["entities/Fan.json", "functions/registerFan.js", "components/home/NewsletterSignup.jsx"]
      },
      {
        type: "security",
        title: "PreOrderInterest entity — admin-only RLS on create",
        detail: "PreOrderInterest.create now requires admin role. Public pre-order interest routes through registerPreOrderInterest backend function using asServiceRole with explicit field allowlist.",
        files: ["entities/PreOrderInterest.json", "functions/registerPreOrderInterest.js"]
      },
      {
        type: "security",
        title: "SiteSettings — is_public field + RLS $or rule",
        detail: "Added is_public boolean field to SiteSettings. RLS read rule updated to $or: allow public read only where is_public=true, admin can read all. Prevents leaking filmmaker_email, bloxoffice_environment, and base44_preview_url to the public.",
        files: ["entities/SiteSettings.json"]
      },
      {
        type: "security",
        title: "Marked 3 SiteSettings records as is_public: false",
        detail: "Updated existing records: filmmaker_email, base44_preview_url, bloxoffice_environment now have is_public=false. These are no longer readable by unauthenticated users.",
        files: ["entities/SiteSettings.json"]
      },
      {
        type: "changed",
        title: "NewsletterSignup — routes through registerFan backend function",
        detail: "Removed direct Fan entity creation from frontend. Now calls registerFan backend proxy to enforce server-side field allowlisting and deduplication.",
        files: ["components/home/NewsletterSignup.jsx"]
      },
      {
        type: "added",
        title: "Transaction + RevenueDistributionLog — is_archived soft-delete",
        detail: "Added is_archived boolean field to both Transaction and RevenueDistributionLog entities. Financial records must never be hard-deleted; use is_archived=true to exclude from active views while preserving audit trail.",
        files: ["entities/Transaction.json", "entities/RevenueDistributionLog.json"]
      }
    ]
  },
  {
    version: "1.0.5",
    date: "2026-03-10",
    changes: [
      {
        type: "changed",
        title: "Layout — Bug Report button controlled by SiteSettings",
        detail: "Replaced fragile external ILS API dependency with a SiteSettings-controlled toggle (bug_report_enabled). Bug button only appears on public pages, never admin pages. Uses TanStack Query with 5-minute cache.",
        files: ["layout"]
      },
      {
        type: "changed",
        title: "All backend functions standardized to @base44/sdk@0.8.20",
        detail: "SDK version pinned across all functions to prevent drift. createClientFromRequest pattern enforced in all authenticated functions.",
        files: ["functions/registerFan.js", "functions/registerPreOrderInterest.js", "functions/initiateStripeCheckout.js", "functions/syncStripeWebhook.js", "functions/distributeRevenue.js"]
      },
      {
        type: "blocked",
        title: "All NFT/Algorand functionality — legal hold",
        detail: "All on-chain minting, NFT ticket generation, and Algorand wallet features are blocked pending attorney approval. QR-based BLOXoffice soft tickets are the complete ticket mechanism. No on-chain code should be added.",
        files: []
      }
    ]
  },
  {
    version: "1.0.0",
    date: "2026-03-01",
    changes: [
      {
        type: "added",
        title: "Initial BLOXoffice Co-op Filmmaker Template",
        detail: "Full template deployment: public site (Home, Screenings, Merchandise, VideoPlayer, WatchFilm), admin dashboard (Dashboard, Settings, Media, Fans, Newsletters, SEO, Marketing, Publicist, Merchandise, Waterfall, Revenue Analytics, Documentation, BLOXoffice Integration), backend functions (Stripe checkout, Shopify webhook, BLOXoffice ticket checkout/validation, revenue distribution, drip campaigns, Google Sheets export).",
        files: ["pages/*", "components/*", "functions/*", "entities/*"]
      },
      {
        type: "added",
        title: "System Documentation Hub (AdminDocumentation)",
        detail: "5-tab documentation system covering Architecture, Features & Workflows, Feature Status, Technical Implementation, and Operations & Maintenance. Single source of truth for developer onboarding.",
        files: ["pages/AdminDocumentation.jsx", "components/docs/DocArchitecture.jsx", "components/docs/DocFeatures.jsx", "components/docs/DocStatus.jsx", "components/docs/DocTechnical.jsx", "components/docs/DocOperations.jsx"]
      }
    ]
  }
];

// WHAT: Maps change type to a badge color for visual scanning
// WHY: Color coding lets developers instantly find security fixes, new features, and blocked items
const TYPE_STYLES = {
  added:    { bg: 'bg-green-500/10 text-green-300 border-green-500/20',   label: 'Added' },
  changed:  { bg: 'bg-blue-500/10 text-blue-300 border-blue-500/20',      label: 'Changed' },
  fixed:    { bg: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20', label: 'Fixed' },
  removed:  { bg: 'bg-red-500/10 text-red-300 border-red-500/20',         label: 'Removed' },
  security: { bg: 'bg-orange-500/10 text-orange-300 border-orange-500/20', label: '🔒 Security' },
  blocked:  { bg: 'bg-red-900/20 text-red-400 border-red-800/30',         label: '⛔ Blocked' },
};

export default function DocChangelog() {
  const [search, setSearch] = useState('');

  const filtered = CHANGELOG.map(entry => ({
    ...entry,
    changes: entry.changes.filter(c =>
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.detail.toLowerCase().includes(search.toLowerCase()) ||
      (c.files || []).some(f => f.toLowerCase().includes(search.toLowerCase()))
    )
  })).filter(entry => entry.changes.length > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white text-xl font-light">Project Changelog</CardTitle>
          <CardDescription className="text-zinc-400">
            Chronological record of all significant changes, features, security updates, and fixes.
            Protocol: add new entries to the <span className="text-zinc-200">TOP</span> of the CHANGELOG array in{' '}
            <code className="text-red-400 text-xs bg-zinc-800 px-1 py-0.5 rounded">components/docs/DocChangelog.jsx</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <Input
              placeholder="Search changelog (title, detail, filename...)"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Entries */}
      {filtered.map((entry, i) => (
        <Card key={i} className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <CardTitle className="text-white font-light text-lg">
                {entry.version === '[Unreleased]' ? 'Current Development' : `Version ${entry.version}`}
              </CardTitle>
              <Badge className="bg-zinc-800 text-zinc-400 border-zinc-700 text-xs">
                {entry.date}
              </Badge>
              {entry.version === '[Unreleased]' && (
                <Badge className="bg-red-500/10 text-red-300 border-red-500/20 text-xs">Unreleased</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {entry.changes.map((change, j) => {
              const style = TYPE_STYLES[change.type] || TYPE_STYLES.changed;
              return (
                <div key={j} className="border-l-2 border-zinc-700 pl-4 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`${style.bg} text-xs border`}>{style.label}</Badge>
                    <span className="text-zinc-200 text-sm font-medium">{change.title}</span>
                  </div>
                  <p className="text-zinc-500 text-sm leading-relaxed">{change.detail}</p>
                  {change.files && change.files.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {change.files.map((f, k) => (
                        <code key={k} className="text-xs bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                          {f}
                        </code>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}

      {filtered.length === 0 && (
        <div className="text-center text-zinc-600 py-12">
          No changelog entries match "{search}"
        </div>
      )}
    </div>
  );
}