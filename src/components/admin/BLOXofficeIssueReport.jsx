import React from 'react';
import { CheckCircle2, Copy, Zap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function BLOXofficeIssueReport() {
  const reportDate = "March 6, 2026";
  const lastUpdated = "March 6, 2026";

  const handleCopyReport = () => {
    const el = document.getElementById('issue-report-content');
    if (el) {
      navigator.clipboard.writeText(el.innerText);
      alert('Report copied to clipboard');
    }
  };

  return (
    <div id="issue-report-content">
      <div className="flex justify-end mb-4">
        <Button onClick={handleCopyReport} variant="outline" size="sm" className="border-zinc-700 text-zinc-300">
          <Copy className="w-4 h-4 mr-2" />
          Copy Report
        </Button>
      </div>

      {/* Executive Summary */}
      <Card className="bg-zinc-900 border-zinc-800 mb-8">
        <CardHeader>
          <CardTitle className="text-white font-light">Executive Summary</CardTitle>
        </CardHeader>
        <CardContent className="text-zinc-300 text-sm space-y-3 leading-relaxed">
          <p>
            Initial report generated: {reportDate} · Last updated: {lastUpdated}
          </p>
          <p>
            The BLOXoffice Filmmaker Management Platform integrates with BLOXoffice backend services for 
            revenue analytics, merchandise sync, ticket purchasing, and platform opt-out functionality. 
            During beta testing, we identified 3 API integration issues. 
            <strong className="text-green-400"> All 3 issues have been resolved by the BLOXoffice team.</strong>
          </p>
        </CardContent>
      </Card>

      {/* Issue 1 — RESOLVED */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white font-light flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              Issue #1: Revenue Analytics — 403 Forbidden
            </CardTitle>
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              RESOLVED
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm space-y-4">
          <div>
            <h4 className="text-white font-medium mb-2">Confirmed Endpoint</h4>
            <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 overflow-x-auto">
POST https://bloxoffice.net/functions/getFilmmakerAnalytics
Authorization: Bearer {'{BLOXOFFICE_API_KEY}'} (or X-API-Key)
            </pre>
          </div>

          <div>
            <h4 className="text-white font-medium mb-2">Root Cause (Confirmed by BLOXoffice)</h4>
            <p className="text-zinc-400">
              The function was searching <code className="text-green-400">FilmmakerAPIKey</code> by <code className="text-green-400">api_key: rawKey</code> — 
              but raw keys are never stored, only SHA-256 hashes. The filter always returned 0 results → 403.
            </p>
          </div>

          <div>
            <h4 className="text-white font-medium mb-2">BLOXoffice Fix Applied</h4>
            <ul className="text-zinc-400 space-y-2 ml-4 list-disc">
              <li>Added <code className="text-green-400">hashAPIKey()</code> function — now searches by <code className="text-green-400">key_hash</code> (matching how <code className="text-green-400">generateFilmmakerAPIKey</code> stores keys)</li>
              <li>Added CORS headers for cross-origin requests</li>
              <li>Support for both <code className="text-green-400">Authorization: Bearer</code> and <code className="text-green-400">X-API-Key</code> header formats</li>
              <li>Compatibility with our <code className="text-green-400">period</code> parameter name (in addition to BLOXoffice's <code className="text-green-400">date_range</code>)</li>
              <li>Aliased response fields for our compatibility: <code className="text-green-400">totalRevenue, netRevenue, totalSales, revenueByType, revenueOverTime, payoutHistory</code></li>
            </ul>
          </div>

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
            <h4 className="text-green-300 font-medium mb-2">Our Side: No Changes Needed</h4>
            <p className="text-zinc-400">
              Our <code className="text-green-400">getRevenueAnalytics</code> function already uses the correct 
              endpoint, Bearer auth, <code className="text-green-400">period</code> parameter, and reads the aliased response fields. 
              Content-Type validation (added in Batch 1) provides extra safety. Revenue dashboard should now auto-populate with real data.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Issue 2 — RESOLVED */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white font-light flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              Issue #2: Opt-Out Notice — 502 Bad Gateway
            </CardTitle>
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              RESOLVED
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm space-y-4">
          <div>
            <h4 className="text-white font-medium mb-2">Confirmed Endpoint</h4>
            <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 overflow-x-auto">
POST https://bloxoffice.net/functions/receiveOptOutNotice
Authorization: Bearer {'{BLOXOFFICE_API_KEY}'}
            </pre>
          </div>

          <div>
            <h4 className="text-white font-medium mb-2">Root Cause (Confirmed by BLOXoffice)</h4>
            <p className="text-zinc-400">
              Our app calls <code className="text-green-400">receiveOptOutNotice</code> but BLOXoffice's function was named 
              <code className="text-green-400"> receiveFilmmakerOptOut</code>. The endpoint simply didn't exist → 502.
            </p>
          </div>

          <div>
            <h4 className="text-white font-medium mb-2">BLOXoffice Fix Applied</h4>
            <ul className="text-zinc-400 space-y-2 ml-4 list-disc">
              <li>Created <code className="text-green-400">functions/receiveOptOutNotice.js</code> that accepts our request format (<code className="text-green-400">filmmaker_email, film_title, managed_channels</code>)</li>
              <li>Translates our payload to match BLOXoffice internal opt-out logic</li>
              <li>Includes movie lookup by title, admin email notification, and audit logging</li>
            </ul>
          </div>

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
            <h4 className="text-green-300 font-medium mb-2">Our Side: No Changes Needed</h4>
            <p className="text-zinc-400">
              Our <code className="text-green-400">sendBloxofficeOptOut</code> function already calls the correct endpoint 
              with the correct payload format. The email fallback will now be bypassed since the API responds successfully. 
              The function's API-first + fallback pattern works exactly as designed.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Issue 3 — RESOLVED */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white font-light flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              Issue #3: Waterfall Revenue — Depended on #1
            </CardTitle>
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              RESOLVED
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm space-y-4">
          <p className="text-zinc-400">
            Same root cause as Issue #1 (API key hash mismatch). Resolved by the same fix to <code className="text-green-400">getFilmmakerAnalytics</code>. 
            The Waterfall Revenue Overview section now receives data from the working endpoint.
          </p>
        </CardContent>
      </Card>

      {/* New: apiStatus endpoint */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white font-light flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              New: API Status Health Check Endpoint
            </CardTitle>
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
              NEW
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm space-y-4">
          <div>
            <h4 className="text-white font-medium mb-2">Endpoint</h4>
            <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 overflow-x-auto">
GET/POST https://bloxoffice.net/functions/apiStatus
No authentication required
            </pre>
          </div>
          <p className="text-zinc-400">
            Returns a full directory of all available BLOXoffice API endpoints with their auth requirements, 
            request formats, and current status. Our diagnostic tool (<code className="text-green-400">/AdminBloxofficeTest</code>) 
            has been updated to call this endpoint first for accurate health checks.
          </p>
        </CardContent>
      </Card>

      {/* Confirmed Working */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            All Confirmed Working Endpoints
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2 text-zinc-400">
          <div className="space-y-2 mt-1">
            {[
              { name: 'POST getFilmmakerAnalytics', desc: 'Revenue analytics (FIXED)' },
              { name: 'POST receiveOptOutNotice', desc: 'Opt-out workflow (NEW)' },
              { name: 'GET/POST apiStatus', desc: 'API health check (NEW)' },
              { name: 'POST initiateFilmmakerCheckout', desc: 'Ticket purchasing' },
              { name: 'POST getMovieDataAPI', desc: 'Movie & ticket data' },
              { name: 'POST validateSoftTicket', desc: 'Ticket validation & streaming' },
              { name: 'POST registerExternalTicketPurchase', desc: 'Stripe webhook sync' },
            ].map(ep => (
              <div key={ep.name} className="flex items-center gap-2 p-2 bg-green-900/10 rounded">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                <code className="text-green-400 text-xs">{ep.name}</code>
                <span className="text-zinc-500 text-xs ml-auto">{ep.desc}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations — Updated */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            Recommendations Status
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-3 text-zinc-400">
          <p><strong className="text-white">1. Consistent Error Responses</strong> — <span className="text-green-400">Implemented.</span> BLOXoffice now returns structured JSON errors.</p>
          <p><strong className="text-white">2. Stub Endpoints</strong> — <span className="text-green-400">Implemented.</span> Renamed endpoint issue resolved with dedicated function.</p>
          <p><strong className="text-white">3. API Status Endpoint</strong> — <span className="text-green-400">Implemented.</span> <code className="text-green-400">GET/POST /functions/apiStatus</code> now live.</p>
          <p><strong className="text-white">4. Dual Auth Headers</strong> — <span className="text-green-400">Implemented.</span> getFilmmakerAnalytics accepts both Bearer and X-API-Key.</p>
          <p><strong className="text-white">5. Parameter Compatibility</strong> — <span className="text-green-400">Implemented.</span> Accepts both <code className="text-green-400">period</code> and <code className="text-green-400">date_range</code>.</p>
          <p><strong className="text-white">6. Rate Limiting & Versioning</strong> — Noted for long-term API strategy.</p>
        </CardContent>
      </Card>

      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="p-6 text-center text-sm text-zinc-500">
          <p>Initial report: {reportDate} · Last updated: {lastUpdated}</p>
          <p className="mt-1 text-green-400 font-medium">All 3 original issues RESOLVED ✓</p>
          <p className="mt-1">Filmmaker Platform Version: BLOXoffice Template v1.0 (Beta)</p>
        </CardContent>
      </Card>
    </div>
  );
}