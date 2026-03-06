import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Trash2, Sparkles, ExternalLink,
  Search, Loader2, Check, Image as ImageIcon
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function AdminSEO() {
  const [seoPages, setSeoPages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mediaAssets, setMediaAssets] = useState([]);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAutoSuggesting, setIsAutoSuggesting] = useState(false);

  useEffect(() => {
    checkAuth();
    loadSEO();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        await base44.auth.redirectToLogin(window.location.href);
      }
    } catch (error) {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  const loadSEO = async () => {
    try {
      const [seoData, mediaData] = await Promise.all([
        base44.entities.SEO.list('-created_date'),
        base44.entities.MediaAsset.list('-created_date')
      ]);
      setSeoPages(seoData);
      setMediaAssets(mediaData);
    } catch (error) {
      console.error('Error loading SEO:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageSelect = (asset) => {
    setSelectedImage(asset.file_url);
    document.getElementById('og_image').value = asset.file_url;
    setShowMediaPicker(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const seoData = {
      page_path: formData.get('page_path'),
      meta_title: formData.get('meta_title'),
      meta_description: formData.get('meta_description'),
      meta_keywords: formData.get('meta_keywords'),
      og_image: formData.get('og_image') || null,
      is_active: formData.get('is_active') === 'on'
    };

    try {
      if (editingPage) {
        await base44.entities.SEO.update(editingPage.id, seoData);
      } else {
        await base44.entities.SEO.create(seoData);
      }
      
      setShowAdd(false);
      setEditingPage(null);
      loadSEO();
    } catch (error) {
      console.error('Error saving SEO:', error);
      alert('Error saving SEO data');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this SEO configuration?')) return;
    
    try {
      await base44.entities.SEO.delete(id);
      loadSEO();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleEdit = (page) => {
    setEditingPage(page);
    setShowAdd(true);
  };

  const generateWithAI = async (pagePath) => {
    setIsGenerating(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate SEO metadata for the "${pagePath}" page of the independent film "Seed of Doubt" - a psychological thriller about a couple trapped by a dangerous therapist. Create compelling, search-optimized content.`,
        response_json_schema: {
          type: "object",
          properties: {
            meta_title: { type: "string" },
            meta_description: { type: "string" },
            meta_keywords: { type: "string" }
          }
        }
      });

      // Pre-fill form with AI-generated content
      document.getElementById('meta_title').value = result.meta_title;
      document.getElementById('meta_description').value = result.meta_description;
      document.getElementById('meta_keywords').value = result.meta_keywords;
    } catch (error) {
      console.error('Error generating SEO:', error);
      alert('Error generating SEO content');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAutoSuggestSEO = async () => {
    setIsAutoSuggesting(true);
    try {
      // Known public pages in the app
      const allPages = ['/Home', '/BuyTicket', '/Merchandise', '/WatchFilm', '/WatchMovie', '/VideoPlayer'];
      const existingPaths = seoPages.map(p => p.page_path);
      const missingPages = allPages.filter(p => !existingPaths.includes(p));

      if (missingPages.length === 0) {
        alert('All known pages already have SEO configurations!');
        setIsAutoSuggesting(false);
        return;
      }

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate SEO metadata for the following pages of an independent psychological thriller film website. The film is available on BLOXoffice for streaming and physical media purchase. Generate compelling, search-optimized content for each page.

Pages needing SEO: ${missingPages.join(', ')}

Page descriptions:
- /Home: Main landing page with trailer, synopsis, cast, and purchase options
- /BuyTicket: Page to purchase streaming tickets (lifetime or time-limited)
- /Merchandise: Physical and digital merchandise store (DVD, Blu-ray, VHS, posters)
- /WatchFilm: Ticket-gated video player for watching the film
- /WatchMovie: Alternative ticket-gated video player
- /VideoPlayer: Direct video playback page

Return SEO data for ONLY these pages: ${missingPages.join(', ')}`,
        response_json_schema: {
          type: "object",
          properties: {
            pages: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  page_path: { type: "string" },
                  meta_title: { type: "string" },
                  meta_description: { type: "string" },
                  meta_keywords: { type: "string" }
                },
                required: ["page_path", "meta_title", "meta_description", "meta_keywords"]
              }
            }
          }
        }
      });

      if (result?.pages && result.pages.length > 0) {
        for (const page of result.pages) {
          await base44.entities.SEO.create({
            page_path: page.page_path,
            meta_title: page.meta_title,
            meta_description: page.meta_description,
            meta_keywords: page.meta_keywords,
            is_active: true
          });
        }
        alert(`Created SEO configurations for ${result.pages.length} pages!`);
        loadSEO();
      }
    } catch (error) {
      console.error('Error auto-suggesting SEO:', error);
      alert('Error generating SEO suggestions. Please try again.');
    } finally {
      setIsAutoSuggesting(false);
    }
  };

  const toggleActive = async (page) => {
    try {
      await base44.entities.SEO.update(page.id, {
        is_active: !page.is_active
      });
      loadSEO();
    } catch (error) {
      console.error('Error updating:', error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white">SEO Manager</h1>
                <p className="text-zinc-500 text-sm mt-1">Optimize search engine visibility</p>
              </div>
            </div>
            <div className="flex gap-2">
              <a 
                href={`${window.location.origin}/api/functions/generateSitemap`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" className="border-zinc-700 text-zinc-300">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Sitemap
                </Button>
              </a>
              <Button
                variant="outline"
                className="border-purple-700 text-purple-300 hover:bg-purple-900/20"
                onClick={handleAutoSuggestSEO}
                disabled={isAutoSuggesting}
              >
                {isAutoSuggesting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 mr-2" />
                )}
                AI Suggest All Pages
              </Button>
              <Dialog open={showAdd} onOpenChange={(open) => {
                setShowAdd(open);
                if (!open) setEditingPage(null);
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Page SEO
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-white">
                      {editingPage ? 'Edit SEO Configuration' : 'Add Page SEO'}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="page_path" className="text-zinc-400">Page Path *</Label>
                      <Input
                        id="page_path"
                        name="page_path"
                        placeholder="/Home"
                        defaultValue={editingPage?.page_path}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label htmlFor="meta_title" className="text-zinc-400">Meta Title *</Label>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => generateWithAI(document.getElementById('page_path').value)}
                          disabled={isGenerating}
                          className="text-purple-400 hover:text-purple-300"
                        >
                          {isGenerating ? (
                            <Loader2 className="w-3 h-3 animate-spin mr-1" />
                          ) : (
                            <Sparkles className="w-3 h-3 mr-1" />
                          )}
                          Generate with AI
                        </Button>
                      </div>
                      <Input
                        id="meta_title"
                        name="meta_title"
                        placeholder="Seed of Doubt | Psychological Thriller"
                        defaultValue={editingPage?.meta_title}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="meta_description" className="text-zinc-400">Meta Description *</Label>
                      <Textarea
                        id="meta_description"
                        name="meta_description"
                        placeholder="A gripping psychological thriller about a couple trapped by their therapist..."
                        defaultValue={editingPage?.meta_description}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white h-24"
                      />
                      <p className="text-xs text-zinc-600 mt-1">150-160 characters recommended</p>
                    </div>
                    <div>
                      <Label htmlFor="meta_keywords" className="text-zinc-400">Keywords</Label>
                      <Input
                        id="meta_keywords"
                        name="meta_keywords"
                        placeholder="psychological thriller, independent film, suspense"
                        defaultValue={editingPage?.meta_keywords}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="og_image" className="text-zinc-400">Open Graph Image URL</Label>
                      <div className="flex gap-2">
                        <Input
                          id="og_image"
                          name="og_image"
                          placeholder="https://... or select from media manager"
                          defaultValue={editingPage?.og_image}
                          className="bg-zinc-800 border-zinc-700 text-white flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowMediaPicker(!showMediaPicker)}
                          className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                        >
                          <ImageIcon className="w-4 h-4" />
                        </Button>
                      </div>
                      {showMediaPicker && (
                        <div className="mt-2 p-3 bg-zinc-800 border border-zinc-700 rounded-lg max-h-64 overflow-y-auto">
                          <p className="text-xs text-zinc-400 mb-2">Select from Media Manager:</p>
                          <div className="grid grid-cols-3 gap-2">
                            {mediaAssets.map((asset) => (
                              <div
                                key={asset.id}
                                onClick={() => handleImageSelect(asset)}
                                className="relative group cursor-pointer rounded-md overflow-hidden hover:ring-2 hover:ring-red-500 transition-all"
                              >
                                <img
                                  src={asset.file_url}
                                  alt={asset.title}
                                  className="w-full h-20 object-cover"
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <Check className="w-5 h-5 text-white" />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch 
                        id="is_active" 
                        name="is_active" 
                        defaultChecked={editingPage?.is_active ?? true}
                      />
                      <Label htmlFor="is_active" className="text-zinc-400">Active</Label>
                    </div>
                    <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">
                      {editingPage ? 'Update' : 'Create'} SEO Configuration
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">Loading...</div>
        ) : seoPages.length === 0 ? (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-12 text-center">
              <Search className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500 mb-2">No SEO configurations yet</p>
              <p className="text-zinc-600 text-sm">Add SEO metadata to improve search visibility</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {seoPages.map((page) => (
              <Card key={page.id} className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-white font-medium">{page.page_path}</CardTitle>
                        {page.is_active ? (
                          <span className="flex items-center gap-1 text-xs text-green-400">
                            <Check className="w-3 h-3" />
                            Active
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-600">Inactive</span>
                        )}
                      </div>
                      <h3 className="text-sm font-medium text-zinc-300 mb-1">{page.meta_title}</h3>
                      <p className="text-sm text-zinc-500">{page.meta_description}</p>
                      {page.meta_keywords && (
                        <p className="text-xs text-zinc-600 mt-2">
                          Keywords: {page.meta_keywords}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleActive(page)}
                        className="text-zinc-400 hover:text-white"
                      >
                        <Switch checked={page.is_active} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(page)}
                        className="text-zinc-400 hover:text-white"
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(page.id)}
                        className="text-zinc-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}