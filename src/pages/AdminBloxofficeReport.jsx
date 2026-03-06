import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, CheckCircle2, Code, ExternalLink, Copy, FileText } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminBloxofficeReport() {
  const reportDate = "March 6, 2026";

  const handleCopyReport = () => {
    const reportText = document.getElementById('report-content')?.innerText;
    if (reportText) {
      navigator.clipboard.writeText(reportText);
      alert('Report copied to clipboard');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="border-b border-zinc-800 bg-black">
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
                  <FileText className="w-6 h-6 text-red-500" />
                  BLOXoffice Integration Issue Report
                </h1>
                <p className="text-zinc-500 text-sm mt-1">For BLOXoffice Development Team — {reportDate}</p>
              </div>
            </div>
            <Button onClick={handleCopyReport} variant="outline" className="border-zinc-700 text-zinc-300">
              <Copy className="w-4 h-4 mr-2" />
              Copy Report
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12" id="report-content">
        {/* Executive Summary */}
        <Card className="bg-zinc-900 border-zinc-800 mb-8">
          <CardHeader>
            <CardTitle className="text-white font-light">Executive Summary</CardTitle>
          </CardHeader>
          <CardContent className="text-zinc-300 text-sm space-y-3 leading-relaxed">
            <p>
              The BLOXoffice Filmmaker Management Platform (filmmaker website template) integrates with 
              BLOXoffice backend services for revenue analytics, merchandise sync, ticket purchasing, and 
              platform opt-out functionality. During beta testing prior to template rollout to additional 
              filmmakers, we identified <strong className="text-red-400">3 critical API integration failures</strong> that 
              prevent core functionality from operating.
            </p>
            <p>
              This report documents each issue, the expected API behavior, the actual response received, 
              and proposed solutions for the BLOXoffice development team.
            </p>
          </CardContent>
        </Card>

        {/* Issue 1 */}
        <Card className="bg-zinc-900 border-zinc-800 mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white font-light flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                Issue #1: Revenue Analytics — 403 Forbidden
              </CardTitle>
              <Badge className="bg-red-500/20 text-red-300 border-red-500/30">Critical</Badge>
            </div>
          </CardHeader>
          <CardContent className="text-sm space-y-4">
            <div>
              <h4 className="text-white font-medium mb-2">Affected Endpoint</h4>
              <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 overflow-x-auto">
POST https://bloxoffice.net/functions/getFilmmakerAnalytics
              </pre>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Request Details</h4>
              <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-300 overflow-x-auto">{`Headers:
  Content-Type: application/json
  Authorization: Bearer {BLOXOFFICE_API_KEY}

Body:
  { "period": "30d", "include_revenue": true }`}</pre>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Actual Response</h4>
              <pre className="bg-red-950/30 border border-red-800/30 rounded-lg p-3 text-red-300 overflow-x-auto">
HTTP 403 Forbidden
              </pre>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Expected Behavior</h4>
              <p className="text-zinc-400">
                The endpoint should return a JSON object containing revenue metrics (totalRevenue, netRevenue, 
                totalSales, revenueOverTime, revenueByType, salesByType, payoutHistory) as documented in the 
                integration specification.
              </p>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Impact</h4>
              <p className="text-zinc-400">
                The Revenue Analytics dashboard (/AdminRevenueAnalytics) and the Revenue Overview section of 
                the Waterfall Management page (/AdminWaterfall) both depend on this endpoint. Both currently 
                show error states. We've implemented graceful fallbacks showing $0 placeholder values, but 
                filmmakers cannot see their actual earnings.
              </p>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h4 className="text-blue-300 font-medium mb-2">Proposed Solutions</h4>
              <ol className="text-zinc-400 space-y-2 ml-4 list-decimal">
                <li>Verify the <code className="text-green-400">getFilmmakerAnalytics</code> endpoint is deployed and accessible on the BLOXoffice production server.</li>
                <li>Check that the filmmaker's API key has the <code className="text-green-400">analytics:read</code> permission scope (or equivalent).</li>
                <li>If the endpoint is not yet implemented, return a structured response like <code className="text-green-400">{`{"error": "not_implemented", "message": "Analytics endpoint coming soon"}`}</code> with HTTP 501, so the filmmaker platform can display a clear message instead of a generic 403.</li>
                <li>Consider implementing a minimal version that returns <code className="text-green-400">{`{"totalRevenue": 0, "totalSales": 0}`}</code> as a stub to unblock filmmaker dashboards.</li>
              </ol>
            </div>
          </CardContent>
        </Card>

        {/* Issue 2 */}
        <Card className="bg-zinc-900 border-zinc-800 mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white font-light flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                Issue #2: Opt-Out Notice — 502 Bad Gateway
              </CardTitle>
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">High</Badge>
            </div>
          </CardHeader>
          <CardContent className="text-sm space-y-4">
            <div>
              <h4 className="text-white font-medium mb-2">Affected Endpoint</h4>
              <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 overflow-x-auto">
POST https://bloxoffice.net/functions/receiveOptOutNotice
              </pre>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Request Details</h4>
              <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-300 overflow-x-auto">{`Headers:
  Content-Type: application/json
  Authorization: Bearer {BLOXOFFICE_API_KEY}

Body:
  {
    "filmmaker_email": "filmmaker@example.com",
    "filmmaker_name": "Filmmaker Name",
    "film_title": "Film Title",
    "managed_channels": [...],
    "opt_out_date": "2026-03-06T...",
    "reason": "Filmmaker-initiated platform exit"
  }`}</pre>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Actual Response</h4>
              <pre className="bg-red-950/30 border border-red-800/30 rounded-lg p-3 text-red-300 overflow-x-auto">
HTTP 502 Bad Gateway
              </pre>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Expected Behavior</h4>
              <p className="text-zinc-400">
                The endpoint should accept the opt-out notice and trigger the BLOXoffice transition workflow 
                (create support ticket, flag managed channels, send confirmation, initiate contract review).
              </p>
            </div>

            <div>
              <h4 className="text-white font-medium mb-2">Current Workaround</h4>
              <p className="text-zinc-400">
                We've implemented an email-based fallback. When the API returns 502/404/timeout, the filmmaker 
                platform sends an email to the filmmaker with opt-out details, instructing them to forward it 
                to BLOXoffice support. This is functional but not ideal.
              </p>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h4 className="text-blue-300 font-medium mb-2">Proposed Solutions</h4>
              <ol className="text-zinc-400 space-y-2 ml-4 list-decimal">
                <li>Deploy the <code className="text-green-400">receiveOptOutNotice</code> function on BLOXoffice production. The 502 suggests the function doesn't exist or isn't deployed.</li>
                <li>Implement the function to: (a) Create an internal support ticket, (b) Send confirmation emails, (c) Return a success response with a ticket/reference number.</li>
                <li>If implementation is deferred, return HTTP 501 with a message body so the filmmaker platform can display a clear "coming soon" message.</li>
              </ol>
            </div>
          </CardContent>
        </Card>

        {/* Issue 3 */}
        <Card className="bg-zinc-900 border-zinc-800 mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white font-light flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                Issue #3: Waterfall Revenue API — Same as Issue #1
              </CardTitle>
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">High</Badge>
            </div>
          </CardHeader>
          <CardContent className="text-sm space-y-4">
            <p className="text-zinc-400">
              The Waterfall & Rights Management page (/AdminWaterfall) also calls the 
              <code className="text-green-400 mx-1">getFilmmakerAnalytics</code> endpoint to display the 
              Revenue Overview section (Total Revenue from BLOXoffice). This is the same root cause as Issue #1.
            </p>
            <p className="text-zinc-400">
              Additionally, the BLOXoffice Integration Documentation (/AdminBloxofficeIntegration) specifies a 
              separate endpoint for detailed waterfall revenue:
            </p>
            <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 overflow-x-auto">
POST https://bloxoffice.net/functions/getWaterfallRevenue
            </pre>
            <p className="text-zinc-400">
              This endpoint is documented as "Medium Priority" but would be valuable for per-channel revenue 
              attribution in the waterfall payment calculation workflow.
            </p>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h4 className="text-blue-300 font-medium mb-2">Proposed Solution</h4>
              <p className="text-zinc-400">
                Resolving Issue #1 (getFilmmakerAnalytics) will fix this as well. The getWaterfallRevenue 
                endpoint can be implemented later as a separate enhancement for more granular revenue attribution.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card className="bg-zinc-900 border-zinc-800 mb-6">
          <CardHeader>
            <CardTitle className="text-white font-light flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              General Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-3 text-zinc-400">
            <div className="space-y-3">
              <p><strong className="text-white">1. Consistent Error Responses:</strong> All BLOXoffice API endpoints should return structured JSON error responses with a consistent format, e.g. <code className="text-green-400">{`{"error": "code", "message": "human-readable"}`}</code>. This allows filmmaker platforms to display meaningful messages instead of generic HTTP errors.</p>
              <p><strong className="text-white">2. API Status Endpoint:</strong> Consider implementing a <code className="text-green-400">GET /functions/apiStatus</code> health check endpoint that returns which endpoints are available. The filmmaker diagnostic tool (/AdminBloxofficeTest) could use this to provide better troubleshooting.</p>
              <p><strong className="text-white">3. Stub Endpoints for Unimplemented Features:</strong> For endpoints that are documented but not yet built, deploy stubs that return HTTP 501 with a clear message. This prevents confusing 502/404 errors and lets the filmmaker platform show appropriate UI.</p>
              <p><strong className="text-white">4. Rate Limiting Headers:</strong> Include rate limit headers (X-RateLimit-Remaining, X-RateLimit-Reset) in responses so filmmaker platforms can implement backoff without hitting limits.</p>
              <p><strong className="text-white">5. API Versioning:</strong> As the template rolls out to more filmmakers, consider versioning the API (e.g., /v1/functions/...) to allow backward-compatible changes.</p>
            </div>
          </CardContent>
        </Card>

        {/* Working Endpoints */}
        <Card className="bg-zinc-900 border-zinc-800 mb-6">
          <CardHeader>
            <CardTitle className="text-white font-light flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              Confirmed Working Endpoints
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 text-zinc-400">
            <p>The following BLOXoffice endpoints are functioning correctly:</p>
            <div className="space-y-2 mt-3">
              <div className="flex items-center gap-2 p-2 bg-green-900/10 rounded">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <code className="text-green-400">POST initiateFilmmakerCheckout</code>
                <span className="text-zinc-500 text-xs ml-auto">Ticket purchasing</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-green-900/10 rounded">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <code className="text-green-400">POST getBloxofficeTicketData</code>
                <span className="text-zinc-500 text-xs ml-auto">Ticket type & pricing</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-green-900/10 rounded">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <code className="text-green-400">POST validateTicket</code>
                <span className="text-zinc-500 text-xs ml-auto">Ticket validation & streaming</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6 text-center text-sm text-zinc-500">
            <p>Report generated: {reportDate}</p>
            <p className="mt-1">Filmmaker Platform Version: BLOXoffice Template v1.0 (Beta)</p>
            <p className="mt-1">For questions about this report, contact the filmmaker platform development team.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}