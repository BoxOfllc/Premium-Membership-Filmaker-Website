// WHAT: Layout wrapper for all pages — handles bug report button visibility
// WHY: Provides consistent UI shell; bug report button is admin-controlled via SiteSettings
//      instead of depending on external ILS API (which was fragile and unreliable)

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Bug } from 'lucide-react';
import BugReportDialog from './components/shared/BugReportDialog';

export default function Layout({ children, currentPageName }) {
  const [bugDialogOpen, setBugDialogOpen] = useState(false);

  // WHAT: Client name used in bug report dialog — pulls from SiteSettings or uses generic default
  // WHY: Template must not hardcode any filmmaker-specific text
  const CLIENT_NAME = 'BLOXoffice Filmmaker Site';

  // WHAT: Determine if current page is an admin page
  // WHY: Bug report button only shows on public-facing pages
  const adminPages = [
    'AdminDashboard', 'AdminSettings', 'AdminMedia', 'AdminFans',
    'AdminNewsletters', 'AdminSEO', 'AdminMarketingAssistant', 'AdminPublicist',
    'AdminMerchandise', 'AdminWaterfall', 'AdminRevenueAnalytics',
    'AdminDocumentation', 'AdminBloxofficeIntegration', 'AdminRoadmap',
    'AdminDashboardSettings', 'AdminBloxofficeTest', 'AdminBloxofficeReport',
    'MarketingPlan', 'AdminScreenings', 'AdminDripCampaigns', 'AdminTrailers'
  ];
  const isAdminPage = adminPages.includes(currentPageName);

  // WHAT: Fetch bug_report_enabled setting from SiteSettings entity
  // WHY: Replaced fragile external ILS API dependency — now admin-controlled via database
  //      Uses TanStack Query per project tech stack rules (no raw fetch in components)
  const { data: bugReportEnabled } = useQuery({
    queryKey: ['siteSettings', 'bug_report_enabled'],
    queryFn: async () => {
      try {
        const settings = await base44.entities.SiteSettings.filter({ setting_key: 'bug_report_enabled' });
        return settings && settings.length > 0 && settings[0].value === 'true';
      } catch {
        return false;
      }
    },
    initialData: false,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes — no need to check every render
  });

  return (
    <>
      {children}
      
      {/* Bug Report Button — only show on public pages when admin has enabled it */}
      {bugReportEnabled && !isAdminPage && (
        <>
          <Button
            onClick={() => setBugDialogOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 hover:border-slate-600 transition-all hover:scale-110"
            title="Report a Bug"
          >
            <Bug className="w-5 h-5" />
          </Button>

          <BugReportDialog 
            open={bugDialogOpen} 
            onOpenChange={setBugDialogOpen}
            clientName={CLIENT_NAME}
          />
        </>
      )}
    </>
  );
}