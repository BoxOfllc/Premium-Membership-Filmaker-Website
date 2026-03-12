// WHAT: Displays all saved publicist assets with sync status indicators
// WHY: Filmmakers need to see their saved content history and know what's been synced to BLOXoffice

import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText, Share2, Sparkles, Mail, Copy, Trash2,
  CloudUpload, CheckCircle2, AlertCircle, Clock
} from 'lucide-react';
import moment from 'moment';

// WHAT: Map asset types to display icons
const TYPE_ICONS = {
  press_release: FileText,
  social_media: Share2,
  taglines: Sparkles,
  email: Mail,
  festival: FileText,
  custom: Sparkles,
  epk_section: FileText
};

// WHAT: Map sync status to visual indicators
const SYNC_BADGES = {
  not_synced: { label: 'Local Only', variant: 'outline', icon: Clock },
  synced: { label: 'Synced', variant: 'default', icon: CheckCircle2 },
  sync_failed: { label: 'Sync Failed', variant: 'destructive', icon: AlertCircle },
  modified_locally: { label: 'Modified', variant: 'secondary', icon: AlertCircle }
};

export default function SavedAssetsPanel({ assets, onCopy, onDelete, onSelect, selectedIds, isLoading }) {
  if (isLoading) {
    return (
      <div className="text-center py-8">
        <p className="text-zinc-500 text-sm">Loading saved assets...</p>
      </div>
    );
  }

  if (!assets || assets.length === 0) {
    return (
      <div className="text-center py-8">
        <FileText className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
        <p className="text-zinc-500 text-sm">No saved assets yet</p>
        <p className="text-zinc-600 text-xs mt-1">Generate content above and click "Save Asset" to store it here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {assets.map(asset => {
        const Icon = TYPE_ICONS[asset.asset_type] || FileText;
        const syncInfo = SYNC_BADGES[asset.sync_status] || SYNC_BADGES.not_synced;
        const SyncIcon = syncInfo.icon;
        const isSelected = selectedIds?.includes(asset.id);
        const preview = asset.content?.replace(/<[^>]*>/g, '').substring(0, 120);

        return (
          <Card
            key={asset.id}
            className={`bg-zinc-800/50 border-zinc-700 hover:border-zinc-600 transition-all cursor-pointer ${
              isSelected ? 'ring-2 ring-purple-500/50 border-purple-500/30' : ''
            }`}
            onClick={() => onSelect?.(asset.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Icon className="w-4 h-4 text-zinc-400 mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-white truncate">{asset.title}</h4>
                    <Badge
                      variant={syncInfo.variant}
                      className="text-[10px] px-1.5 py-0 h-5 flex-shrink-0"
                    >
                      <SyncIcon className="w-3 h-3 mr-1" />
                      {syncInfo.label}
                    </Badge>
                    {asset.source === 'bloxoffice' && (
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-blue-500/50 text-blue-400">
                        BLOXoffice
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 line-clamp-2">{preview}...</p>
                  <p className="text-[10px] text-zinc-600 mt-1">
                    {moment(asset.created_date).fromNow()}
                    {asset.last_synced_at && ` · Synced ${moment(asset.last_synced_at).fromNow()}`}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-zinc-500 hover:text-white"
                    onClick={(e) => { e.stopPropagation(); onCopy?.(asset.content); }}
                    title="Copy content"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-zinc-500 hover:text-red-400"
                    onClick={(e) => { e.stopPropagation(); onDelete?.(asset.id); }}
                    title="Delete asset"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}