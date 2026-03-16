// WHAT: Panel for inviting collaborators to the filmmaker's admin dashboard
// WHY: The BLOXoffice co-op model requires multiple people to have access —
//      the filmmaker themselves, editors, co-producers, etc. This panel lets
//      the existing admin invite new users with a specific role so they get
//      the right level of access from the start.
//      Uses base44.users.inviteUser — the invited person receives an email
//      invitation and their access is gated by their assigned role.

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Loader2, CheckCircle2, AlertCircle, Users } from 'lucide-react';

// WHAT: Role definitions with descriptions shown to the admin
// WHY: Admins shouldn't have to guess what each role means — especially for
//      non-technical filmmakers who just need to know "filmmaker = their access level"
const ROLES = [
  {
    value: 'admin',
    label: 'Admin',
    description: 'Full access — can change all settings, billing, and user management',
    badge: 'bg-red-500/10 text-red-300 border-red-500/20'
  },
  {
    value: 'filmmaker',
    label: 'Filmmaker',
    description: 'Access to dashboard, analytics, fan management, and content — cannot change system settings or secrets',
    badge: 'bg-blue-500/10 text-blue-300 border-blue-500/20'
  },
  {
    value: 'editor',
    label: 'Editor',
    description: 'Can update content (media, merchandise descriptions, newsletters) — read-only on analytics and finance',
    badge: 'bg-green-500/10 text-green-300 border-green-500/20'
  },
];

export default function InviteUserPanel() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('filmmaker');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState('');

  const selectedRole = ROLES.find(r => r.value === role);

  const handleInvite = async () => {
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      // WHAT: Invite the user via the Base44 SDK
      // WHY: base44.users.inviteUser handles all the backend logic — sending the
      //      invitation email, creating the user record, and assigning the role.
      //      We never store the email ourselves or bypass this SDK call.
      await base44.users.inviteUser(email.trim().toLowerCase(), role);
      setStatus('success');
      setEmail('');
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to send invitation. Please try again.');
      setStatus('error');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setErrorMessage('');
    setEmail('');
    setRole('filmmaker');
  };

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-white font-light flex items-center gap-2">
          <Users className="w-5 h-5 text-red-500" />
          Access Management
        </CardTitle>
        <CardDescription className="text-zinc-400">
          Invite filmmakers, editors, or co-admins to collaborate on this site.
          They'll receive an email invitation with login instructions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">

        {status === 'success' ? (
          // WHAT: Success state shown after a successful invitation
          // WHY: Gives clear confirmation before allowing another invite
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <div className="p-3 bg-green-500/10 rounded-full">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
            <div>
              <p className="text-white font-medium">Invitation Sent!</p>
              <p className="text-zinc-400 text-sm mt-1">
                An invitation email has been sent. They'll be able to log in once they accept.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="border-zinc-700 text-zinc-300 hover:text-white"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Another
            </Button>
          </div>
        ) : (
          <>
            {/* Email field */}
            <div className="space-y-2">
              <Label className="text-zinc-400">Email Address</Label>
              <Input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setStatus('idle'); setErrorMessage(''); }}
                placeholder="collaborator@example.com"
                className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-600"
                disabled={status === 'loading'}
              />
            </div>

            {/* Role selector */}
            <div className="space-y-2">
              <Label className="text-zinc-400">Role</Label>
              <Select value={role} onValueChange={setRole} disabled={status === 'loading'}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700">
                  {ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value} className="text-zinc-200">
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Role description */}
              {selectedRole && (
                <div className="flex items-start gap-2 p-3 bg-zinc-800/50 rounded-lg">
                  <Badge className={`${selectedRole.badge} border text-xs mt-0.5 shrink-0`}>
                    {selectedRole.label}
                  </Badge>
                  <p className="text-zinc-500 text-sm">{selectedRole.description}</p>
                </div>
              )}
            </div>

            {/* Error message */}
            {status === 'error' && errorMessage && (
              <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-800/30 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                <p className="text-red-300 text-sm">{errorMessage}</p>
              </div>
            )}

            {/* Submit */}
            <Button
              onClick={handleInvite}
              disabled={status === 'loading' || !email}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending Invitation...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Send Invitation
                </>
              )}
            </Button>

            {/* Security note */}
            <p className="text-zinc-600 text-xs text-center">
              Invitations are sent securely via Base44. Only use this for trusted collaborators.
              Admins have full system access including secrets and billing.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}