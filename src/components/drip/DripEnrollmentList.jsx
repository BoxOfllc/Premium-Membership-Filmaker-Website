// WHAT: Shows the list of fans enrolled in a specific drip campaign with their progress
// WHY: Lets filmmakers see who is in each campaign and where they are in the sequence
//      Now includes manual enrollment by selecting fans from the fan database

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, ArrowLeft, XCircle, UserPlus, Search, RefreshCw } from 'lucide-react';

const statusColors = {
  active: 'bg-green-500/20 text-green-300 border-green-500/30',
  completed: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  unsubscribed: 'bg-zinc-700 text-zinc-400',
  paused: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
};

export default function DripEnrollmentList({ campaign, onBack }) {
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [fans, setFans] = useState([]);
  const [fanSearch, setFanSearch] = useState('');
  const [fansLoading, setFansLoading] = useState(false);
  const [enrollingFanId, setEnrollingFanId] = useState(null);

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

  // WHAT: Restart a paused/completed enrollment from step 0
  const handleRestart = async (enrollment) => {
    if (!confirm(`Restart ${enrollment.fan_email} from the beginning?`)) return;
    const firstEmail = campaign.emails?.find(e => e.step === 1);
    const nextSend = firstEmail
      ? new Date(Date.now() + firstEmail.delay_hours * 60 * 60 * 1000).toISOString()
      : new Date().toISOString();
    await base44.entities.DripEnrollment.update(enrollment.id, {
      status: 'active',
      current_step: 0,
      next_send_at: nextSend,
      completed_at: null
    });
    loadEnrollments();
  };

  // WHAT: Load fans list for manual enrollment dialog
  const loadFans = async () => {
    setFansLoading(true);
    try {
      const data = await base44.entities.Fan.list('-created_date', 100);
      setFans(data);
    } catch (error) {
      console.error('Error loading fans:', error);
    } finally {
      setFansLoading(false);
    }
  };

  // WHAT: Manually enroll a specific fan into this campaign
  // WHY: Filmmakers need to add individual fans to campaigns beyond automatic triggers
  const handleManualEnroll = async (fan) => {
    setEnrollingFanId(fan.id);
    try {
      await base44.functions.invoke('enrollFanInDrip', { fan_id: fan.id });
      setShowEnrollDialog(false);
      loadEnrollments();
    } catch (err) {
      // WHAT: If enrollFanInDrip only enrolls new_fan campaigns, manually create enrollment
      const firstEmail = campaign.emails?.find(e => e.step === 1);
      const nextSend = firstEmail
        ? new Date(Date.now() + firstEmail.delay_hours * 60 * 60 * 1000).toISOString()
        : new Date().toISOString();
      await base44.entities.DripEnrollment.create({
        campaign_id: campaign.id,
        fan_id: fan.id,
        fan_email: fan.email,
        fan_name: fan.name || '',
        current_step: 0,
        next_send_at: nextSend,
        status: 'active',
        enrolled_at: new Date().toISOString()
      });
      setShowEnrollDialog(false);
      loadEnrollments();
    } finally {
      setEnrollingFanId(null);
    }
  };

  const totalSteps = campaign.emails?.length || 0;
  const enrolledFanIds = new Set(enrollments.map(e => e.fan_id));
  const filteredFans = fans.filter(f => {
    if (enrolledFanIds.has(f.id)) return false;
    if (!fanSearch) return true;
    const search = fanSearch.toLowerCase();
    return (f.email || '').toLowerCase().includes(search) || (f.name || '').toLowerCase().includes(search);
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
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
        <Button
          onClick={() => { setShowEnrollDialog(true); loadFans(); }}
          className="bg-red-600 hover:bg-red-700"
          size="sm"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Enroll Fan
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-zinc-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Loading...
        </div>
      ) : enrollments.length === 0 ? (
        <div className="text-center py-12 text-zinc-500">
          <p>No fans enrolled in this campaign yet</p>
          <Button
            onClick={() => { setShowEnrollDialog(true); loadFans(); }}
            variant="outline"
            size="sm"
            className="mt-4 border-zinc-700 text-zinc-300"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Enroll Your First Fan
          </Button>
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
                    <div className="flex items-center gap-1">
                      {(e.status === 'paused' || e.status === 'completed') && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRestart(e)}
                          className="h-7 w-7 text-zinc-500 hover:text-green-400"
                          title="Restart from beginning"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </Button>
                      )}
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
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* WHAT: Manual enrollment dialog — search and pick fans to add */}
      <Dialog open={showEnrollDialog} onOpenChange={setShowEnrollDialog}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Enroll Fan in "{campaign.name}"</DialogTitle>
          </DialogHeader>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
            <Input
              placeholder="Search by name or email..."
              value={fanSearch}
              onChange={(e) => setFanSearch(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-white pl-10"
            />
          </div>
          <div className="max-h-64 overflow-y-auto space-y-1">
            {fansLoading ? (
              <div className="text-center py-8 text-zinc-500">
                <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
                Loading fans...
              </div>
            ) : filteredFans.length === 0 ? (
              <p className="text-center text-zinc-500 py-8 text-sm">
                {fanSearch ? 'No matching fans found' : 'All fans are already enrolled'}
              </p>
            ) : (
              filteredFans.map(fan => (
                <div
                  key={fan.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors"
                >
                  <div>
                    <p className="text-sm text-white">{fan.email}</p>
                    {fan.name && <p className="text-xs text-zinc-500">{fan.name}</p>}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleManualEnroll(fan)}
                    disabled={enrollingFanId === fan.id}
                    className="bg-red-600 hover:bg-red-700 h-7 text-xs"
                  >
                    {enrollingFanId === fan.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      'Enroll'
                    )}
                  </Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}