// WHAT: Interactive onboarding checklist for new filmmaker deployments
// WHY: Every BLOXoffice co-op filmmaker deploying this template needs a guided,
//      phase-by-phase setup process. This replaces tribal knowledge with a
//      clickable checklist stored in localStorage so progress persists across sessions.

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, Settings, Rocket, RotateCcw, CheckCircle2 } from 'lucide-react';

// WHAT: The master checklist definition — all three phases of site setup
// WHY: Keeping tasks defined here (not in state) makes it easy to update
//      the checklist template without losing existing localStorage progress
const PHASE_DEFINITIONS = [
  {
    id: 'phase1',
    title: 'Phase 1: Technical Setup',
    description: 'Configure your Base44 project, secrets, and domain.',
    icon: Zap,
    iconColor: 'text-blue-400',
    items: [
      { id: 'domain', text: 'Configure custom domain (e.g., yourmovie.com) in Base44 Settings' },
      { id: 'ssl', text: 'Verify SSL certificate is active for your domain' },
      { id: 'stripe_secret', text: 'Set STRIPE_SECRET_KEY secret in Base44 environment' },
      { id: 'stripe_webhook', text: 'Set STRIPE_WEBHOOK_SECRET secret in Base44 environment' },
      { id: 'bloxoffice_test_key', text: 'Set BLOXOFFICE_TEST_API_KEY secret in Base44 environment' },
      { id: 'bloxoffice_live_key', text: 'Set BLOXOFFICE_API_KEY secret in Base44 environment' },
      { id: 'bloxoffice_movie_id', text: 'Set BLOXOFFICE_MOVIE_ID secret (your film\'s BLOXoffice ID)' },
      { id: 'bloxoffice_base_url', text: 'Set BLOXOFFICE_BASE_URL secret (https://bloxoffice.net/functions/)' },
      { id: 'google_sheets', text: 'Authorize Google Sheets connector in Base44 integrations (for export reports)' },
    ]
  },
  {
    id: 'phase2',
    title: 'Phase 2: Admin Dashboard Configuration',
    description: 'Populate your site with film content and enable the right features.',
    icon: Settings,
    iconColor: 'text-green-400',
    items: [
      { id: 'film_title', text: 'Set film_title in Site Settings' },
      { id: 'synopsis', text: 'Set synopsis in Site Settings' },
      { id: 'hero_image', text: 'Upload hero image and set hero_image_url in Site Settings' },
      { id: 'social_links', text: 'Configure all social media URLs in Site Settings (Instagram, Twitter, etc.)' },
      { id: 'bloxoffice_url', text: 'Set bloxoffice_url in Site Settings (link to BLOXoffice film page)' },
      { id: 'filmmaker_email', text: 'Set filmmaker_email in Site Settings (mark is_public: false)' },
      { id: 'media_assets', text: 'Upload all media assets (key art, stills, trailers) via Admin Media' },
      { id: 'trailers', text: 'Add trailer HLS streams via Admin Trailers' },
      { id: 'merchandise', text: 'Add all ticket types and merchandise via Admin Merchandise' },
      { id: 'sync_stripe', text: 'Sync merchandise to Stripe (creates Stripe products/prices)' },
      { id: 'waterfall', text: 'Configure waterfall tiers in Admin Waterfall (set tier order, amounts, recipients)' },
      { id: 'seo', text: 'Configure SEO meta tags for Home and other public pages via Admin SEO' },
      { id: 'bug_report', text: 'Set bug_report_enabled to "true" in SiteSettings to activate the bug button' },
      { id: 'invite_filmmaker', text: 'Invite the filmmaker as an admin user via Admin Settings → Access Management' },
    ]
  },
  {
    id: 'phase3',
    title: 'Phase 3: Launch Readiness',
    description: 'Perform final checks and switch to live mode before going public.',
    icon: Rocket,
    iconColor: 'text-purple-400',
    items: [
      { id: 'test_fan_signup', text: 'Test newsletter fan signup from the public home page' },
      { id: 'test_bloxoffice_ticket', text: 'Complete a test ticket purchase via BLOXoffice (test mode)' },
      { id: 'test_stripe_merch', text: 'Complete a test Stripe checkout for a merchandise item' },
      { id: 'test_ticket_validation', text: 'Validate a test ticket QR code via BLOXoffice' },
      { id: 'test_webhooks', text: 'Verify Stripe and Shopify webhooks are receiving and processing events' },
      { id: 'test_email', text: 'Confirm welcome/confirmation emails are sending correctly' },
      { id: 'review_rls', text: 'Confirm all admin-only entities are inaccessible to public (check browser console)' },
      { id: 'review_docs', text: 'Review System Documentation Operations section for maintenance procedures' },
      { id: 'go_live', text: 'Switch bloxoffice_environment to "live" in Site Settings' },
      { id: 'announce', text: 'Announce site launch to fan list! 🎬' },
    ]
  }
];

export default function DocOnboarding() {
  // WHAT: Load saved completion state from localStorage, or start fresh
  // WHY: Persists the filmmaker's progress across sessions — they shouldn't have
  //      to re-check items every time they come back to this page
  const [completed, setCompleted] = useState(() => {
    try {
      const saved = localStorage.getItem('onboarding_completed_v2');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // WHAT: Persist completion state whenever it changes
  // WHY: Keeps localStorage in sync so progress is never lost on refresh
  useEffect(() => {
    localStorage.setItem('onboarding_completed_v2', JSON.stringify(completed));
  }, [completed]);

  const toggleItem = (itemId) => {
    setCompleted(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const getPhaseProgress = (phase) => {
    const total = phase.items.length;
    const done = phase.items.filter(item => completed[item.id]).length;
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  };

  const overallDone = PHASE_DEFINITIONS.reduce((acc, p) => acc + p.items.filter(i => completed[i.id]).length, 0);
  const overallTotal = PHASE_DEFINITIONS.reduce((acc, p) => acc + p.items.length, 0);
  const overallPct = overallTotal > 0 ? Math.round((overallDone / overallTotal) * 100) : 0;

  const resetProgress = () => {
    if (confirm('Reset all onboarding progress? This cannot be undone.')) {
      setCompleted({});
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Progress Card */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white text-xl font-light flex items-center gap-2">
                <Rocket className="w-5 h-5 text-red-500" />
                Filmmaker Site Onboarding
              </CardTitle>
              <CardDescription className="text-zinc-400 mt-1">
                Complete all three phases to launch your BLOXoffice-powered website.
                Progress is saved automatically in your browser.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetProgress}
              className="text-zinc-500 hover:text-zinc-300"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Progress value={overallPct} className="flex-1 h-3" />
            <span className="text-zinc-300 font-medium text-sm w-20 text-right">
              {overallDone} / {overallTotal} done
            </span>
            <Badge className={overallPct === 100 ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-zinc-800 text-zinc-400 border-zinc-700'}>
              {overallPct === 100 ? '🚀 Ready to Launch!' : `${overallPct}%`}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Phase Cards */}
      {PHASE_DEFINITIONS.map((phase) => {
        const { done, total, pct } = getPhaseProgress(phase);
        const PhaseIcon = phase.icon;
        const isComplete = pct === 100;

        return (
          <Card key={phase.id} className={`border-zinc-800 transition-all ${isComplete ? 'bg-zinc-900/50 border-green-900/30' : 'bg-zinc-900'}`}>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isComplete ? 'bg-green-500/10' : 'bg-zinc-800'}`}>
                    {isComplete
                      ? <CheckCircle2 className="w-5 h-5 text-green-400" />
                      : <PhaseIcon className={`w-5 h-5 ${phase.iconColor}`} />
                    }
                  </div>
                  <div>
                    <CardTitle className="text-white font-light">{phase.title}</CardTitle>
                    <CardDescription className="text-zinc-500">{phase.description}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={pct} className="w-28 h-2" />
                  <span className="text-zinc-400 text-sm">{done}/{total}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {phase.items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    completed[item.id] ? 'bg-zinc-800/30' : 'bg-zinc-800/50 hover:bg-zinc-800'
                  }`}
                  onClick={() => toggleItem(item.id)}
                >
                  <Checkbox
                    id={`${phase.id}-${item.id}`}
                    checked={!!completed[item.id]}
                    onCheckedChange={() => toggleItem(item.id)}
                    className="mt-0.5 border-zinc-600"
                  />
                  <Label
                    htmlFor={`${phase.id}-${item.id}`}
                    className={`text-sm cursor-pointer leading-relaxed ${
                      completed[item.id] ? 'line-through text-zinc-600' : 'text-zinc-300'
                    }`}
                  >
                    {item.text}
                  </Label>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}

      {/* Helpful note */}
      <Card className="bg-zinc-900/40 border-zinc-800/50">
        <CardContent className="p-5">
          <p className="text-zinc-500 text-sm">
            <span className="text-zinc-300 font-medium">📋 Template Deployment Note:</span> This checklist is per-deployment.
            Each new filmmaker site cloned from this template starts with a fresh checklist.
            The underlying data is stored only in your browser — clearing browser storage will reset progress.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}