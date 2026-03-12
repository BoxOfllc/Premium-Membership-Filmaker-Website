// WHAT: AI Publicist Toolkit — generates marketing content and syncs with BLOXoffice
// WHY: Filmmakers need to create press materials, save them locally, and share them
//      with their BLOXoffice filmmaker dashboard for unified marketing management

import React, { useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Sparkles, FileText, Share2, Mail,
  Copy, Download, Loader2, CheckCircle2, Save, CloudUpload
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import SavedAssetsPanel from '../components/publicist/SavedAssetsPanel';
import BLOXofficeSyncBar from '../components/publicist/BLOXofficeSyncBar';

export default function AdminPublicist() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [selectedType, setSelectedType] = useState(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [copied, setCopied] = useState(false);
  const [filmSettings, setFilmSettings] = useState({});
  const [selectedAssetIds, setSelectedAssetIds] = useState([]);

  const queryClient = useQueryClient();

  // WHAT: Load film details from SiteSettings for AI prompt context
  // WHY: AI prompts must use the filmmaker's actual film data, not hardcoded content
  React.useEffect(() => {
    const loadSettings = async () => {
      const all = await base44.entities.SiteSettings.list();
      const map = {};
      all.forEach(s => { map[s.setting_key] = s.value; });
      setFilmSettings(map);
    };
    loadSettings();
  }, []);

  // WHAT: Fetch all saved publicist assets from the database
  // WHY: Displays asset history and provides the list for BLOXoffice sync selection
  const { data: savedAssets, isLoading: assetsLoading } = useQuery({
    queryKey: ['publicistAssets'],
    queryFn: () => base44.entities.PublicistAsset.list('-created_date', 50),
    initialData: []
  });

  // WHAT: Mutation to save a generated asset to the database
  const saveAssetMutation = useMutation({
    mutationFn: (assetData) => base44.entities.PublicistAsset.create(assetData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['publicistAssets'] })
  });

  // WHAT: Mutation to delete a saved asset
  const deleteAssetMutation = useMutation({
    mutationFn: (id) => base44.entities.PublicistAsset.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicistAssets'] });
      setSelectedAssetIds(prev => prev.filter(i => i !== id));
    }
  });

  // WHAT: Build prompt templates using SiteSettings film data
  const filmTitle = filmSettings.film_title || 'the film';
  const genres = filmSettings.film_genres || 'Independent Film';
  const synopsis = filmSettings.film_synopsis_short || '';
  const director = filmSettings.film_director || '';

  const contentTypes = [
    {
      id: 'press_release',
      title: 'Press Release',
      icon: FileText,
      color: 'from-blue-500 to-cyan-500',
      prompt: `Write a professional press release for the independent ${genres.toLowerCase()} film "${filmTitle}". ${synopsis ? `Synopsis: ${synopsis}` : ''} ${director ? `Directed by ${director}.` : ''} The film is available on BLOXoffice. Include a compelling headline, synopsis, key cast/crew, and call-to-action.`
    },
    {
      id: 'social_media',
      title: 'Social Media Posts',
      icon: Share2,
      color: 'from-purple-500 to-pink-500',
      prompt: `Create 5 engaging social media posts for Instagram, Twitter, and Facebook promoting the independent ${genres.toLowerCase()} film "${filmTitle}". Mix promotional posts, behind-the-scenes teases, cast spotlights, and audience engagement posts. Use compelling hooks, relevant hashtags, and calls-to-action. Available on BLOXoffice.`
    },
    {
      id: 'taglines',
      title: 'Marketing Taglines',
      icon: Sparkles,
      color: 'from-amber-500 to-orange-500',
      prompt: `Generate 10 powerful marketing taglines for the ${genres.toLowerCase()} film "${filmTitle}". ${synopsis ? `The film: ${synopsis}` : ''} Taglines should be short (5-10 words), memorable, and create intrigue.`
    },
    {
      id: 'email',
      title: 'Email Campaign',
      icon: Mail,
      color: 'from-green-500 to-emerald-500',
      prompt: `Write an engaging email campaign for "${filmTitle}" targeting fans who signed up for the mailing list. Include: compelling subject line, personalized greeting, brief synopsis that builds intrigue, key film highlights, exclusive offer or call-to-action, and warm closing. Tone should be personal yet professional.`
    },
    {
      id: 'festival',
      title: 'Festival Submission',
      icon: FileText,
      color: 'from-red-500 to-rose-500',
      prompt: `Write a compelling film festival submission package for "${filmTitle}". Include: logline (1-2 sentences), short synopsis (150 words), director statement${director ? ` from ${director}'s perspective` : ''}, production notes highlighting the independent production, key themes, and why this film would resonate with festival audiences. Make it cinematic and professional.`
    },
    {
      id: 'custom',
      title: 'Custom Request',
      icon: Sparkles,
      color: 'from-zinc-500 to-zinc-700',
      prompt: ''
    }
  ];

  // WHAT: Generate content using AI and display it in the output panel
  const handleGenerate = async (type) => {
    setIsGenerating(true);
    setSelectedType(type.id);
    setGeneratedContent('');
    setCopied(false);

    const prompt = type.id === 'custom' ? customPrompt : type.prompt;
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      add_context_from_internet: false
    });
    setGeneratedContent(response);
    setIsGenerating(false);
  };

  // WHAT: Save the currently generated content as a PublicistAsset record
  // WHY: Persists content so it survives page reload and can be synced to BLOXoffice
  const handleSaveAsset = async () => {
    if (!generatedContent || !selectedType) return;

    const typeInfo = contentTypes.find(t => t.id === selectedType);
    await saveAssetMutation.mutateAsync({
      asset_type: selectedType,
      title: `${typeInfo?.title || 'Content'} — ${new Date().toLocaleDateString()}`,
      content: generatedContent,
      source: 'local',
      sync_status: 'not_synced',
      metadata: { prompt_type: selectedType, film_title: filmTitle }
    });
  };

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text || generatedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [generatedContent]);

  const handleDownload = () => {
    const blob = new Blob([generatedContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `publicist-${selectedType}-${Date.now()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // WHAT: Toggle asset selection for BLOXoffice sync
  const handleAssetSelect = (id) => {
    setSelectedAssetIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // WHAT: Get full asset objects for selected IDs (needed by sync bar)
  const selectedAssetObjects = savedAssets.filter(a => selectedAssetIds.includes(a.id));

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <Link to="/AdminDashboard">
              <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-light text-white flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-purple-400" />
                AI Publicist Toolkit
              </h1>
              <p className="text-zinc-500 text-sm mt-1">Generate marketing materials, save assets, and sync with BLOXoffice</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column: Content Generation */}
          <div className="space-y-6">
            <div>
              <h2 className="text-lg text-white font-light mb-4">Select Content Type</h2>
              <div className="space-y-4">
                {contentTypes.map((type) => (
                  <Card
                    key={type.id}
                    className={`bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer ${
                      selectedType === type.id ? 'ring-2 ring-purple-500/50' : ''
                    }`}
                    onClick={() => type.id !== 'custom' && handleGenerate(type)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${type.color} bg-opacity-10 flex items-center justify-center flex-shrink-0`}>
                          <type.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-white font-medium mb-1">{type.title}</h3>
                          {type.id === 'custom' ? (
                            <div className="mt-3 space-y-3">
                              <Textarea
                                placeholder="Describe what you'd like to generate..."
                                value={customPrompt}
                                onChange={(e) => setCustomPrompt(e.target.value)}
                                className="bg-zinc-800 border-zinc-700 text-white min-h-24"
                                onClick={(e) => e.stopPropagation()}
                              />
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleGenerate(type);
                                }}
                                disabled={!customPrompt || isGenerating}
                                className="w-full bg-purple-600 hover:bg-purple-700"
                              >
                                {isGenerating && selectedType === 'custom' ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Generate Custom Content
                                  </>
                                )}
                              </Button>
                            </div>
                          ) : (
                            <p className="text-sm text-zinc-500">
                              Click to generate {type.title.toLowerCase()}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Output + Saved Assets + Sync */}
          <div className="space-y-6">
            {/* Generated Content Output */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg text-white font-light">Generated Content</h2>
                {generatedContent && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSaveAsset()}
                      disabled={saveAssetMutation.isPending}
                      className="border-green-500/50 text-green-300 hover:bg-green-900/30"
                    >
                      {saveAssetMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4 mr-2" />
                      )}
                      Save Asset
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy()}
                      className="border-zinc-700 text-zinc-300"
                    >
                      {copied ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-2 text-green-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownload}
                      className="border-zinc-700 text-zinc-300"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                )}
              </div>

              <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <Loader2 className="w-12 h-12 text-purple-400 animate-spin mb-4" />
                      <p className="text-zinc-400">Generating your content...</p>
                      <p className="text-zinc-600 text-sm mt-2">This may take a few seconds</p>
                    </div>
                  ) : generatedContent ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <div className="text-zinc-300 whitespace-pre-wrap leading-relaxed">
                        {generatedContent}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <Sparkles className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                      <p className="text-zinc-500">Select a content type to generate</p>
                      <p className="text-zinc-600 text-sm mt-2">AI-powered marketing materials for your film</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* BLOXoffice Sync Bar */}
            <BLOXofficeSyncBar
              selectedAssets={selectedAssetObjects}
              onSyncComplete={() => queryClient.invalidateQueries({ queryKey: ['publicistAssets'] })}
              onImportComplete={() => queryClient.invalidateQueries({ queryKey: ['publicistAssets'] })}
            />

            {/* Saved Assets History */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg text-white font-light">Saved Assets</h2>
                {selectedAssetIds.length > 0 && (
                  <Badge variant="outline" className="text-xs border-purple-500/50 text-purple-400">
                    {selectedAssetIds.length} selected for sync
                  </Badge>
                )}
              </div>
              <SavedAssetsPanel
                assets={savedAssets}
                isLoading={assetsLoading}
                selectedIds={selectedAssetIds}
                onSelect={handleAssetSelect}
                onCopy={handleCopy}
                onDelete={(id) => deleteAssetMutation.mutate(id)}
              />
            </div>

            {/* Tips */}
            {!isGenerating && !generatedContent && savedAssets.length === 0 && (
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="p-6">
                  <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    Pro Tips
                  </h3>
                  <ul className="space-y-2 text-sm text-zinc-400">
                    <li>• Generate content, then click "Save Asset" to keep it</li>
                    <li>• Select saved assets and sync them to your BLOXoffice dashboard</li>
                    <li>• Import assets created on BLOXoffice with "Import from BLOXoffice"</li>
                    <li>• Generate multiple versions and pick the best elements</li>
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}