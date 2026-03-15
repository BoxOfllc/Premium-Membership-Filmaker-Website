// WHAT: Filmmaker onboarding guide — Phase 1 (platform setup), Phase 2 (admin dashboard), Phase 3 (go-live)
// WHY: Provides a single, self-contained walkthrough so any new filmmaker can set up their site
//      without needing developer assistance or tribal knowledge

import React, { useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronRight, AlertTriangle, Rocket, Settings, FlaskConical } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const phases = [
  {
    id: 1,
    title: "Phase 1 — Platform Setup",
    subtitle: "Done by BLOXoffice / technical admin before handing off to filmmaker",
    icon: Settings,
    color: "text-blue-400",
    borderColor: "border-blue-800",
    bgColor: "bg-blue-950/30",
    badgeColor: "bg-blue-900 text-blue-200",
    steps: [
      { action: "Clone the 'BLOXoffice Premium Filmmaker Website' template", where: "Base44 Dashboard → App Templates", note: null },
      { action: "Set BLOXOFFICE_MOVIE_ID secret — unique ID for this film on BLOXoffice", where: "Base44 → Settings → Environment Variables", note: null },
      { action: "Set BLOXOFFICE_API_KEY (live) and BLOXOFFICE_TEST_API_KEY (test)", where: "Base44 → Settings → Environment Variables", note: "Always start with test key only until go-live" },
      { action: "Set STRIPE_SECRET_KEY — filmmaker's own Stripe account secret key", where: "Base44 → Settings → Environment Variables", note: "Obtain from Stripe Dashboard → Developers → API Keys" },
      { action: "Set STRIPE_WEBHOOK_SECRET — for secure transaction processing", where: "Base44 → Settings → Environment Variables", note: "Generated when registering the webhook endpoint in Stripe" },
      { action: "Set BLOXOFFICE_BASE_URL to https://bloxoffice.net/functions/", where: "Base44 → Settings → Environment Variables", note: null },
      { action: "Set SHOPIFY_WEBHOOK_SECRET (only if filmmaker uses Shopify)", where: "Base44 → Settings → Environment Variables", note: "Found in Shopify Admin → Settings → Notifications → Webhooks" },
      { action: "Authorize Google Sheets connector (for revenue export feature)", where: "Base44 → App Settings → Connectors", note: "Optional but recommended" },
      { action: "Point custom domain (e.g., myfilm.com) to the new app", where: "Base44 → App Settings → Custom Domain", note: null },
      { action: "Invite filmmaker as admin user", where: "Base44 → Users → Invite User → role: admin", note: null },
    ]
  },
  {
    id: 2,
    title: "Phase 2 — Admin Dashboard Setup",
    subtitle: "Done by the filmmaker after logging in for the first time",
    icon: FlaskConical,
    color: "text-yellow-400",
    borderColor: "border-yellow-800",
    bgColor: "bg-yellow-950/30",
    badgeColor: "bg-yellow-900 text-yellow-200",
    steps: [
      { action: "Set film_title, tagline, synopsis, genres (e.g., Mystery, Thriller)", where: "/AdminSettings", note: "This populates the homepage hero section immediately" },
      { action: "Set hero_image_url — the main background image for your homepage", where: "/AdminSettings", note: "High-res landscape image works best (min 1920px wide)" },
      { action: "Set director name (director_name) and cast list (cast_list)", where: "/AdminSettings", note: "Cast list shows on the homepage hero and Cast section" },
      { action: "Add all social & external links: imdb_url, instagram_url, twitter_url, facebook_url, youtube_url", where: "/AdminSettings", note: null },
      { action: "Set bloxoffice_url — the link to your film's page on BLOXoffice.net", where: "/AdminSettings", note: null },
      { action: "Set bloxoffice_environment to 'test' — stay in test mode until Phase 3", where: "/AdminSettings", note: "CRITICAL — do not use live mode until all tests pass" },
      { action: "Set filmmaker_email — used for admin notifications", where: "/AdminSettings", note: "is_public is false — never visible to site visitors" },
      { action: "Upload key art, production stills, and trailers", where: "/AdminMedia", note: "Mark hero assets as 'Featured' to display on homepage" },
      { action: "Add all merchandise products (digital tickets, physical media, merch)", where: "/AdminMerchandise", note: null },
      { action: "Sync merchandise to Stripe to generate Stripe Product & Price IDs", where: "/AdminMerchandise → Sync to Stripe button", note: "Required before any checkout can function" },
      { action: "Configure revenue waterfall tiers (production costs, investor payback, profit share)", where: "/AdminWaterfall", note: "Set tier_order carefully — lower number = higher priority payout" },
      { action: "Create a welcome drip email campaign for new fan sign-ups", where: "/AdminDripCampaigns", note: null },
      { action: "Set SEO metadata for homepage and key pages", where: "/AdminSEO", note: null },
      { action: "Enable bug report button (optional) by setting bug_report_enabled to 'true'", where: "/AdminSettings", note: null },
    ]
  },
  {
    id: 3,
    title: "Phase 3 — Testing & Go-Live",
    subtitle: "Verify everything works in test mode, then flip to live",
    icon: Rocket,
    color: "text-green-400",
    borderColor: "border-green-800",
    bgColor: "bg-green-950/30",
    badgeColor: "bg-green-900 text-green-200",
    steps: [
      { action: "Run BLOXoffice diagnostic — all 3 connection tests must be green", where: "/AdminBloxofficeTest", note: "Fix any failures before proceeding" },
      { action: "Test ticket purchase end-to-end using BLOXoffice test mode", where: "Visit your /BuyTicket page as a visitor", note: "Confirm QR ticket arrives by email" },
      { action: "Test merchandise checkout using Stripe test card 4242 4242 4242 4242", where: "Visit your /Merchandise page as a visitor", note: "Confirm order appears in /AdminMerchandise" },
      { action: "Test newsletter signup — submit the form on the homepage", where: "Visit /Home as a visitor", note: "Confirm fan record appears in /AdminFans" },
      { action: "Confirm drip campaign welcome email fires for new fan sign-up", where: "Check /AdminDripCampaigns → Enrollments", note: null },
      { action: "Verify revenue transaction appears after test purchase", where: "/AdminRevenueAnalytics", note: null },
      { action: "Register Stripe webhook endpoint in your Stripe dashboard", where: "Stripe Dashboard → Developers → Webhooks → Add endpoint", note: "URL: your app's syncStripeWebhook function URL. Event: checkout.session.completed" },
      { action: "Switch bloxoffice_environment from 'test' to 'live'", where: "/AdminSettings", note: "ONLY after all tests above pass" },
      { action: "Add live BLOXOFFICE_API_KEY to secrets (if not already set)", where: "Base44 → Settings → Environment Variables", note: null },
      { action: "Do one final live ticket purchase to confirm end-to-end", where: "Your live site", note: "Use a real card — refund immediately after if needed" },
      { action: "Announce your site to your audience!", where: "Social media, email list, BLOXoffice.net", note: "🎬 You're live!" },
    ]
  }
];

const warningNotes = [
  "Always complete Phase 1 before inviting the filmmaker to Phase 2.",
  "Never switch to 'live' BLOXoffice environment until ALL Phase 3 tests pass.",
  "The Stripe webhook must be registered in the Stripe dashboard separately — it does not self-register.",
  "Each filmmaker gets their own cloned app with their own secrets — never share API keys between deployments.",
];

export default function DocOnboarding() {
  const [openPhases, setOpenPhases] = useState({ 1: true, 2: true, 3: true });
  const [checkedSteps, setCheckedSteps] = useState({});

  const togglePhase = (id) => setOpenPhases(prev => ({ ...prev, [id]: !prev[id] }));

  const toggleStep = (phaseId, stepIdx) => {
    const key = `${phaseId}-${stepIdx}`;
    setCheckedSteps(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getPhaseProgress = (phaseId, totalSteps) => {
    const checked = Object.keys(checkedSteps).filter(k => k.startsWith(`${phaseId}-`) && checkedSteps[k]).length;
    return { checked, total: totalSteps };
  };

  return (
    <div className="space-y-6">

      {/* Intro */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="pt-6">
          <p className="text-zinc-300 text-sm leading-relaxed">
            This guide walks through every step required to take a freshly cloned BLOXoffice Filmmaker Website template
            from zero to a fully live, integrated film website. It is divided into three phases:
            <strong className="text-white"> Phase 1</strong> (platform/technical setup by BLOXoffice admin),
            <strong className="text-white"> Phase 2</strong> (content and commerce setup by the filmmaker), and
            <strong className="text-white"> Phase 3</strong> (testing and go-live). Check off steps as you complete them — progress is tracked locally in your browser.
          </p>
        </CardContent>
      </Card>

      {/* Warnings */}
      <Card className="bg-amber-950/30 border-amber-800">
        <CardHeader className="pb-2 pt-4">
          <CardTitle className="text-amber-400 text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Critical Reminders Before You Start
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <ul className="space-y-1">
            {warningNotes.map((note, i) => (
              <li key={i} className="text-amber-200/80 text-sm flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">⚠</span> {note}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Phases */}
      {phases.map(phase => {
        const Icon = phase.icon;
        const isOpen = openPhases[phase.id];
        const { checked, total } = getPhaseProgress(phase.id, phase.steps.length);
        const allDone = checked === total;

        return (
          <Card key={phase.id} className={`bg-zinc-900 border-zinc-800`}>
            <CardHeader
              className={`cursor-pointer select-none rounded-t-lg ${phase.bgColor} border-b ${phase.borderColor}`}
              onClick={() => togglePhase(phase.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${phase.color}`} />
                  <div>
                    <CardTitle className="text-white text-base font-medium">{phase.title}</CardTitle>
                    <p className="text-zinc-400 text-xs mt-0.5">{phase.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={`${phase.badgeColor} text-xs`}>
                    {checked}/{total} steps
                  </Badge>
                  {allDone && <CheckCircle2 className="w-5 h-5 text-green-400" />}
                  {isOpen ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronRight className="w-4 h-4 text-zinc-400" />}
                </div>
              </div>
            </CardHeader>

            {isOpen && (
              <CardContent className="pt-4 pb-4">
                <div className="space-y-2">
                  {phase.steps.map((step, idx) => {
                    const key = `${phase.id}-${idx}`;
                    const isDone = !!checkedSteps[key];
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleStep(phase.id, idx)}
                        className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          isDone ? 'bg-zinc-800/80 opacity-60' : 'bg-zinc-800/30 hover:bg-zinc-800/60'
                        }`}
                      >
                        <div className="mt-0.5 flex-shrink-0">
                          {isDone
                            ? <CheckCircle2 className="w-5 h-5 text-green-400" />
                            : <Circle className={`w-5 h-5 ${phase.color} opacity-60`} />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${isDone ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                            {step.action}
                          </p>
                          <p className="text-xs text-zinc-500 mt-0.5">📍 {step.where}</p>
                          {step.note && (
                            <p className="text-xs text-amber-400/80 mt-1 italic">💡 {step.note}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            )}
          </Card>
        );
      })}

      {/* After Go-Live note */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="pt-6 pb-6">
          <h3 className="text-white font-medium mb-3">After Go-Live — Ongoing Admin Tasks</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-zinc-400">
            <ul className="space-y-1">
              <li>• Monitor fan signups and engagement scores in <span className="text-zinc-300">/AdminFans</span></li>
              <li>• Send newsletters to your audience via <span className="text-zinc-300">/AdminNewsletters</span></li>
              <li>• Track revenue and distribute waterfall via <span className="text-zinc-300">/AdminRevenueAnalytics</span></li>
              <li>• Add new merch or update stock in <span className="text-zinc-300">/AdminMerchandise</span></li>
            </ul>
            <ul className="space-y-1">
              <li>• Schedule and manage screenings in <span className="text-zinc-300">/AdminScreenings</span></li>
              <li>• Generate press releases and marketing copy in <span className="text-zinc-300">/AdminPublicist</span></li>
              <li>• Check BLOXoffice API health periodically in <span className="text-zinc-300">/AdminBloxofficeTest</span></li>
              <li>• Review and update rights document statuses in <span className="text-zinc-300">/AdminWaterfall</span></li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}