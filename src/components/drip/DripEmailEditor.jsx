// WHAT: Editor for a single email step in a drip campaign sequence
// WHY: Extracted from the campaign form so each step is a focused, manageable component
//      Now includes AI regeneration buttons for subject and body individually

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, GripVertical, Sparkles, Loader2 } from 'lucide-react';
import ReactQuill from 'react-quill';

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline'],
    ['link', 'image'],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    ['clean']
  ]
};

export default function DripEmailEditor({ email, index, onChange, onRemove, canRemove, campaignDescription, totalSteps }) {
  const [isRegenerating, setIsRegenerating] = useState(false);

  const update = (field, value) => {
    onChange(index, { ...email, [field]: value });
  };

  // WHAT: Call AI to regenerate this single email's subject + body
  // WHY: Lets the filmmaker iterate on individual steps without regenerating the whole campaign
  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const res = await base44.functions.invoke('generateDripContent', {
        mode: 'single_email',
        description: campaignDescription || '',
        step_index: email.step,
        total_steps: totalSteps || 3,
        step_context: `Current subject: ${email.subject}`
      });
      if (res.data?.subject) update('subject', res.data.subject);
      if (res.data?.body) update('body', res.data.body);
    } catch (err) {
      console.error('Failed to regenerate email:', err);
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="border border-zinc-700 rounded-lg p-4 space-y-3 bg-zinc-800/30">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GripVertical className="w-4 h-4 text-zinc-600" />
          <span className="text-sm font-medium text-zinc-300">Step {email.step}</span>
        </div>
        <div className="flex items-center gap-1">
          {/* WHAT: AI regenerate button for this individual email step */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="h-7 text-purple-400 hover:text-purple-300 hover:bg-purple-900/30 text-xs gap-1"
          >
            {isRegenerating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Sparkles className="w-3 h-3" />
            )}
            {isRegenerating ? 'Generating...' : 'AI Rewrite'}
          </Button>
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemove(index)}
              className="h-7 w-7 text-zinc-500 hover:text-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <Label className="text-xs text-zinc-500">Delay (hours after previous step)</Label>
          <Input
            type="number"
            min="0"
            value={email.delay_hours}
            onChange={(e) => update('delay_hours', parseInt(e.target.value) || 0)}
            className="bg-zinc-800 border-zinc-700 text-white h-8 text-sm"
          />
          <p className="text-xs text-zinc-600 mt-1">
            {email.delay_hours === 0 ? 'Immediately' :
              email.delay_hours < 24 ? `${email.delay_hours} hour(s)` :
              `${Math.round(email.delay_hours / 24 * 10) / 10} day(s)`}
          </p>
        </div>
        <div>
          <Label className="text-xs text-zinc-500">Subject Line</Label>
          <Input
            value={email.subject}
            onChange={(e) => update('subject', e.target.value)}
            placeholder="e.g., Welcome to the Inner Circle!"
            className="bg-zinc-800 border-zinc-700 text-white h-8 text-sm"
          />
        </div>
      </div>

      <div>
        <Label className="text-xs text-zinc-500 mb-1 block">
          Email Body <span className="text-zinc-600">(use {'{{name}}'} and {'{{email}}'} for personalization)</span>
        </Label>
        <div className="bg-white rounded-lg">
          <ReactQuill
            value={email.body}
            onChange={(val) => update('body', val)}
            theme="snow"
            modules={quillModules}
            style={{ minHeight: '150px' }}
          />
        </div>
      </div>
    </div>
  );
}