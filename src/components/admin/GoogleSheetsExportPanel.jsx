// WHAT: UI panel for exporting financial data to Google Sheets
// WHY: Gives filmmaker one-click access to export waterfall, merch sales, and ticket logs
//      Each export creates a new Google Sheet in the authorized account

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileSpreadsheet, Loader2, ExternalLink, CheckCircle2, AlertCircle } from 'lucide-react';

function ExportButton({ label, description, functionName, icon: Icon }) {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [result, setResult] = useState(null);

  const handleExport = async () => {
    setStatus('loading');
    setResult(null);
    try {
      const res = await base44.functions.invoke(functionName, {});
      if (res.data?.success) {
        setStatus('success');
        setResult(res.data);
      } else {
        setStatus('error');
        setResult({ error: res.data?.error || 'Export failed' });
      }
    } catch (err) {
      setStatus('error');
      setResult({ error: err.message });
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {Icon && <Icon className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />}
          <div>
            <p className="text-white text-sm font-medium">{label}</p>
            <p className="text-zinc-500 text-xs mt-0.5">{description}</p>
          </div>
        </div>
        <Button
          onClick={handleExport}
          disabled={status === 'loading'}
          size="sm"
          className="bg-green-700 hover:bg-green-600 text-white flex-shrink-0"
        >
          {status === 'loading' ? (
            <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Exporting...</>
          ) : (
            <><FileSpreadsheet className="w-3 h-3 mr-1" /> Export</>
          )}
        </Button>
      </div>

      {/* WHAT: Show success with a direct link to the created spreadsheet */}
      {status === 'success' && result?.spreadsheet_url && (
        <div className="flex items-center gap-2 bg-green-900/30 border border-green-700/40 rounded-md px-3 py-2">
          <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
          <span className="text-green-300 text-xs flex-1">
            {result.message || 'Export successful'}
          </span>
          <a
            href={result.spreadsheet_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-green-400 hover:text-green-200 text-xs font-medium"
          >
            Open Sheet <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* WHAT: Show error message if export failed */}
      {status === 'error' && (
        <div className="flex items-center gap-2 bg-red-900/30 border border-red-700/40 rounded-md px-3 py-2">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span className="text-red-300 text-xs">{result?.error || 'Export failed'}</span>
        </div>
      )}
    </div>
  );
}

export default function GoogleSheetsExportPanel() {
  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-white font-light flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-green-400" />
          Export to Google Sheets
        </CardTitle>
        <p className="text-zinc-500 text-sm">
          Each export creates a new Google Sheet in your authorized Google account.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <ExportButton
          label="Waterfall & Revenue Report"
          description="All waterfall tiers, obligations, amounts paid, and recoupment status"
          functionName="exportWaterfallToSheets"
          icon={FileSpreadsheet}
        />
        <ExportButton
          label="Ticket Sales Log"
          description="All ticket transactions — type (ForeverVision, One-Time, etc.), source (Stripe/BLOXoffice), buyer, amounts"
          functionName="syncTicketSalesToSheets"
          icon={FileSpreadsheet}
        />
        <ExportButton
          label="Merchandise Sales Master Sheet"
          description="All merch orders from Stripe, Shopify, and BLOXoffice with fulfillment status"
          functionName="syncMerchandiseSalesToSheets"
          icon={FileSpreadsheet}
        />
      </CardContent>
    </Card>
  );
}