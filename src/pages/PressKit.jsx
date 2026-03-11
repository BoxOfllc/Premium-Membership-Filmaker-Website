// WHAT: Public-facing press kit page — lists downloadable assets with batch ZIP download
// WHY: Press, media, and festival programmers need quick access to all promotional materials
//      The "Download All" button calls a backend function that bundles everything into a ZIP

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Download, FileImage, Loader2, Package, Image as ImageIcon } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from 'framer-motion';
import Navigation from '../components/home/Navigation';
import Footer from '../components/home/Footer';
import SEOHead from '../components/SEOHead';

// WHAT: Maps asset type to a human-readable label
const typeLabels = {
  key_art: 'Key Art',
  poster: 'Poster',
  still: 'Still',
  behind_scenes: 'Behind the Scenes',
  trailer: 'Trailer',
  press_kit: 'Press Kit',
  other: 'Other'
};

export default function PressKit() {
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);
  const [settings, setSettings] = useState({});

  // WHAT: Load site settings for Navigation/Footer and film title
  React.useEffect(() => {
    const load = async () => {
      const all = await base44.entities.SiteSettings.list();
      const map = {};
      all.forEach(s => { map[s.setting_key] = s.value; });
      setSettings(map);
    };
    load();
  }, []);

  // WHAT: Fetch all media assets that are marked downloadable or typed as press_kit
  // WHY: Only show assets the filmmaker has explicitly flagged for public distribution
  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['press-kit-assets'],
    queryFn: async () => {
      const all = await base44.entities.MediaAsset.list('display_order');
      return all.filter(a => a.is_downloadable || a.type === 'press_kit');
    },
  });

  const filmTitle = settings.film_title || 'Film';

  // WHAT: Call the backend function to generate a ZIP of all press kit assets
  // WHY: Browser can't reliably fetch and zip cross-origin files — server does it
  const handleDownloadAll = async () => {
    setIsGeneratingZip(true);
    try {
      const response = await base44.functions.invoke('generatePressKitZip', {});
      const { zip_url } = response.data;
      // WHAT: Open the ZIP URL to trigger browser download
      window.open(zip_url, '_blank');
    } catch (error) {
      console.error('Failed to generate press kit ZIP:', error);
      alert('Failed to generate press kit. Please try again or download files individually.');
    } finally {
      setIsGeneratingZip(false);
    }
  };

  return (
    <div className="bg-black min-h-screen">
      <SEOHead
        title={`Press Kit | ${filmTitle}`}
        description={`Download the official press kit for ${filmTitle}. High-resolution stills, key art, posters, and promotional materials for media use.`}
        keywords={`press kit, ${filmTitle.toLowerCase()}, media assets, key art, film stills, download`}
        pagePath="/PressKit"
      />
      <Navigation settings={settings} />

      {/* Hero */}
      <div className="pt-24 pb-12 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4">
            Press Kit
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto mb-8">
            Official promotional materials for {filmTitle}. 
            Download individual assets or grab everything in one ZIP.
          </p>

          {/* Batch download button */}
          {assets.length > 0 && (
            <Button
              onClick={handleDownloadAll}
              disabled={isGeneratingZip}
              size="lg"
              className="bg-red-600 hover:bg-red-700 text-lg px-8 py-6"
            >
              {isGeneratingZip ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Building ZIP ({assets.length} files)...
                </>
              ) : (
                <>
                  <Package className="w-5 h-5 mr-3" />
                  Download All ({assets.length} files)
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Assets grid */}
      <div className="max-w-6xl mx-auto px-6 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-zinc-500 animate-spin" />
          </div>
        ) : assets.length === 0 ? (
          <div className="text-center py-24">
            <FileImage className="w-16 h-16 text-zinc-700 mx-auto mb-6" />
            <h2 className="text-2xl text-white font-light mb-3">No Press Materials Yet</h2>
            <p className="text-zinc-500 max-w-md mx-auto">
              Press kit materials will be available here soon. Check back later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {assets.map((asset, i) => (
                <motion.div
                  key={asset.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="bg-zinc-900 border-zinc-800 overflow-hidden group hover:border-zinc-700 transition-all">
                    {/* Preview image */}
                    <div className="aspect-video relative bg-zinc-800 overflow-hidden">
                      {asset.file_url && (asset.type !== 'trailer') ? (
                        <img
                          src={asset.file_url}
                          alt={asset.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-12 h-12 text-zinc-700" />
                        </div>
                      )}
                      {/* Download overlay */}
                      <a
                        href={asset.file_url}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        <div className="text-center">
                          <Download className="w-8 h-8 text-white mx-auto mb-2" />
                          <span className="text-white text-sm">Download</span>
                        </div>
                      </a>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-medium truncate">{asset.title}</h3>
                          {asset.description && (
                            <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{asset.description}</p>
                          )}
                        </div>
                        <Badge variant="outline" className="text-zinc-400 border-zinc-700 text-xs shrink-0">
                          {typeLabels[asset.type] || 'Media'}
                        </Badge>
                      </div>
                      <a
                        href={asset.file_url}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full mt-3 border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                        >
                          <Download className="w-3.5 h-3.5 mr-2" /> Download
                        </Button>
                      </a>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Footer settings={settings} />
    </div>
  );
}