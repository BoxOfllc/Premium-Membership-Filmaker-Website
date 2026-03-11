// WHAT: Displays a drip campaign summary card with stats and action buttons
// WHY: Shows at-a-glance info about each campaign in the list view

import React from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Pause, Pencil, Trash2, Users, Mail, Clock } from 'lucide-react';

const statusColors = {
  active: 'bg-green-500/20 text-green-300 border-green-500/30',
  paused: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  archived: 'bg-zinc-700 text-zinc-400'
};

const triggerLabels = {
  new_fan: 'New Fan Signup',
  manual: 'Manual',
  tag_added: 'Tag Added'
};

export default function DripCampaignCard({ campaign, onEdit, onToggle, onDelete, onViewEnrollments }) {
  const emailCount = campaign.emails?.length || 0;
  const totalHours = campaign.emails?.reduce((sum, e) => sum + (e.delay_hours || 0), 0) || 0;
  const totalDays = Math.round(totalHours / 24 * 10) / 10;

  return (
    <Card className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg text-white font-medium">{campaign.name}</h3>
              <Badge className={statusColors[campaign.status]}>{campaign.status}</Badge>
            </div>
            {campaign.description && (
              <p className="text-sm text-zinc-500 line-clamp-1">{campaign.description}</p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onToggle(campaign)}
              title={campaign.status === 'active' ? 'Pause' : 'Resume'}
              className="h-8 w-8 text-zinc-500 hover:text-white"
            >
              {campaign.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(campaign)}
              className="h-8 w-8 text-zinc-500 hover:text-white"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(campaign)}
              className="h-8 w-8 text-zinc-500 hover:text-red-400"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Mail className="w-3.5 h-3.5" />
            <span>{emailCount} email{emailCount !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{totalDays > 0 ? `${totalDays} day${totalDays !== 1 ? 's' : ''} span` : 'Instant'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Users className="w-3.5 h-3.5" />
            <span>{campaign.total_enrolled || 0} enrolled</span>
          </div>
          <span className="text-zinc-600">•</span>
          <span className="text-zinc-500 text-xs">Trigger: {triggerLabels[campaign.trigger] || campaign.trigger}</span>
          {campaign.trigger === 'tag_added' && campaign.trigger_tag && (
            <Badge variant="outline" className="border-zinc-700 text-zinc-400 text-xs">
              {campaign.trigger_tag}
            </Badge>
          )}
        </div>

        <div className="mt-3 flex items-center gap-4 text-xs text-zinc-500">
          <span>{campaign.total_completed || 0} completed</span>
          <button
            onClick={() => onViewEnrollments(campaign)}
            className="text-red-400 hover:text-red-300 transition-colors"
          >
            View Enrollments →
          </button>
        </div>
      </CardContent>
    </Card>
  );
}