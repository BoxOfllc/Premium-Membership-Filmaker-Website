import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Sparkles, FileText, Share2, Mail, 
  Copy, Download, Loader2, CheckCircle2 
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function AdminPublicist() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [selectedType, setSelectedType] = useState(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [copied, setCopied] = useState(false);
  const [filmSettings, setFilmSettings] = useState({});

  // WHAT: Load film details from SiteSettings for AI prompt context
  // WHY: AI prompts must use the filmmaker's actual film data, not hardcoded content
  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const all = await base44.entities.SiteSettings.list();
        const map = {};
        all.forEach(s => { map[s.setting_key] = s.value; });
        setFilmSettings(map);
      } catch {}
    };
    loadSettings();
  }, []);

  // WHAT: Build prompt templates using SiteSettings film data
  // WHY: Each filmmaker configures their own title/genre/synopsis — prompts adapt automatically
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

  const handleGenerate = async (type) => {
    setIsGenerating(true);
    setSelectedType(type.id);
    setGeneratedContent('');
    setCopied(false);

    try {
      const prompt = type.id === 'custom' ? customPrompt : type.prompt;
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setGeneratedContent(response);
    } catch (error) {
      setGeneratedContent('Error generating content. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `publicist-${selectedType}-${Date.now()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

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
              <p className="text-zinc-500 text-sm mt-1">Generate marketing materials and press assets</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Content Type Selection */}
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
                              placeholder="Describe what you'd like to generate... (e.g., 'Write a podcast interview script' or 'Create a press kit one-sheet')"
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

          {/* Generated Content */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg text-white font-light">Generated Content</h2>
              {generatedContent && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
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

            {/* Tips */}
            {!isGenerating && !generatedContent && (
              <Card className="mt-6 bg-zinc-900/50 border-zinc-800">
                <CardContent className="p-6">
                  <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    Pro Tips
                  </h3>
                  <ul className="space-y-2 text-sm text-zinc-400">
                    <li>• Generated content is a starting point - customize it to match your voice</li>
                    <li>• Use the custom option for specific marketing needs</li>
                    <li>• Generate multiple versions and pick the best elements</li>
                    <li>• Copy and paste into your email client or social media scheduler</li>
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