// WHAT: Editable press kit generator with section-by-section editing and PDF export
// WHY: Filmmakers need to review/edit AI-generated press kit content before publishing
//      and export a visually formatted PDF that connects to the public Press Kit page

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sparkles, Loader2, Download, Save, FileText, ExternalLink,
  ChevronDown, ChevronUp, Pencil, Check, X, RefreshCw
} from 'lucide-react';
import ReactQuill from 'react-quill';

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline'],
    ['link'],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    ['clean']
  ]
};

// WHAT: Default EPK sections structure
const DEFAULT_SECTIONS = [
  { id: 'logline', title: 'One-Line Logline', content: '' },
  { id: 'short_synopsis', title: 'Short Synopsis', content: '' },
  { id: 'long_synopsis', title: 'Long Synopsis', content: '' },
  { id: 'directors_statement', title: "Director's Statement", content: '' },
  { id: 'production_notes', title: 'Production Notes', content: '' },
  { id: 'key_credits', title: 'Key Credits', content: '' },
  { id: 'tech_specs', title: 'Technical Specifications', content: '' },
  { id: 'press_release', title: 'Press Release', content: '' },
  { id: 'interview_points', title: 'Interview Talking Points', content: '' },
  { id: 'social_media_kit', title: 'Social Media Kit', content: '' }
];

export default function PressKitEditor({ filmSettings }) {
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [expandedSection, setExpandedSection] = useState(null);
  const [regeneratingSection, setRegeneratingSection] = useState(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  // WHAT: Load previously saved press kit content from SiteSettings
  useEffect(() => {
    const loadSaved = async () => {
      try {
        const saved = await base44.entities.SiteSettings.filter({ setting_key: 'press_kit_content' });
        if (saved.length > 0 && saved[0].value) {
          const parsed = JSON.parse(saved[0].value);
          if (parsed?.length > 0) {
            setSections(parsed);
            setHasGenerated(true);
          }
        }
      } catch {}
    };
    loadSaved();
  }, []);

  // WHAT: Generate all sections at once using AI
  const handleGenerateAll = async () => {
    setIsGenerating(true);
    try {
      const filmTitle = filmSettings.film_title || 'the film';
      const genres = filmSettings.film_genres || 'Independent Film';
      const director = filmSettings.film_director || '';
      const synopsis = filmSettings.film_synopsis_short || '';
      const stars = filmSettings.film_stars || '';
      const tagline = filmSettings.film_tagline || '';

      const prompt = `Generate a complete professional electronic press kit (EPK) for "${filmTitle}".

Film Details:
- Title: ${filmTitle}
- Genre: ${genres}
${director ? `- Director: ${director}` : ''}
${stars ? `- Cast: ${stars}` : ''}
${synopsis ? `- Synopsis: ${synopsis}` : ''}
${tagline ? `- Tagline: ${tagline}` : ''}
- Distribution: BLOXoffice independent distribution platform

Generate these sections as HTML (use <p>, <h3>, <strong>, <ul>, <li> tags):
1. One-Line Logline (25 words or less, single <p>)
2. Short Synopsis (100 words)
3. Long Synopsis (300 words)
4. Director's Statement (200 words — creative vision, themes)
5. Production Notes (150 words — how it was made)
6. Key Credits (formatted list of roles and names)
7. Technical Specifications (Runtime, Format, Aspect Ratio, Sound)
8. Press Release (400 words, professional, includes quotes)
9. Interview Talking Points (10 questions as numbered list)
10. Social Media Kit (5 ready-to-post captions for different platforms)`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            logline: { type: "string" },
            short_synopsis: { type: "string" },
            long_synopsis: { type: "string" },
            directors_statement: { type: "string" },
            production_notes: { type: "string" },
            key_credits: { type: "string" },
            tech_specs: { type: "string" },
            press_release: { type: "string" },
            interview_points: { type: "string" },
            social_media_kit: { type: "string" }
          },
          required: ["logline", "short_synopsis", "long_synopsis", "directors_statement", "production_notes", "key_credits", "tech_specs", "press_release", "interview_points", "social_media_kit"]
        }
      });

      const newSections = DEFAULT_SECTIONS.map(s => ({
        ...s,
        content: response[s.id] || s.content
      }));
      setSections(newSections);
      setHasGenerated(true);
    } catch (error) {
      alert('Generation failed: ' + (error.message || 'Unknown error'));
    } finally {
      setIsGenerating(false);
    }
  };

  // WHAT: Regenerate a single section
  const handleRegenerateSection = async (sectionId) => {
    setRegeneratingSection(sectionId);
    try {
      const section = sections.find(s => s.id === sectionId);
      const filmTitle = filmSettings.film_title || 'the film';
      const genres = filmSettings.film_genres || 'Independent Film';
      const director = filmSettings.film_director || '';
      const synopsis = filmSettings.film_synopsis_short || '';

      const prompt = `Regenerate the "${section.title}" section for the EPK of "${filmTitle}" (${genres}).
${director ? `Director: ${director}` : ''} ${synopsis ? `Synopsis: ${synopsis}` : ''}
Return ONLY the HTML content for this section (use <p>, <h3>, <strong>, <ul>, <li> tags).
Make it professional and compelling. Keep it the appropriate length for this type of section.`;

      const response = await base44.integrations.Core.InvokeLLM({ prompt });
      setSections(prev => prev.map(s =>
        s.id === sectionId ? { ...s, content: response } : s
      ));
    } catch (err) {
      console.error('Regeneration failed:', err);
    } finally {
      setRegeneratingSection(null);
    }
  };

  // WHAT: Save press kit content to SiteSettings entity for persistence
  // WHY: This also makes it available to the public Press Kit page
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const existing = await base44.entities.SiteSettings.filter({ setting_key: 'press_kit_content' });
      const jsonValue = JSON.stringify(sections);
      if (existing.length > 0) {
        await base44.entities.SiteSettings.update(existing[0].id, { value: jsonValue });
      } else {
        await base44.entities.SiteSettings.create({
          setting_key: 'press_kit_content',
          value: jsonValue,
          description: 'Saved press kit sections from AI generator'
        });
      }
      alert('Press kit saved! It is now available on the public Press Kit page.');
    } catch (err) {
      alert('Save failed: ' + (err.message || 'Unknown'));
    } finally {
      setIsSaving(false);
    }
  };

  // WHAT: Generate and download a formatted PDF
  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      const contentSections = sections.filter(s => s.content.trim());
      const res = await base44.functions.invoke('generatePressKitPDF', {
        content_sections: contentSections.map(s => ({ title: s.title, content: s.content }))
      });
      if (res.data?.file_url) {
        window.open(res.data.file_url, '_blank');
      }
    } catch (err) {
      alert('PDF export failed: ' + (err.message || 'Unknown'));
    } finally {
      setIsExportingPDF(false);
    }
  };

  const updateSection = (id, content) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, content } : s));
  };

  return (
    <div className="space-y-4">
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            AI Press Kit Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-zinc-400">
            Generate a complete press kit, then edit each section below. 
            Save to publish on your public Press Kit page, or export as a formatted PDF.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleGenerateAll}
              disabled={isGenerating}
              className="bg-amber-600 hover:bg-amber-700"
            >
              {isGenerating ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
              ) : (
                <><Sparkles className="w-4 h-4 mr-2" /> {hasGenerated ? 'Regenerate All' : 'Generate Press Kit'}</>
              )}
            </Button>

            {hasGenerated && (
              <>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  variant="outline"
                  className="border-green-500/50 text-green-300 hover:bg-green-900/30"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save to Public Page
                </Button>
                <Button
                  onClick={handleExportPDF}
                  disabled={isExportingPDF}
                  variant="outline"
                  className="border-zinc-700 text-zinc-300"
                >
                  {isExportingPDF ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                  Export PDF
                </Button>
                <Link to="/PressKit" target="_blank">
                  <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-300 h-9">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Public Page
                  </Button>
                </Link>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* WHAT: Editable section cards — each can be expanded, edited, and individually regenerated */}
      {hasGenerated && sections.map(section => (
        <Card key={section.id} className="bg-zinc-900 border-zinc-800">
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-zinc-800/50 transition-colors"
            onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
          >
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-medium text-white">{section.title}</h3>
              {section.content && (
                <span className="text-xs text-zinc-600">
                  {section.content.replace(/<[^>]*>/g, '').substring(0, 60)}...
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleRegenerateSection(section.id); }}
                disabled={regeneratingSection === section.id}
                className="h-7 text-purple-400 hover:text-purple-300 text-xs"
              >
                {regeneratingSection === section.id ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <RefreshCw className="w-3 h-3" />
                )}
              </Button>
              {expandedSection === section.id ? (
                <ChevronUp className="w-4 h-4 text-zinc-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-zinc-500" />
              )}
            </div>
          </div>
          {expandedSection === section.id && (
            <CardContent className="pt-0">
              <div className="bg-white rounded-lg">
                <ReactQuill
                  value={section.content}
                  onChange={(val) => updateSection(section.id, val)}
                  theme="snow"
                  modules={quillModules}
                  style={{ minHeight: '150px' }}
                />
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}