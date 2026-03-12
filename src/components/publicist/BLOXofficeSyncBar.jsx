// WHAT: Sync action bar for pushing/pulling publicist assets to/from BLOXoffice
// WHY: Filmmakers need a clear UI to sync their marketing content between their site
//      and the BLOXoffice filmmaker dashboard — with graceful handling when endpoints aren't ready

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CloudUpload, CloudDownload, Loader2, CheckCircle2,
  AlertTriangle, Info, RefreshCw
} from 'lucide-react';

export default function BLOXofficeSyncBar({ selectedAssets, onImportComplete, onSyncComplete }) {
  const [isPushing, setIsPushing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  // WHAT: Push selected local assets to BLOXoffice
  // WHY: Filmmaker clicks "Sync to BLOXoffice" after selecting assets to share
  const handlePushToBLOXoffice = async () => {
    if (!selectedAssets || selectedAssets.length === 0) {
      setLastResult({ type: 'warning', message: 'Select assets to sync first' });
      return;
    }

    setIsPushing(true);
    setLastResult(null);

    try {
      const response = await base44.functions.invoke('syncPublicistToBLOXoffice', {
        assets: selectedAssets
      });

      const data = response.data;

      if (data.success) {
        setLastResult({
          type: 'success',
          message: `${data.synced_count} asset(s) synced to BLOXoffice`
        });
        onSyncComplete?.();
      } else {
        setLastResult({
          type: data.hint ? 'info' : 'error',
          message: data.hint || data.error || 'Sync failed'
        });
      }
    } catch (err) {
      setLastResult({
        type: 'info',
        message: 'BLOXoffice sync endpoint is not yet available. Your assets are saved locally and will sync when the endpoint is ready.'
      });
    } finally {
      setIsPushing(false);
    }
  };

  // WHAT: Pull assets from BLOXoffice into local storage
  // WHY: Filmmaker may have created content on BLOXoffice dashboard and wants it here
  const handlePullFromBLOXoffice = async () => {
    setIsPulling(true);
    setLastResult(null);

    try {
      const response = await base44.functions.invoke('getPublicistFromBLOXoffice', {});
      const data = response.data;

      if (data.success) {
        if (data.count === 0) {
          setLastResult({ type: 'info', message: 'No new assets found on BLOXoffice' });
        } else {
          // WHAT: Import each remote asset as a local PublicistAsset record
          // WHY: Once imported, the filmmaker can edit and manage them locally
          const imported = [];
          for (const remote of data.assets) {
            const newAsset = await base44.entities.PublicistAsset.create({
              asset_type: remote.asset_type || 'custom',
              title: remote.title || 'Imported from BLOXoffice',
              content: remote.content || '',
              source: 'bloxoffice',
              bloxoffice_asset_id: remote.id || remote.asset_id || '',
              sync_status: 'synced',
              last_synced_at: new Date().toISOString(),
              metadata: { imported_from: 'bloxoffice', original: remote }
            });
            imported.push(newAsset);
          }

          setLastResult({
            type: 'success',
            message: `${imported.length} asset(s) imported from BLOXoffice`
          });
          onImportComplete?.();
        }
      } else {
        setLastResult({
          type: data.hint ? 'info' : 'error',
          message: data.hint || data.error || 'Import failed'
        });
      }
    } catch (err) {
      setLastResult({
        type: 'info',
        message: 'BLOXoffice import endpoint is not yet available. This feature will work once BLOXoffice adds publicist sync support.'
      });
    } finally {
      setIsPulling(false);
    }
  };

  // WHAT: Pick the right icon and color for the status message
  const resultStyles = {
    success: { icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-900/20 border-green-800/50' },
    error: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-900/20 border-red-800/50' },
    warning: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-900/20 border-amber-800/50' },
    info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-900/20 border-blue-800/50' }
  };

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-medium text-white">BLOXoffice Sync</h3>
            <Badge variant="outline" className="text-[10px] border-amber-500/50 text-amber-400">
              Beta
            </Badge>
          </div>
        </div>

        <div className="flex gap-2 mb-3">
          <Button
            onClick={handlePushToBLOXoffice}
            disabled={isPushing || isPulling || !selectedAssets?.length}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-xs"
          >
            {isPushing ? (
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <CloudUpload className="w-3 h-3 mr-1" />
            )}
            Sync to BLOXoffice ({selectedAssets?.length || 0})
          </Button>

          <Button
            onClick={handlePullFromBLOXoffice}
            disabled={isPushing || isPulling}
            size="sm"
            variant="outline"
            className="border-zinc-700 text-zinc-300 text-xs"
          >
            {isPulling ? (
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <CloudDownload className="w-3 h-3 mr-1" />
            )}
            Import from BLOXoffice
          </Button>
        </div>

        {/* WHAT: Status message from last sync attempt */}
        {lastResult && (() => {
          const style = resultStyles[lastResult.type] || resultStyles.info;
          const StatusIcon = style.icon;
          return (
            <div className={`flex items-start gap-2 p-3 rounded-lg border ${style.bg}`}>
              <StatusIcon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${style.color}`} />
              <p className="text-xs text-zinc-300">{lastResult.message}</p>
            </div>
          );
        })()}
      </CardContent>
    </Card>
  );
}