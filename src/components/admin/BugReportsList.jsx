import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Bug, Trash2, Clock, Loader2, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function BugReportsList() {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const data = await base44.entities.BugReport.list('-created_date');
      setReports(data);
    } catch (error) {
      console.error('Error loading bug reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    await base44.entities.BugReport.update(id, { status });
    loadReports();
  };

  const deleteReport = async (id) => {
    if (!confirm('Delete this bug report?')) return;
    await base44.entities.BugReport.delete(id);
    loadReports();
  };

  const statusColors = {
    new: 'bg-red-500/20 text-red-300 border-red-500/30',
    in_progress: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    resolved: 'bg-green-500/20 text-green-300 border-green-500/30',
    closed: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'
  };

  const priorityColors = {
    low: 'bg-zinc-500/20 text-zinc-300',
    medium: 'bg-amber-500/20 text-amber-300',
    high: 'bg-orange-500/20 text-orange-300',
    critical: 'bg-red-500/20 text-red-300'
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin mx-auto" />
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="p-12 text-center">
          <Bug className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-400">No bug reports submitted yet</p>
          <p className="text-zinc-600 text-sm mt-2">Bug reports from the site's bug report button will appear here</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-zinc-400 text-sm">{reports.length} report{reports.length !== 1 ? 's' : ''}</p>
      </div>

      {reports.map((report) => (
        <Card key={report.id} className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="text-white font-medium">{report.title}</h3>
                  <Badge className={statusColors[report.status]}>{report.status?.replace('_', ' ')}</Badge>
                  <Badge className={priorityColors[report.priority || 'medium']}>{report.priority || 'medium'}</Badge>
                </div>
                <p className="text-zinc-400 text-sm whitespace-pre-wrap">{report.description}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => deleteReport(report.id)}
                className="text-zinc-500 hover:text-red-400 flex-shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-zinc-500 mt-4 pt-3 border-t border-zinc-800">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(report.created_date).toLocaleString()}
              </span>
              {report.page && <span>Page: {report.page}</span>}
              {report.reporter_email && <span>Reporter: {report.reporter_email}</span>}
            </div>

            {(report.screenshot_url || (report.attachment_urls && report.attachment_urls.length > 0)) && (
              <div className="flex gap-2 mt-3 pt-3 border-t border-zinc-800">
                {report.screenshot_url && (
                  <a href={report.screenshot_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 flex items-center gap-1 hover:underline">
                    <ImageIcon className="w-3 h-3" /> Screenshot
                  </a>
                )}
                {report.attachment_urls?.map((url, i) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 flex items-center gap-1 hover:underline">
                    <ExternalLink className="w-3 h-3" /> Attachment {i + 1}
                  </a>
                ))}
              </div>
            )}

            <div className="flex gap-2 mt-3">
              {['new', 'in_progress', 'resolved', 'closed'].map(status => (
                <Button
                  key={status}
                  size="sm"
                  variant={report.status === status ? 'default' : 'outline'}
                  onClick={() => updateStatus(report.id, status)}
                  className={report.status === status 
                    ? 'bg-zinc-700 text-white text-xs' 
                    : 'border-zinc-700 text-zinc-400 text-xs hover:text-white'}
                >
                  {status.replace('_', ' ')}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}