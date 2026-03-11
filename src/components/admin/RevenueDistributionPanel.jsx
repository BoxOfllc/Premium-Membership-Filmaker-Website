// WHAT: Admin UI for triggering revenue distribution and viewing distribution history
// WHY: Provides the admin with a one-click way to process undistributed transactions
//      against waterfall tiers, plus a full audit trail of past distributions

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DollarSign, Play, Loader2, CheckCircle2,
  AlertCircle, RefreshCw, ArrowDown
} from 'lucide-react';

export default function RevenueDistributionPanel() {
  const [isRunning, setIsRunning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [syncResult, setSyncResult] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const queryClient = useQueryClient();

  // WHAT: Fetch undistributed transactions count
  const { data: undistributed = [] } = useQuery({
    queryKey: ['undistributedTransactions'],
    queryFn: () => base44.entities.Transaction.filter({ is_distributed: false })
  });

  // WHAT: Fetch distribution history
  const { data: distributionLogs = [] } = useQuery({
    queryKey: ['distributionLogs'],
    queryFn: () => base44.entities.RevenueDistributionLog.list('-created_date', 50)
  });

  // WHAT: Fetch waterfall tiers for progress display
  const { data: tiers = [] } = useQuery({
    queryKey: ['waterfallTiers'],
    queryFn: () => base44.entities.WaterfallTier.list('tier_order')
  });

  // WHAT: Run the distributeRevenue function
  const handleDistribute = async () => {
    setIsRunning(true);
    setLastResult(null);
    try {
      const response = await base44.functions.invoke('distributeRevenue', {});
      setLastResult(response.data);
      // Refresh all related data after distribution
      queryClient.invalidateQueries({ queryKey: ['undistributedTransactions'] });
      queryClient.invalidateQueries({ queryKey: ['distributionLogs'] });
      queryClient.invalidateQueries({ queryKey: ['waterfallTiers'] });
    } catch (err) {
      setLastResult({ success: false, error: err.message });
    } finally {
      setIsRunning(false);
    }
  };

  // WHAT: Run the syncTransactionsFromBLOXoffice function
  const handleSync = async () => {
    setIsSyncing(true);
    setSyncResult(null);
    try {
      const response = await base44.functions.invoke('syncTransactionsFromBLOXoffice', {});
      setSyncResult(response.data);
      queryClient.invalidateQueries({ queryKey: ['undistributedTransactions'] });
    } catch (err) {
      setSyncResult({ success: false, error: err.message });
    } finally {
      setIsSyncing(false);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

  const totalDistributed = distributionLogs.reduce((sum, l) => sum + (l.amount_attributed || 0), 0);
  const tiersRecouped = tiers.filter(t => t.is_recouped).length;

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        <Button
          onClick={handleDistribute}
          disabled={isRunning || undistributed.length === 0}
          className="bg-green-600 hover:bg-green-700"
        >
          {isRunning ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
          ) : (
            <><Play className="w-4 h-4 mr-2" /> Run Revenue Distribution</>
          )}
        </Button>

        <Button
          onClick={handleSync}
          disabled={isSyncing}
          variant="outline"
          className="border-zinc-700 text-zinc-300"
        >
          {isSyncing ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Syncing...</>
          ) : (
            <><RefreshCw className="w-4 h-4 mr-2" /> Sync from BLOXoffice</>
          )}
        </Button>
      </div>

      {/* Sync Result */}
      {syncResult && (
        <Card className={`border ${syncResult.bloxoffice_line_items_available === false ? 'bg-blue-900/20 border-blue-500/30' : 'bg-zinc-900 border-zinc-800'}`}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${syncResult.bloxoffice_line_items_available === false ? 'text-blue-400' : 'text-green-400'}`} />
              <div>
                <p className={`text-sm font-medium ${syncResult.bloxoffice_line_items_available === false ? 'text-blue-300' : 'text-green-300'}`}>
                  {syncResult.message}
                </p>
                {syncResult.next_action && (
                  <p className="text-xs text-zinc-500 mt-1">{syncResult.next_action}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Distribution Result */}
      {lastResult && (
        <Card className={`border ${lastResult.success ? 'bg-green-900/20 border-green-500/30' : 'bg-red-900/20 border-red-500/30'}`}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              {lastResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <p className={`text-sm font-medium ${lastResult.success ? 'text-green-300' : 'text-red-300'}`}>
                  {lastResult.message || lastResult.error}
                </p>
                {lastResult.newly_recouped_tiers?.length > 0 && (
                  <p className="text-sm text-green-400 mt-2 font-medium">
                    🎉 Newly recouped: {lastResult.newly_recouped_tiers.join(', ')}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Undistributed Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-white">{undistributed.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Total Distributed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-green-400">{formatCurrency(totalDistributed)}</div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Tiers Recouped
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-white">
              {tiersRecouped} / {tiers.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tier Progress */}
      {tiers.length > 0 && (
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white font-light">Tier Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tiers.map((tier) => {
              const percent = tier.total_amount ? ((tier.amount_paid || 0) / tier.total_amount) * 100 : 0;
              return (
                <div key={tier.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-zinc-300 flex items-center gap-2">
                      <Badge variant="outline" className="border-zinc-700 text-zinc-500 text-xs">
                        #{tier.tier_order}
                      </Badge>
                      {tier.tier_name}
                      {tier.is_recouped && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                      )}
                    </span>
                    <span className="text-zinc-500">
                      {formatCurrency(tier.amount_paid)} / {formatCurrency(tier.total_amount)}
                    </span>
                  </div>
                  <Progress value={Math.min(percent, 100)} className="h-2" />
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Distribution History */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white font-light">Distribution History</CardTitle>
        </CardHeader>
        <CardContent>
          {distributionLogs.length === 0 ? (
            <div className="text-center py-8">
              <ArrowDown className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500">No distributions recorded yet</p>
              <p className="text-xs text-zinc-600 mt-1">Run Revenue Distribution to attribute transactions to waterfall tiers</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500 text-left">
                    <th className="pb-2 pr-4">Date</th>
                    <th className="pb-2 pr-4">Transaction</th>
                    <th className="pb-2 pr-4">Gross</th>
                    <th className="pb-2 pr-4">Filmmaker Share</th>
                    <th className="pb-2 pr-4">Tier</th>
                    <th className="pb-2">Attributed</th>
                  </tr>
                </thead>
                <tbody>
                  {distributionLogs.slice(0, 20).map((log) => (
                    <tr key={log.id} className="border-b border-zinc-800/50">
                      <td className="py-2 pr-4 text-zinc-400">
                        {log.transaction_date ? new Date(log.transaction_date).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-2 pr-4 text-zinc-400 font-mono text-xs">
                        {(log.transaction_id || '').substring(0, 16)}...
                      </td>
                      <td className="py-2 pr-4 text-zinc-300">{formatCurrency(log.gross_amount)}</td>
                      <td className="py-2 pr-4 text-zinc-300">{formatCurrency(log.filmmaker_share)}</td>
                      <td className="py-2 pr-4 text-zinc-300">{log.tier_name}</td>
                      <td className="py-2 text-green-400 font-medium">{formatCurrency(log.amount_attributed)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}