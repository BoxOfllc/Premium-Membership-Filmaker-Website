import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import imageCompression from 'browser-image-compression';
import { 
  Upload, ArrowLeft, Trash2, Star, Download, 
  Image as ImageIcon, Film, FileImage, Loader2, Pencil 
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function AdminMedia() {
  const [media, setMedia] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    checkAuth();
    loadMedia();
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

  const loadMedia = async () => {
    try {
      const data = await base44.entities.MediaAsset.list('-display_order');
      setMedia(data);
    } catch (error) {
      console.error('Error loading media:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    const formData = new FormData(e.target);
    let file = formData.get('file');

    if (!file) {
      alert('Please select a file');
      setIsUploading(false);
      return;
    }

    try {
      // Auto-compress images if they're over 5MB
      if (file.type.startsWith('image/') && file.size > 5 * 1024 * 1024) {
        const originalSize = (file.size / 1024 / 1024).toFixed(1);
        const originalName = file.name;
        
        const options = {
          maxSizeMB: 4.5,
          maxWidthOrHeight: 1920,
          useWebWorker: true
        };
        
        const compressedBlob = await imageCompression(file, options);
        
        // Convert blob back to File object with original name
        file = new File([compressedBlob], originalName, { 
          type: compressedBlob.type 
        });
        
        const newSize = (file.size / 1024 / 1024).toFixed(1);
        console.log(`Image compressed: ${originalSize}MB → ${newSize}MB`);
      }

      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      await base44.entities.MediaAsset.create({
        title: formData.get('title'),
        type: formData.get('type'),
        description: formData.get('description') || null,
        file_url: file_url,
        is_featured: formData.get('is_featured') === 'on',
        is_downloadable: formData.get('is_downloadable') === 'on',
        display_order: parseInt(formData.get('display_order')) || 0
      });

      setShowUpload(false);
      loadMedia();
      e.target.reset();
    } catch (error) {
      console.error('Error uploading:', error);
      alert(`Error uploading file: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this media asset?')) return;
    
    try {
      await base44.entities.MediaAsset.delete(id);
      loadMedia();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const toggleFeatured = async (item) => {
    try {
      await base44.entities.MediaAsset.update(item.id, {
        is_featured: !item.is_featured
      });
      loadMedia();
    } catch (error) {
      console.error('Error updating:', error);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowEdit(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    const formData = new FormData(e.target);

    try {
      await base44.entities.MediaAsset.update(editingItem.id, {
        title: formData.get('title'),
        type: formData.get('type'),
        description: formData.get('description') || null,
        is_featured: formData.get('is_featured') === 'on',
        is_downloadable: formData.get('is_downloadable') === 'on',
        display_order: parseInt(formData.get('display_order')) || 0
      });

      setShowEdit(false);
      setEditingItem(null);
      loadMedia();
      e.target.reset();
    } catch (error) {
      console.error('Error updating:', error);
      alert(`Error updating: ${error.message}`);
    } finally {
      setIsUploading(false);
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
                <h1 className="text-2xl font-light text-white">Media Manager</h1>
                <p className="text-zinc-500 text-sm mt-1">Upload and manage your media assets</p>
                <Link to="/AdminTrailers" className="text-xs text-red-400 hover:text-red-300 mt-1 inline-block">
                  → Manage OTT Trailer Cuts (HLS Streams)
                </Link>
              </div>
            </div>
            <Dialog open={showUpload} onOpenChange={setShowUpload}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Media
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-900 border-zinc-800 max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-white">Upload New Media</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-medium text-white mb-2">Upload Guidelines</h4>
                    <ul className="text-xs text-zinc-400 space-y-1">
                      <li>• Images over 5MB will be automatically compressed</li>
                      <li>• Recommended formats: JPG, PNG</li>
                      <li>• Videos will be uploaded as-is (keep under 50MB)</li>
                      <li>• Best quality: 1920x1080 or higher resolution</li>
                    </ul>
                  </div>
                  <div>
                    <Label htmlFor="file" className="text-zinc-400">File</Label>
                    <Input
                      id="file"
                      name="file"
                      type="file"
                      required
                      accept="image/*,video/*"
                      className="bg-zinc-800 border-zinc-700 text-white"
                    />
                    <p className="text-xs text-zinc-500 mt-1">Images will auto-compress if needed</p>
                  </div>
                  <div>
                    <Label htmlFor="title" className="text-zinc-400">Title</Label>
                    <Input
                      id="title"
                      name="title"
                      required
                      className="bg-zinc-800 border-zinc-700 text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="type" className="text-zinc-400">Type</Label>
                    <select 
                      name="type" 
                      required
                      className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                    >
                      <option value="">Select type</option>
                      <option value="key_art">Key Art</option>
                      <option value="poster">Poster</option>
                      <option value="still">Still</option>
                      <option value="behind_scenes">Behind Scenes</option>
                      <option value="trailer">Trailer</option>
                      <option value="press_kit">Press Kit</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="description" className="text-zinc-400">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      className="bg-zinc-800 border-zinc-700 text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="display_order" className="text-zinc-400">Display Order</Label>
                    <Input
                      id="display_order"
                      name="display_order"
                      type="number"
                      defaultValue="0"
                      className="bg-zinc-800 border-zinc-700 text-white"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="is_featured" name="is_featured" />
                    <Label htmlFor="is_featured" className="text-zinc-400">Featured on home page</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="is_downloadable" name="is_downloadable" />
                    <Label htmlFor="is_downloadable" className="text-zinc-400">Available for download</Label>
                  </div>
                  <Button type="submit" disabled={isUploading} className="w-full bg-red-600 hover:bg-red-700">
                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Upload'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            {/* Edit Media Dialog */}
            <Dialog open={showEdit} onOpenChange={setShowEdit}>
              <DialogContent className="bg-zinc-900 border-zinc-800 max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-white">Edit Media</DialogTitle>
                </DialogHeader>
                {editingItem && (
                  <form onSubmit={handleUpdate} className="space-y-4">
                    <div>
                      <Label htmlFor="edit-title" className="text-zinc-400">Title</Label>
                      <Input
                        id="edit-title"
                        name="title"
                        defaultValue={editingItem.title}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-type" className="text-zinc-400">Type</Label>
                      <select 
                        id="edit-type"
                        name="type" 
                        defaultValue={editingItem.type}
                        required
                        className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                      >
                        <option value="key_art">Key Art</option>
                        <option value="poster">Poster</option>
                        <option value="still">Still</option>
                        <option value="behind_scenes">Behind Scenes</option>
                        <option value="trailer">Trailer</option>
                        <option value="press_kit">Press Kit</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="edit-description" className="text-zinc-400">Description</Label>
                      <Textarea
                        id="edit-description"
                        name="description"
                        defaultValue={editingItem.description || ''}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-display-order" className="text-zinc-400">Display Order</Label>
                      <Input
                        id="edit-display-order"
                        name="display_order"
                        type="number"
                        defaultValue={editingItem.display_order || 0}
                        className="bg-zinc-800 border-zinc-700 text-white"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="edit-is-featured" 
                        name="is_featured" 
                        defaultChecked={editingItem.is_featured}
                      />
                      <Label htmlFor="edit-is-featured" className="text-zinc-400">Featured on home page</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="edit-is-downloadable" 
                        name="is_downloadable" 
                        defaultChecked={editingItem.is_downloadable}
                      />
                      <Label htmlFor="edit-is-downloadable" className="text-zinc-400">Available for download</Label>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setShowEdit(false);
                          setEditingItem(null);
                        }}
                        className="flex-1 border-zinc-700 text-zinc-300"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={isUploading} 
                        className="flex-1 bg-red-600 hover:bg-red-700"
                      >
                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
                      </Button>
                    </div>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">Loading...</div>
        ) : media.length === 0 ? (
          <div className="text-center py-12">
            <FileImage className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-500">No media uploaded yet</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {media.map((item) => (
              <Card key={item.id} className="bg-zinc-900 border-zinc-800 overflow-hidden group">
                <div className="aspect-square relative bg-zinc-800">
                  <img
                    src={item.file_url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => toggleFeatured(item)}
                      className={item.is_featured ? 'text-yellow-400' : 'text-white'}
                    >
                      <Star className="w-5 h-5" fill={item.is_featured ? 'currentColor' : 'none'} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(item)}
                      className="text-white"
                    >
                      <Pencil className="w-5 h-5" />
                    </Button>
                    {item.is_downloadable && (
                      <a href={item.file_url} download>
                        <Button size="icon" variant="ghost" className="text-white">
                          <Download className="w-5 h-5" />
                        </Button>
                      </a>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(item.id)}
                      className="text-red-400"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-white font-medium mb-1">{item.title}</h3>
                  <p className="text-xs text-zinc-500">{item.type?.replace(/_/g, ' ')}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}