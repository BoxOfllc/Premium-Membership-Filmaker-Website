import React from 'react';
import { AlertTriangle, CheckCircle2, Copy, Clock, Wrench } from 'lucide-react';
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
            During beta testing, we identified <strong className="text-red-400">3 API integration issues</strong>.
          </p>
        </CardContent>
      </Card>

      {/* Issue 1 — Updated with BLOXoffice response */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white font-light flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Issue #1: Revenue Analytics — 403 Forbidden
            </CardTitle>
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">
              <Wrench className="w-3 h-3 mr-1" />
              Fix In Progress (BLOXoffice)
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm space-y-4">
          <div>
            <h4 className="text-white font-medium mb-2">Confirmed Endpoint</h4>
            <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 overflow-x-auto">
POST https://bloxoffice.net/functions/getFilmmakerAnalytics
Authorization: Bearer {'{BLOXOFFICE_API_KEY}'}
            </pre>
          </div>

          <div>
            <h4 className="text-white font-medium mb-2">Root Cause (from BLOXoffice team)</h4>
            <p className="text-zinc-400">
              The BLOXoffice team confirmed that the endpoint URL and auth method (Bearer token) are correct. 
              Diagnostic tests show the endpoint returns HTTP 200 but serves HTML instead of JSON, indicating 
              the web server is serving the frontend SPA for unhandled routes rather than executing the backend function. 
              The API key is valid (confirmed: exists, 42 chars, valid prefix) but the function itself isn't correctly 
              validating it or may not be properly routing to the backend handler.
            </p>
          </div>

          <div>
            <h4 className="text-white font-medium mb-2">BLOXoffice Proposed Fix</h4>
            <ul className="text-zinc-400 space-y-2 ml-4 list-disc">
              <li>Implement/correct the <code className="text-green-400">getFilmmakerAnalytics</code> backend function to properly validate the API key and return JSON analytics data</li>
              <li>Add <code className="text-green-400">analytics:read</code> permission check for the filmmaker's API key</li>
              <li>Ensure proper JSON response format matching the documented schema</li>
            </ul>
          </div>

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
            <h4 className="text-green-300 font-medium mb-2">Our Side: No Changes Needed</h4>
            <p className="text-zinc-400">
              Our <code className="text-green-400">getRevenueAnalytics</code> function already uses the correct 
              endpoint URL and Bearer auth. The AdminRevenueAnalytics page has graceful fallback showing $0 
              placeholders when the API is unavailable. Once BLOXoffice deploys their fix, our dashboard will 
              auto-populate with real data.
            </p>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
            <h4 className="text-amber-300 font-medium mb-2">Important Note: HTML Response Issue</h4>
            <p className="text-zinc-400">
              Our <code className="text-green-400">getRevenueAnalytics</code> function currently checks <code className="text-green-400">response.ok</code> 
              and then calls <code className="text-green-400">response.json()</code>. If BLOXoffice returns HTML with a 200 status 
              (SPA fallback), <code className="text-green-400">response.json()</code> will throw a parse error. We should add 
              Content-Type validation before parsing. <strong className="text-white">This is a minor improvement we should make.</strong>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Issue 2 — Updated */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white font-light flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Issue #2: Opt-Out Notice — 502 → 500
            </CardTitle>
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">
              <Wrench className="w-3 h-3 mr-1" />
              Fix In Progress (BLOXoffice)
            </Badge>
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
            <h4 className="text-white font-medium mb-2">Updated Status</h4>
            <p className="text-zinc-400">
              Originally returned 502 Bad Gateway. After BLOXoffice initial work, now returns 500 Internal Server Error, 
              indicating the function exists but has a runtime error. BLOXoffice team plans to implement the full function 
              with support ticket creation and confirmation emails.
            </p>
          </div>

          <div>
            <h4 className="text-white font-medium mb-2">Integration Requirement: Contract Manager</h4>
            <p className="text-zinc-400">
              The opt-out workflow should integrate with the BLOXoffice Contract Manager 
              (<code className="text-green-400">bloxoffice.net/AdminContractManager</code>). When a filmmaker sends an opt-out notice, 
              it should trigger a contract review in the Contract Manager module, flagging all active contracts for that filmmaker.
            </p>
          </div>

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
            <h4 className="text-green-300 font-medium mb-2">Our Side: Fallback Working</h4>
            <p className="text-zinc-400">
              Our <code className="text-green-400">sendBloxofficeOptOut</code> function gracefully falls back to email-based 
              opt-out when the API fails. Once BLOXoffice deploys the endpoint, our function will automatically use the API 
              path instead.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Issue 3 */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white font-light flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-zinc-400" />
              Issue #3: Waterfall Revenue — Depends on #1
            </CardTitle>
            <Badge className="bg-zinc-500/20 text-zinc-300 border-zinc-500/30">
              <Clock className="w-3 h-3 mr-1" />
              Blocked by #1
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm space-y-4">
          <p className="text-zinc-400">
            Same root cause as Issue #1. Will be resolved when BLOXoffice fixes the <code className="text-green-400">getFilmmakerAnalytics</code> endpoint.
          </p>
        </CardContent>
      </Card>

      {/* Confirmed Working */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            Confirmed Working Endpoints
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2 text-zinc-400">
          <div className="space-y-2 mt-1">
            {[
              { name: 'POST initiateFilmmakerCheckout', desc: 'Ticket purchasing' },
              { name: 'POST getBloxofficeTicketData', desc: 'Ticket type & pricing' },
              { name: 'POST validateTicket', desc: 'Ticket validation & streaming' },
            ].map(ep => (
              <div key={ep.name} className="flex items-center gap-2 p-2 bg-green-900/10 rounded">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <code className="text-green-400">{ep.name}</code>
                <span className="text-zinc-500 text-xs ml-auto">{ep.desc}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* General Recs */}
      <Card className="bg-zinc-900 border-zinc-800 mb-6">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            General Recommendations (Acknowledged by BLOXoffice)
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-3 text-zinc-400">
          <p><strong className="text-white">1. Consistent Error Responses</strong> — Agreed. BLOXoffice will implement structured JSON errors.</p>
          <p><strong className="text-white">2. Stub Endpoints</strong> — Agreed. Unimplemented functions will return HTTP 501 with message body.</p>
          <p><strong className="text-white">3. API Status Endpoint</strong> — Noted as future enhancement.</p>
          <p><strong className="text-white">4. Rate Limiting & Versioning</strong> — Noted for long-term API strategy.</p>
        </CardContent>
      </Card>

      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="p-6 text-center text-sm text-zinc-500">
          <p>Initial report: {reportDate} · Last updated: {lastUpdated}</p>
          <p className="mt-1">Filmmaker Platform Version: BLOXoffice Template v1.0 (Beta)</p>
        </CardContent>
      </Card>
    </div>
  );
}