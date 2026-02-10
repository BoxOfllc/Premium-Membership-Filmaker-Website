import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function GallerySection({ images = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const downloadableImages = images.filter(img => img.is_downloadable);
  const displayImages = images.filter(img => img.is_featured || images.length <= 6);

  const handlePrev = () => {
    setSelectedIndex(prev => prev > 0 ? prev - 1 : displayImages.length - 1);
  };

  const handleNext = () => {
    setSelectedIndex(prev => prev < displayImages.length - 1 ? prev + 1 : 0);
  };

  if (displayImages.length === 0) return null;

  return (
    <section id="gallery" className="relative py-32 bg-zinc-950">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-4 block">
            Gallery
          </span>
          <h2 className="text-4xl md:text-5xl font-extralight text-white tracking-tight">
            Behind The Lens
          </h2>
        </motion.div>

        {/* Masonry-style Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {displayImages.map((image, index) => (
            <motion.div
              key={image.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className={`
                relative group cursor-pointer overflow-hidden rounded-xl
                ${index === 0 ? 'col-span-2 row-span-2' : ''}
                ${index === 3 ? 'row-span-2' : ''}
              `}
              onClick={() => setSelectedIndex(index)}
            >
              <img
                src={image.file_url}
                alt={image.title}
                className="w-full h-full object-cover aspect-square transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white" />
              </div>
              {image.is_downloadable && (
                <div className="absolute top-3 right-3 p-2 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Download className="w-4 h-4 text-white" />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Downloadable Press Kit */}
        {downloadableImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <p className="text-zinc-500 text-sm mb-4">
              {downloadableImages.length} images available for press & media
            </p>
            <Button variant="outline" className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">
              <Download className="w-4 h-4 mr-2" />
              Download Press Kit
            </Button>
          </motion.div>
        )}
      </div>

      {/* Lightbox */}
      <Dialog open={selectedIndex !== null} onOpenChange={() => setSelectedIndex(null)}>
        <DialogContent className="max-w-6xl p-0 bg-black/95 border-zinc-800">
          <AnimatePresence mode="wait">
            {selectedIndex !== null && displayImages[selectedIndex] && (
              <motion.div
                key={selectedIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative"
              >
                <img
                  src={displayImages[selectedIndex].file_url}
                  alt={displayImages[selectedIndex].title}
                  className="w-full max-h-[80vh] object-contain"
                />
                
                {/* Navigation */}
                <button
                  onClick={handlePrev}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-white" />
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-white" />
                </button>

                {/* Info Bar */}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-white font-medium">{displayImages[selectedIndex].title}</h3>
                      <p className="text-zinc-400 text-sm">{displayImages[selectedIndex].description}</p>
                    </div>
                    {displayImages[selectedIndex].is_downloadable && (
                      <a 
                        href={displayImages[selectedIndex].file_url}
                        download
                        className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                      >
                        <Download className="w-5 h-5 text-white" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </section>
  );
}