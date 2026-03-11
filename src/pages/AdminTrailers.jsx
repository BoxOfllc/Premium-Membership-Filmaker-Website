// WHAT: Admin page for managing OTT-hosted trailer cuts (HLS streams)
// WHY: Filmmakers need to add/edit/remove trailer cuts (1:30, 60s, 30s, 15s spots)
//      and designate which one is the default and which plays as the hero background.
//      All trailer URLs point to the OTT platform (TVStartup CDN .m3u8 streams).

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Star, Monitor, Save, Loader2, Film, GripVertical } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import ClapprPlayer from '../components/shared/ClapprPlayer';

export default function AdminTrailers() {
  const [trailers, setTrailers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingTrailer, setEditingTrailer] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    checkAuth();
    loadTrailers();
  }, []);

  const checkAuth = async () => {
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  const loadTrailers = async () => {
    const data = await base44.entities.FilmTrailer.list('display_order');
    setTrailers(data || []);
    setIsLoading(false);
  };

  // WHAT: Create a new blank trailer record for the admin to fill in
  const handleAdd = () => {
    setEditingTrailer({
      label: '',
      duration_seconds: null,
      hls_url: '',
      is_default: false,
      is_hero_background: false,
      display_order: trailers.length,
      is_active: true,
      notes: '',
    });
    setPreviewUrl(null);
  };

  // WHAT: Save a trailer — create new or update existing
  const handleSave = async () => {
    if (!editingTrailer.label || !editingTrailer.hls_url) return;
    setIsSaving(true);

    // WHAT: If marking as default, unmark any other default trailer first
    // WHY: Only one trailer should be the default at a time
    if (editingTrailer.is_default) {
      const currentDefault = trailers.find(t => t.is_default && t.id !== editingTrailer.id);
      if (currentDefault) {
        await base44.entities.FilmTrailer.update(currentDefault.id, { is_default: false });
      }
    }

    // WHAT: If marking as hero background, unmark any other hero trailer
    if (editingTrailer.is_hero_background) {
      const currentHero = trailers.find(t => t.is_hero_background && t.id !== editingTrailer.id);
      if (currentHero) {
        await base44.entities.FilmTrailer.update(currentHero.id, { is_hero_background: false });
      }
    }

    const payload = {
      label: editingTrailer.label,
      duration_seconds: editingTrailer.duration_seconds ? Number(editingTrailer.duration_seconds) : null,
      hls_url: editingTrailer.hls_url,
      is_default: editingTrailer.is_default,
      is_hero_background: editingTrailer.is_hero_background,
      display_order: editingTrailer.display_order,
      is_active: editingTrailer.is_active,
      notes: editingTrailer.notes || '',
    };

    if (editingTrailer.id) {
      await base44.entities.FilmTrailer.update(editingTrailer.id, payload);
    } else {
      await base44.entities.FilmTrailer.create(payload);
    }

    setEditingTrailer(null);
    setPreviewUrl(null);
    setIsSaving(false);
    await loadTrailers();
  };

  const handleDelete = async (trailer) => {
    if (!window.confirm(`Delete "${trailer.label}"? This cannot be undone.`)) return;
    await base44.entities.FilmTrailer.delete(trailer.id);
    await loadTrailers();
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '—';
    if (seconds >= 60) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return secs > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${mins}:00`;
    }
    return `0:${String(seconds).padStart(2, '0')}`;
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
                <h1 className="text-2xl font-light text-white flex items-center gap-2">
                  <Film className="w-6 h-6 text-red-400" />
                  Trailer Manager
                </h1>
                <p className="text-zinc-500 text-sm mt-1">
                  Manage OTT-hosted trailer cuts (HLS streams from TVStartup)
                </p>
              </div>
            </div>
            <Button onClick={handleAdd} className="bg-red-600 hover:bg-red-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Trailer Cut
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">Loading trailers...</div>
        ) : (
          <>
            {/* Edit/Create Form */}
            {editingTrailer && (
              <Card className="bg-zinc-900 border-zinc-800 mb-8">
                <CardHeader>
                  <CardTitle className="text-white font-light">
                    {editingTrailer.id ? 'Edit Trailer' : 'New Trailer Cut'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-zinc-400">Label *</Label>
                      <p className="text-xs text-zinc-600 mb-1">e.g., "Full Trailer", "60s Spot", "15s Teaser"</p>
                      <Input
                        value={editingTrailer.label}
                        onChange={(e) => setEditingTrailer({ ...editingTrailer, label: e.target.value })}
                        placeholder="Full Trailer"
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-zinc-400">Duration (seconds)</Label>
                      <p className="text-xs text-zinc-600 mb-1">90 = 1:30, 60 = 1:00, 30 = 0:30, 15 = 0:15</p>
                      <Input
                        type="number"
                        value={editingTrailer.duration_seconds || ''}
                        onChange={(e) => setEditingTrailer({ ...editingTrailer, duration_seconds: e.target.value })}
                        placeholder="90"
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-zinc-400">HLS Stream URL (.m3u8) *</Label>
                    <p className="text-xs text-zinc-600 mb-1">
                      From your OTT platform (TVStartup CDN) — must end in .m3u8
                    </p>
                    <Input
                      value={editingTrailer.hls_url}
                      onChange={(e) => setEditingTrailer({ ...editingTrailer, hls_url: e.target.value })}
                      placeholder="https://vod-lb-cdn.tvstartupengine.com/.../stream.m3u8"
                      className="bg-zinc-800 border-zinc-700 text-white font-mono text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={editingTrailer.is_default}
                        onCheckedChange={(v) => setEditingTrailer({ ...editingTrailer, is_default: v })}
                      />
                      <div>
                        <span className="text-sm text-zinc-300 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-400" /> Default Trailer
                        </span>
                        <p className="text-xs text-zinc-600">Plays when "Watch Trailer" is clicked</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={editingTrailer.is_hero_background}
                        onCheckedChange={(v) => setEditingTrailer({ ...editingTrailer, is_hero_background: v })}
                      />
                      <div>
                        <span className="text-sm text-zinc-300 flex items-center gap-1">
                          <Monitor className="w-3.5 h-3.5 text-blue-400" /> Hero Background
                        </span>
                        <p className="text-xs text-zinc-600">Plays muted on homepage background</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={editingTrailer.is_active}
                        onCheckedChange={(v) => setEditingTrailer({ ...editingTrailer, is_active: v })}
                      />
                      <span className="text-sm text-zinc-300">Active</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-zinc-400">Notes (internal only)</Label>
                    <Textarea
                      value={editingTrailer.notes || ''}
                      onChange={(e) => setEditingTrailer({ ...editingTrailer, notes: e.target.value })}
                      placeholder="e.g., Cut approved by distributor on 3/10"
                      className="bg-zinc-800 border-zinc-700 text-white h-16"
                    />
                  </div>

                  {/* Preview */}
                  {editingTrailer.hls_url && (
                    <div>
                      <Label className="text-zinc-400 mb-2 block">Preview</Label>
                      {previewUrl === editingTrailer.hls_url ? (
                        <div className="aspect-video bg-black rounded-lg overflow-hidden border border-zinc-800">
                          <ClapprPlayer
                            source={editingTrailer.hls_url}
                            autoPlay={false}
                            muted={false}
                            controls={true}
                          />
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setPreviewUrl(editingTrailer.hls_url)}
                          className="border-zinc-700 text-zinc-300"
                        >
                          Load Preview
                        </Button>
                      )}
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                    <Button
                      variant="outline"
                      onClick={() => { setEditingTrailer(null); setPreviewUrl(null); }}
                      className="border-zinc-700 text-zinc-300"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={isSaving || !editingTrailer.label || !editingTrailer.hls_url}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {isSaving ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                      ) : (
                        <><Save className="w-4 h-4 mr-2" /> Save Trailer</>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Trailer List */}
            {trailers.length === 0 && !editingTrailer ? (
              <div className="text-center py-16 text-zinc-500">
                <Film className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p className="text-lg mb-2">No trailers yet</p>
                <p className="text-sm mb-6">Add your first trailer cut from the OTT platform</p>
                <Button onClick={handleAdd} className="bg-red-600 hover:bg-red-700">
                  <Plus className="w-4 h-4 mr-2" /> Add Trailer Cut
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {trailers.map((trailer) => (
                  <Card key={trailer.id} className="bg-zinc-900 border-zinc-800">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <GripVertical className="w-4 h-4 text-zinc-600" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-white font-medium">{trailer.label}</span>
                              {trailer.duration_seconds && (
                                <Badge variant="outline" className="text-zinc-400 border-zinc-700 text-xs">
                                  {formatDuration(trailer.duration_seconds)}
                                </Badge>
                              )}
                              {trailer.is_default && (
                                <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs">
                                  <Star className="w-3 h-3 mr-1" /> Default
                                </Badge>
                              )}
                              {trailer.is_hero_background && (
                                <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-xs">
                                  <Monitor className="w-3 h-3 mr-1" /> Hero BG
                                </Badge>
                              )}
                              {!trailer.is_active && (
                                <Badge className="bg-zinc-500/20 text-zinc-400 border-zinc-500/30 text-xs">
                                  Inactive
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-zinc-600 mt-1 font-mono truncate max-w-lg">
                              {trailer.hls_url}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => { setEditingTrailer({ ...trailer }); setPreviewUrl(null); }}
                            className="text-zinc-400 hover:text-white"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(trailer)}
                            className="text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Info Card */}
            <Card className="mt-8 bg-zinc-900/50 border-zinc-800">
              <CardContent className="p-6">
                <h3 className="text-white font-medium mb-2">How Trailers Work</h3>
                <ul className="text-zinc-500 text-sm space-y-1.5">
                  <li>• <strong className="text-zinc-300">Default Trailer</strong> — plays when a visitor clicks "Watch Trailer" on the homepage</li>
                  <li>• <strong className="text-zinc-300">Hero Background</strong> — plays muted and looping behind the hero section (desktop only)</li>
                  <li>• <strong className="text-zinc-300">Multiple cuts</strong> — visitors can switch between cuts in the trailer modal</li>
                  <li>• <strong className="text-zinc-300">HLS URL</strong> — must be a .m3u8 stream from your OTT platform (TVStartup CDN)</li>
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}