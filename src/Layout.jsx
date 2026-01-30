import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Bug, ExternalLink } from 'lucide-react';
import BugReportDialog from './components/shared/BugReportDialog';

export default function Layout({ children, currentPageName }) {
  const [bugReportEnabled, setBugReportEnabled] = useState(false);
  const [maintenancePlanActive, setMaintenancePlanActive] = useState(false);
  const [bugDialogOpen, setBugDialogOpen] = useState(false);
  const [isAdminPage, setIsAdminPage] = useState(false);

  // IMPORTANT: Replace these with your client's info
  const CLIENT_IDENTIFIER = 'see_ofdoubt'; // Unique identifier for BLOXoffice LLC / Seed of Doubt
  const CLIENT_NAME = 'Seed of Doubt - Available through BLOXoffice'; // Display name
  const CENTRAL_API_URL = 'https://ils.base44.app';

  useEffect(() => {
    // Check if current page is an admin page
    const adminPages = [
      'AdminDashboard', 
      'AdminSettings', 
      'AdminMedia',
      'AdminFans',
      'AdminNewsletters',
      'AdminSEO',
      'AdminMarketingAssistant',
      'AdminPublicist',
      'AdminMerchandise',
      'AdminWaterfall',
      'AdminRevenueAnalytics',
      'AdminDocumentation',
      'AdminBloxofficeIntegration',
      'AdminRoadmap',
      'AdminDashboardSettings',
      'AdminBloxofficeTest'
    ];
    setIsAdminPage(adminPages.includes(currentPageName));
  }, [currentPageName]);

  useEffect(() => {
    const checkBugReportStatus = async () => {
      try {
        // Call centralized API to check status
        const response = await fetch(`${CENTRAL_API_URL}/api/functions/getBugReportStatus`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ client_identifier: CLIENT_IDENTIFIER })
        });
        
        const data = await response.json();
        setBugReportEnabled(data.enabled || false);
        setMaintenancePlanActive(data.has_maintenance_plan || false);
      } catch (error) {
        console.error('Failed to check bug report status:', error);
        setBugReportEnabled(false);
      }
    };
    checkBugReportStatus();
  }, []);

  return (
    <>
      {children}
      
      {/* Bug Report Button - Only show on non-admin pages when enabled */}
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

      {/* Maintenance Plan CTA - Show when disabled */}
      {!bugReportEnabled && !maintenancePlanActive && !isAdminPage && (
        <div className="fixed bottom-6 right-6 z-50">
          <Alert className="bg-slate-900 border-slate-700 text-white max-w-sm">
            <Bug className="h-4 w-4" />
            <AlertDescription className="mt-2">
              <p className="text-sm mb-2">
                Need support? Activate our <strong>maintenance plan</strong> to enable bug tracking and priority support.
              </p>
              <div className="flex gap-2 text-xs">
                <span className="text-green-400">$30/month</span>
                <span className="text-slate-500">or</span>
                <span className="text-green-400">$180/year</span>
              </div>
              <Button 
                size="sm" 
                className="mt-3 w-full bg-gradient-to-r from-blue-600 to-cyan-500"
                onClick={() => window.open('mailto:independentlogisticsservices@gmail.com?subject=Maintenance%20Plan%20Inquiry', '_blank')}
              >
                Contact Us <ExternalLink className="w-3 h-3 ml-2" />
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      )}
    </>
  );
}