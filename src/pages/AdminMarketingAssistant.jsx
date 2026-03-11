// WHAT: AI Marketing Assistant — generates campaigns, calendars, budgets, and outreach templates
// WHY: All AI prompts use film data from SiteSettings so each filmmaker gets personalized content
import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { 
  ArrowLeft, Sparkles, Megaphone, Calendar, DollarSign, 
  Mail, Copy, Download, Loader2, CheckCircle2, Target,
  TrendingUp, Users, FileText, ExternalLink
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminMarketingAssistant() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('campaign');
  const [filmSettings, setFilmSettings] = useState({});

  // Campaign form state
  const [campaignGoal, setCampaignGoal] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');

  // Calendar form state
  const [calendarGoal, setCalendarGoal] = useState('');
  const [calendarDuration, setCalendarDuration] = useState('');
  const [platforms, setPlatforms] = useState('');

  // Budget form state
  const [totalBudget, setTotalBudget] = useState('');
  const [budgetGoals, setBudgetGoals] = useState('');

  // Outreach form state
  const [outreachType, setOutreachType] = useState('festival');
  const [outreachDetails, setOutreachDetails] = useState('');

  // Press Kit form state
  const [pressKitSaving, setPressKitSaving] = useState(false);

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

  const handleGenerateCampaign = async () => {
    if (!campaignGoal || !targetAudience) {
      alert('Please fill in campaign goal and target audience');
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');
    setCopied(false);

    try {
      // WHAT: Build AI prompt using film data from SiteSettings
      // WHY: Each filmmaker deployment has different film details — never hardcode
      const filmTitle = filmSettings.film_title || 'the film';
      const genres = filmSettings.film_genres || 'Independent Film';
      const director = filmSettings.film_director || '';
      const synopsis = filmSettings.film_synopsis_short || '';
      const prompt = `Create a comprehensive marketing campaign plan for the ${genres.toLowerCase()} film "${filmTitle}".

Campaign Goal: ${campaignGoal}
Target Audience: ${targetAudience}
Budget: ${budget || 'Not specified'}
Timeline: ${timeline || 'Flexible'}

Film Details:
- Title: ${filmTitle}
- Genre: ${genres}
${director ? `- Director: ${director}` : ''}
${synopsis ? `- Synopsis: ${synopsis}` : ''}
- Available on: BLOXoffice independent distribution platform

Please provide:
1. Campaign Overview & Strategy
2. Key Messaging & Positioning
3. Target Audience Segments
4. Campaign Phases & Timeline
5. Tactics & Channels (with specific action items)
6. Success Metrics & KPIs
7. Risk Mitigation Strategies

Make it actionable and specific to independent film marketing.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setGeneratedContent(response);
    } catch (error) {
      setGeneratedContent('Error generating campaign. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateCalendar = async () => {
    if (!calendarGoal || !calendarDuration) {
      alert('Please fill in campaign goal and duration');
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');
    setCopied(false);

    try {
      const filmTitle = filmSettings.film_title || 'the film';
      const genres = filmSettings.film_genres || 'Independent Film';
      const prompt = `Create a detailed social media content calendar for "${filmTitle}", a ${genres.toLowerCase()} film.

Campaign Goal: ${calendarGoal}
Duration: ${calendarDuration}
Platforms: ${platforms || 'Instagram, Twitter, Facebook, TikTok'}

Film Details:
- Title: ${filmTitle}
- Genre: ${genres}
- Available on: BLOXoffice

Provide a day-by-day content calendar with:
1. Date & Day of Week
2. Platform
3. Content Type (post, story, reel, video, etc.)
4. Content Description
5. Caption/Copy
6. Hashtags
7. Call-to-Action
8. Best Posting Time

Include variety: behind-the-scenes, cast spotlights, quotes, trivia, polls, user engagement prompts, countdown posts, and promotional content. Format as a table or organized schedule.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setGeneratedContent(response);
    } catch (error) {
      setGeneratedContent('Error generating calendar. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateBudget = async () => {
    if (!totalBudget) {
      alert('Please enter total marketing budget');
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');
    setCopied(false);

    try {
      const filmTitle = filmSettings.film_title || 'the film';
      const genres = filmSettings.film_genres || 'Independent Film';
      const prompt = `Create a strategic budget allocation plan for marketing "${filmTitle}", an independent ${genres.toLowerCase()} film.

Total Marketing Budget: $${totalBudget}
Campaign Goals: ${budgetGoals || 'Maximize reach and ticket sales'}

Film Context:
- Independent ${genres.toLowerCase()} film
- Available on BLOXoffice independent distribution platform
- Target: Genre fans, indie film enthusiasts

Provide:
1. Recommended Budget Allocation by Channel (with % and dollar amounts)
   - Social Media Advertising (Meta, TikTok, Twitter)
   - Digital Marketing (Google Ads, YouTube)
   - Public Relations & Press
   - Influencer Partnerships
   - Film Festival Submissions
   - Email Marketing
   - Content Creation
   - Other/Contingency

2. Channel Strategy & Justification for each allocation

3. Expected ROI and reach estimates for each channel

4. Phased spending plan (pre-launch, launch, post-launch)

5. Key considerations for independent film marketing budget

Format as clear sections with dollar amounts and percentages.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setGeneratedContent(response);
    } catch (error) {
      setGeneratedContent('Error generating budget plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateOutreach = async () => {
    if (!outreachDetails) {
      alert('Please provide outreach details');
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');
    setCopied(false);

    try {
      // WHAT: Build outreach prompts using film data from SiteSettings
      // WHY: Each filmmaker deployment has different film details — never hardcode
      const filmTitle = filmSettings.film_title || 'the film';
      const genres = filmSettings.film_genres || 'Independent Film';
      const director = filmSettings.film_director || '';
      const synopsis = filmSettings.film_synopsis_short || '';
      const imdbUrl = filmSettings.imdb_url || '';
      const canonicalUrl = filmSettings.canonical_url || '';

      const outreachPrompts = {
        festival: `Write a compelling film festival submission package for "${filmTitle}", including:
1. Cover Letter/Pitch Email
2. Director's Statement
3. Film Synopsis (short and long versions)
4. Production Notes
5. Key Credits
6. Festival Strategy Notes

Details: ${outreachDetails}`,

        press: `Write professional press outreach templates for "${filmTitle}", including:
1. Press Release
2. Media Pitch Email
3. Review Request Email
4. Interview Request Template
5. Press Kit Overview

Details: ${outreachDetails}`,

        influencer: `Create influencer outreach templates for promoting "${filmTitle}", including:
1. Initial Outreach Email
2. Partnership Proposal
3. Screening Invitation
4. Content Collaboration Ideas
5. Follow-up Templates

Details: ${outreachDetails}`,

        distributor: `Write distributor and platform outreach materials for "${filmTitle}", including:
1. Pitch Email
2. Film Package Summary
3. Market Positioning
4. Distribution Strategy Proposal
5. Success Metrics

Details: ${outreachDetails}`
      };

      const basePrompt = outreachPrompts[outreachType];
      const prompt = `${basePrompt}

Film Details:
- Title: ${filmTitle}
- Genre: ${genres}
${director ? `- Director: ${director}` : ''}
${synopsis ? `- Synopsis: ${synopsis}` : ''}
- Distribution: Available on BLOXoffice independent distribution platform
${canonicalUrl ? `- Website: ${canonicalUrl}` : ''}
${imdbUrl ? `- IMDb: ${imdbUrl}` : ''}

Make it professional, compelling, and tailored for ${outreachType} purposes. Include multiple template variations where appropriate.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setGeneratedContent(response);
    } catch (error) {
      setGeneratedContent('Error generating outreach materials. Please try again.');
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
    a.download = `marketing-${activeTab}-${Date.now()}.txt`;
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
                AI Marketing Assistant
              </h1>
              <p className="text-zinc-500 text-sm mt-1">Strategic campaign planning and content generation</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Panel */}
          <div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-5 bg-zinc-900 mb-6">
                <TabsTrigger value="campaign" className="data-[state=active]:bg-zinc-800">
                  <Megaphone className="w-4 h-4 mr-2" />
                  Campaign
                </TabsTrigger>
                <TabsTrigger value="calendar" className="data-[state=active]:bg-zinc-800">
                  <Calendar className="w-4 h-4 mr-2" />
                  Calendar
                </TabsTrigger>
                <TabsTrigger value="budget" className="data-[state=active]:bg-zinc-800">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Budget
                </TabsTrigger>
                <TabsTrigger value="outreach" className="data-[state=active]:bg-zinc-800">
                  <Mail className="w-4 h-4 mr-2" />
                  Outreach
                </TabsTrigger>
                <TabsTrigger value="presskit" className="data-[state=active]:bg-zinc-800">
                  <FileText className="w-4 h-4 mr-2" />
                  Press Kit
                </TabsTrigger>
              </TabsList>

              <TabsContent value="campaign">
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-white font-light flex items-center gap-2">
                      <Target className="w-5 h-5 text-purple-400" />
                      Marketing Campaign Generator
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-zinc-400">Campaign Goal *</Label>
                      <Textarea
                        placeholder="e.g., Drive 10,000 ticket sales in first month, Build buzz for festival premiere, Grow social following to 50k..."
                        value={campaignGoal}
                        onChange={(e) => setCampaignGoal(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white min-h-20"
                      />
                    </div>
                    <div>
                      <Label className="text-zinc-400">Target Audience *</Label>
                      <Textarea
                        placeholder="e.g., Horror fans 25-45, indie film enthusiasts, psychological thriller lovers, film festival attendees..."
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white min-h-20"
                      />
                    </div>
                    <div>
                      <Label className="text-zinc-400">Budget (Optional)</Label>
                      <Input
                        placeholder="e.g., $5,000 - $10,000"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-zinc-400">Timeline (Optional)</Label>
                      <Input
                        placeholder="e.g., 3 months, Q1 2025, Pre-festival launch..."
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <Button
                      onClick={handleGenerateCampaign}
                      disabled={isGenerating}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                      {isGenerating && activeTab === 'campaign' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating Campaign...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Generate Campaign Plan
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="calendar">
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-white font-light flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-400" />
                      Social Media Calendar
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-zinc-400">Campaign Goal *</Label>
                      <Textarea
                        placeholder="e.g., Build awareness for premiere, Drive ticket sales, Engage with fan community..."
                        value={calendarGoal}
                        onChange={(e) => setCalendarGoal(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white min-h-20"
                      />
                    </div>
                    <div>
                      <Label className="text-zinc-400">Duration *</Label>
                      <Input
                        placeholder="e.g., 30 days, 2 weeks before premiere, 3 months..."
                        value={calendarDuration}
                        onChange={(e) => setCalendarDuration(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-zinc-400">Platforms (Optional)</Label>
                      <Input
                        placeholder="Default: Instagram, Twitter, Facebook, TikTok"
                        value={platforms}
                        onChange={(e) => setPlatforms(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <Button
                      onClick={handleGenerateCalendar}
                      disabled={isGenerating}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      {isGenerating && activeTab === 'calendar' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating Calendar...
                        </>
                      ) : (
                        <>
                          <Calendar className="w-4 h-4 mr-2" />
                          Generate Content Calendar
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="budget">
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-white font-light flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-400" />
                      Budget Allocation Strategy
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-zinc-400">Total Marketing Budget *</Label>
                      <Input
                        type="number"
                        placeholder="e.g., 10000"
                        value={totalBudget}
                        onChange={(e) => setTotalBudget(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-zinc-400">Campaign Goals (Optional)</Label>
                      <Textarea
                        placeholder="e.g., Maximize ticket sales, Build long-term audience, Festival awareness..."
                        value={budgetGoals}
                        onChange={(e) => setBudgetGoals(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white min-h-20"
                      />
                    </div>
                    <Button
                      onClick={handleGenerateBudget}
                      disabled={isGenerating}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {isGenerating && activeTab === 'budget' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating Budget Plan...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-4 h-4 mr-2" />
                          Generate Budget Plan
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="outreach">
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-white font-light flex items-center gap-2">
                      <Mail className="w-5 h-5 text-red-400" />
                      Outreach Templates
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-zinc-400">Outreach Type *</Label>
                      <select
                        value={outreachType}
                        onChange={(e) => setOutreachType(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                      >
                        <option value="festival">Film Festival Submission</option>
                        <option value="press">Press & Media Outreach</option>
                        <option value="influencer">Influencer Partnerships</option>
                        <option value="distributor">Distributor Pitch</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-zinc-400">Additional Details *</Label>
                      <Textarea
                        placeholder="e.g., Targeting Sundance and SXSW, Need templates for genre-specific press, Looking for horror influencers with 10k+ followers..."
                        value={outreachDetails}
                        onChange={(e) => setOutreachDetails(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white min-h-32"
                      />
                    </div>
                    <Button
                      onClick={handleGenerateOutreach}
                      disabled={isGenerating}
                      className="w-full bg-red-600 hover:bg-red-700"
                    >
                      {isGenerating && activeTab === 'outreach' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating Templates...
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4 mr-2" />
                          Generate Outreach Templates
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="presskit">
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-white font-light flex items-center gap-2">
                      <FileText className="w-5 h-5 text-amber-400" />
                      AI Press Kit Generator
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-zinc-400">
                      Generate a complete press kit using your film's metadata from Site Settings. 
                      The generated content will be displayed in the output panel — copy, download, 
                      or save directly to your Press Kit page.
                    </p>
                    <Button
                      onClick={async () => {
                        setIsGenerating(true);
                        setGeneratedContent('');
                        setCopied(false);
                        const filmTitle = filmSettings.film_title || 'the film';
                        const genres = filmSettings.film_genres || 'Independent Film';
                        const director = filmSettings.film_director || '';
                        const synopsis = filmSettings.film_synopsis_short || '';
                        const stars = filmSettings.film_stars || '';
                        const imdbUrl = filmSettings.imdb_url || '';
                        const canonicalUrl = filmSettings.canonical_url || '';
                        const tagline = filmSettings.film_tagline || '';

                        const prompt = `Generate a complete, professional electronic press kit (EPK) for the independent film "${filmTitle}".

Film Details:
- Title: ${filmTitle}
- Genre: ${genres}
${director ? `- Director: ${director}` : ''}
${stars ? `- Cast: ${stars}` : ''}
${synopsis ? `- Synopsis: ${synopsis}` : ''}
${tagline ? `- Tagline: ${tagline}` : ''}
- Distribution: Available on BLOXoffice independent distribution platform
${canonicalUrl ? `- Official Website: ${canonicalUrl}` : ''}
${imdbUrl ? `- IMDb: ${imdbUrl}` : ''}

Please generate these sections:
1. **One-Line Logline** (25 words or less)
2. **Short Synopsis** (100 words)
3. **Long Synopsis** (300 words)
4. **Director's Statement** (200 words — creative vision, inspiration, themes)
5. **Production Notes** (150 words — how the film was made, challenges, unique aspects)
6. **Key Credits** (Director, Writer, Producer, Cast — formatted professionally)
7. **Technical Specifications** (Runtime, Format, Aspect Ratio, Sound — use standard indie film specs if unknown)
8. **Press Release** (professional, ready to send to media — 400 words, includes quotes from director)
9. **Interview Talking Points** (10 suggested questions for press interviews)
10. **Social Media Kit** (5 ready-to-post social captions for different platforms)

Format as clean Markdown with clear headers.`;

                        try {
                          const response = await base44.integrations.Core.InvokeLLM({
                            prompt,
                            add_context_from_internet: false,
                          });
                          setGeneratedContent(response);
                        } catch {
                          setGeneratedContent('Error generating press kit. Please try again.');
                        } finally {
                          setIsGenerating(false);
                        }
                      }}
                      disabled={isGenerating}
                      className="w-full bg-amber-600 hover:bg-amber-700"
                    >
                      {isGenerating && activeTab === 'presskit' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating Press Kit...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Generate Complete Press Kit
                        </>
                      )}
                    </Button>
                    <div className="border-t border-zinc-800 pt-4">
                      <p className="text-xs text-zinc-500">
                        💡 After generating, use the "Download" button to save as a text file, or visit the{' '}
                        <Link to="/PressKit" className="text-red-400 hover:underline">Press Kit</Link>{' '}
                        page to see how it looks publicly. To populate the public press kit, upload
                        downloadable media assets in the{' '}
                        <Link to="/AdminMedia" className="text-red-400 hover:underline">Media Manager</Link>{' '}
                        and mark them as "downloadable."
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Output Panel */}
          <div>
            {/* BLOXoffice Ecosystem Companion Tools */}
            <Card className="bg-zinc-900 border-zinc-800 mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-white font-light text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-red-400" />
                  BLOXoffice Ecosystem — Companion Tools
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <a 
                  href="https://film-plan-go.base44.app/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors group"
                >
                  <div>
                    <p className="text-white text-sm font-medium">Film Plan & Go</p>
                    <p className="text-xs text-zinc-500">Production planning and logistics for filmmakers</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                </a>
                <a 
                  href="https://film-fest-pro.base44.app/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors group"
                >
                  <div>
                    <p className="text-white text-sm font-medium">Film Fest Pro</p>
                    <p className="text-xs text-zinc-500">Film festival submission tracking and management</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                </a>
                <p className="text-xs text-zinc-600 pt-1">Part of the BLOXoffice independent filmmaker ecosystem</p>
              </CardContent>
            </Card>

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

            <Card className="bg-zinc-900 border-zinc-800 min-h-[600px]">
              <CardContent className="p-6">
                {isGenerating ? (
                  <div className="flex flex-col items-center justify-center py-32 text-center">
                    <Loader2 className="w-12 h-12 text-purple-400 animate-spin mb-4" />
                    <p className="text-zinc-400">Generating your marketing content...</p>
                    <p className="text-zinc-600 text-sm mt-2">This may take 10-20 seconds</p>
                  </div>
                ) : generatedContent ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <div className="text-zinc-300 whitespace-pre-wrap leading-relaxed">
                      {generatedContent}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-32">
                    <Sparkles className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                    <p className="text-zinc-500">Select a tool and fill in the details to generate content</p>
                    <p className="text-zinc-600 text-sm mt-2">AI-powered marketing strategy at your fingertips</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}