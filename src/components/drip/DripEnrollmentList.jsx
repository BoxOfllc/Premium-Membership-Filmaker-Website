// WHAT: Shows the list of fans enrolled in a specific drip campaign with their progress
// WHY: Lets filmmakers see who is in each campaign and where they are in the sequence

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, ArrowLeft, XCircle } from 'lucide-react';

const statusColors = {
  active: 'bg-green-500/20 text-green-300 border-green-500/30',
  completed: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  unsubscribed: 'bg-zinc-700 text-zinc-400',
  paused: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
};

export default function DripEnrollmentList({ campaign, onBack }) {
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEnrollments();
  }, [campaign.id]);

  const loadEnrollments = async () => {
    setIsLoading(true);
    try {
      const data = await base44.entities.DripEnrollment.filter(
        { campaign_id: campaign.id },
        '-enrolled_at'
      );
      setEnrollments(data);
    } catch (error) {
      console.error('Error loading enrollments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async (enrollment) => {
    if (!confirm(`Remove ${enrollment.fan_email} from this campaign?`)) return;
    await base44.entities.DripEnrollment.update(enrollment.id, { status: 'paused' });
    loadEnrollments();
  };

  const totalSteps = campaign.emails?.length || 0;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="text-zinc-400 hover:text-white h-8 w-8"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h3 className="text-lg text-white font-medium">{campaign.name} — Enrollments</h3>
          <p className="text-sm text-zinc-500">{enrollments.length} total • {totalSteps} email steps</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-zinc-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Loading...
        </div>
      ) : enrollments.length === 0 ? (
        <div className="text-center py-12 text-zinc-500">
          <p>No fans enrolled in this campaign yet</p>
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-800 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-900 border-zinc-800">
                <TableHead className="text-zinc-400">Fan</TableHead>
                <TableHead className="text-zinc-400">Progress</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-zinc-400">Next Email</TableHead>
                <TableHead className="text-zinc-400">Enrolled</TableHead>
                <TableHead className="text-zinc-400"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((e) => (
                <TableRow key={e.id} className="border-zinc-800">
                  <TableCell>
                    <div className="text-white text-sm">{e.fan_email}</div>
                    {e.fan_name && <div className="text-xs text-zinc-500">{e.fan_name}</div>}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-500 rounded-full transition-all"
                          style={{ width: `${totalSteps > 0 ? (e.current_step / totalSteps) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-xs text-zinc-400">{e.current_step}/{totalSteps}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[e.status]}>{e.status}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-zinc-400">
                    {e.status === 'active' && e.next_send_at
                      ? new Date(e.next_send_at).toLocaleString()
                      : '—'}
                  </TableCell>
                  <TableCell className="text-sm text-zinc-500">
                    {e.enrolled_at ? new Date(e.enrolled_at).toLocaleDateString() : '—'}
                  </TableCell>
                  <TableCell>
                    {e.status === 'active' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCancel(e)}
                        className="h-7 w-7 text-zinc-500 hover:text-red-400"
                        title="Remove from campaign"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}