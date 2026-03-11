// WHAT: Form to create or edit a drip campaign with its email sequence
// WHY: Lets the filmmaker define campaign trigger, audience filters, and the ordered email steps
//      Now includes AI autofill to generate a full campaign draft from a description

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, Save, Sparkles } from 'lucide-react';
import DripEmailEditor from './DripEmailEditor';

const DEFAULT_EMAIL = { step: 1, delay_hours: 0, subject: '', body: '' };

export default function DripCampaignForm({ campaign, onSave, onCancel }) {
  const isEdit = !!campaign;

  const [form, setForm] = useState({
    name: campaign?.name || '',
    description: campaign?.description || '',
    trigger: campaign?.trigger || 'new_fan',
    trigger_tag: campaign?.trigger_tag || '',
    target_patron_levels: campaign?.target_patron_levels || [],
    emails: campaign?.emails?.length > 0 
      ? [...campaign.emails].sort((a, b) => a.step - b.step)
      : [{ ...DEFAULT_EMAIL }],
    status: campaign?.status || 'active'
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // WHAT: Call AI backend to generate a full campaign draft
  // WHY: Saves filmmakers time — AI suggests email sequence based on campaign description
  const handleAiGenerate = async () => {
    setIsAiGenerating(true);
    try {
      const res = await base44.functions.invoke('generateDripContent', {
        mode: 'full_campaign',
        campaign_name: form.name || '',
        description: form.description || '',
        trigger: form.trigger,
        num_steps: form.emails.length > 1 ? form.emails.length : 3
      });
      const data = res.data;
      if (data?.emails?.length > 0) {
        setForm(prev => ({
          ...prev,
          name: prev.name || data.campaign_name || prev.name,
          description: prev.description || data.description || prev.description,
          emails: data.emails.map((e, i) => ({
            step: i + 1,
            delay_hours: e.delay_hours || 0,
            subject: e.subject || '',
            body: e.body || ''
          }))
        }));
      }
    } catch (err) {
      alert('AI generation failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleEmailChange = (index, updatedEmail) => {
    const newEmails = [...form.emails];
    newEmails[index] = updatedEmail;
    setForm({ ...form, emails: newEmails });
  };

  const addEmail = () => {
    const nextStep = form.emails.length + 1;
    setForm({
      ...form,
      emails: [...form.emails, { step: nextStep, delay_hours: 24, subject: '', body: '' }]
    });
  };

  const removeEmail = (index) => {
    const newEmails = form.emails.filter((_, i) => i !== index)
      .map((e, i) => ({ ...e, step: i + 1 }));
    setForm({ ...form, emails: newEmails });
  };

  const togglePatronLevel = (level) => {
    const current = form.target_patron_levels || [];
    const updated = current.includes(level)
      ? current.filter(l => l !== level)
      : [...current, level];
    setForm({ ...form, target_patron_levels: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) return alert('Campaign name is required');
    if (form.emails.some(em => !em.subject.trim() || !em.body.trim())) {
      return alert('All email steps must have a subject and body');
    }

    setIsSaving(true);
    try {
      await onSave(form);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Campaign Details */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label className="text-zinc-400">Campaign Name *</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Welcome Series"
            required
            className="bg-zinc-800 border-zinc-700 text-white"
          />
        </div>
        <div>
          <Label className="text-zinc-400">Trigger</Label>
          <Select value={form.trigger} onValueChange={(v) => setForm({ ...form, trigger: v })}>
            <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new_fan">New Fan Signup</SelectItem>
              <SelectItem value="manual">Manual Enrollment</SelectItem>
              <SelectItem value="tag_added">Tag Added</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {form.trigger === 'tag_added' && (
        <div>
          <Label className="text-zinc-400">Trigger Tag</Label>
          <Input
            value={form.trigger_tag}
            onChange={(e) => setForm({ ...form, trigger_tag: e.target.value })}
            placeholder="e.g., screening_attendee"
            className="bg-zinc-800 border-zinc-700 text-white"
          />
        </div>
      )}

      <div>
        <Label className="text-zinc-400">Description</Label>
        <Textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe the campaign purpose and the AI will generate email content... e.g., 'Re-engage fans who haven't opened an email in 30 days with exclusive behind-the-scenes content'"
          className="bg-zinc-800 border-zinc-700 text-white h-20"
        />
        {/* WHAT: AI generate button — creates a full draft from the description above */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAiGenerate}
          disabled={isAiGenerating}
          className="mt-2 border-purple-500/50 text-purple-300 hover:bg-purple-900/30 hover:text-purple-200"
        >
          {isAiGenerating ? (
            <><Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> Generating with AI...</>
          ) : (
            <><Sparkles className="w-3.5 h-3.5 mr-2" /> Generate Campaign with AI</>
          )}
        </Button>
      </div>

      {/* Patron Level Filters */}
      <div>
        <Label className="text-zinc-400 text-sm">Target Patron Levels (empty = all fans)</Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {['subscriber', 'supporter', 'patron', 'executive_producer'].map(level => (
            <button
              key={level}
              type="button"
              onClick={() => togglePatronLevel(level)}
              className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                (form.target_patron_levels || []).includes(level)
                  ? 'bg-red-600/20 border-red-500/50 text-red-300'
                  : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600'
              }`}
            >
              {level.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Email Sequence */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label className="text-zinc-400">Email Sequence ({form.emails.length} step{form.emails.length !== 1 ? 's' : ''})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addEmail}
            className="border-zinc-700 text-zinc-300 h-7 text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Step
          </Button>
        </div>
        <div className="space-y-4">
          {form.emails.map((email, i) => (
            <DripEmailEditor
              key={i}
              email={email}
              index={i}
              onChange={handleEmailChange}
              onRemove={removeEmail}
              canRemove={form.emails.length > 1}
              campaignDescription={form.description}
              totalSteps={form.emails.length}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
        <Button type="button" variant="outline" onClick={onCancel} className="border-zinc-700 text-zinc-300">
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving} className="bg-red-600 hover:bg-red-700">
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isEdit ? 'Update Campaign' : 'Create Campaign'}
        </Button>
      </div>
    </form>
  );
}