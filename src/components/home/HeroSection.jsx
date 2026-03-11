// WHAT: Full-screen hero section with HLS background video, film title, tagline, and CTA buttons
// WHY: All film-specific content comes from SiteSettings so this component works for any filmmaker.
//      Video is now served via OTT platform HLS streams (Clappr.js) instead of YouTube embeds.

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import TicketPurchaseModal from './TicketPurchaseModal';
import ClapprPlayer from '../shared/ClapprPlayer';
import TrailerSelector from './TrailerSelector';

export default function HeroSection({ heroImage, settings = {}, trailers = [] }) {
  const [showTrailer, setShowTrailer] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // WHAT: Pull all display values from settings with safe fallbacks
  // WHY: Each filmmaker configures their own content via SiteSettings admin page
  const filmTitle = settings.film_title || 'Film Title';
  const filmTagline = settings.film_tagline || '';
  const genreString = settings.film_genres || '';
  const genres = genreString ? genreString.split(',').map(g => g.trim()) : [];
  const director = settings.film_director || '';
  const stars = settings.film_stars || '';

  // WHAT: Find the hero background trailer and the default trailer for the modal
  // WHY: Admin can designate separate trailers for background vs. "Watch Trailer" modal
  const heroTrailer = trailers.find(t => t.is_hero_background && t.is_active);
  const defaultTrailer = trailers.find(t => t.is_default && t.is_active);
  const activeTrailers = trailers.filter(t => t.is_active);

  // WHAT: The trailer shown in the modal — default trailer, or first active trailer
  const [selectedTrailer, setSelectedTrailer] = useState(null);
  useEffect(() => {
    setSelectedTrailer(defaultTrailer || activeTrailers[0] || null);
  }, [trailers]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const scrollToContent = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  // WHAT: Render the film title with the middle word in red accent color
  // WHY: The template design uses a "WORD <red>of</red> WORD" pattern — splits on spaces
  const titleParts = filmTitle.split(' ');
  const renderTitle = () => {
    if (titleParts.length >= 3) {
      const midIndex = Math.floor(titleParts.length / 2);
      return (
        <>
          <span className="font-extralight">{titleParts.slice(0, midIndex).join(' ')}</span>
          <span className="text-red-500 mx-3 font-light">{titleParts[midIndex]}</span>
          <span className="font-extralight">{titleParts.slice(midIndex + 1).join(' ')}</span>
        </>
      );
    }
    return <span className="font-extralight">{filmTitle}</span>;
  };

  // WHAT: Genre tag color mapping — cycles through preset accent colors
  const genreColors = ['text-amber-400/90 border-amber-400/30', 'text-red-400/90 border-red-400/30', 'text-blue-400/90 border-blue-400/30', 'text-purple-400/90 border-purple-400/30'];

  return (
    <>
      <section className="relative h-screen w-full overflow-hidden bg-black">
        {/* HLS Background Video via Clappr — replaces YouTube embed */}
        {heroTrailer && !isMobile && (
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <ClapprPlayer
              source={heroTrailer.hls_url}
              autoPlay={true}
              muted={true}
              loop={true}
              controls={false}
              className="absolute top-0 left-0 w-full h-full"
            />
            {/* WHAT: Reduced gradient opacity — was making the background too dim on computer screens
                WHY: Previous via-black/50 + from-black/80 stacked to near-opaque on dark footage */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/50 pointer-events-none" />
          </div>
        )}

        {/* Fallback: static hero image when no hero trailer or on mobile */}
        {(!heroTrailer || isMobile) && heroImage && (
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <img src={heroImage} alt={filmTitle} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80 pointer-events-none" />
          </div>
        )}

        {/* Grain Overlay */}
        <div className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-center max-w-4xl"
          >
            {/* Genre Tags */}
            {genres.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center gap-3 mb-6"
              >
                {genres.map((genre, i) => (
                  <span key={genre} className={`px-3 py-1 text-xs tracking-[0.3em] uppercase ${genreColors[i % genreColors.length]} border rounded-full`}>
                    {genre}
                  </span>
                ))}
              </motion.div>
            )}

            {/* Title */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tight text-white mb-2">
              {renderTitle()}
            </h1>

            {/* Tagline */}
            {filmTagline && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-lg md:text-xl text-zinc-400 font-light tracking-wide mt-6 max-w-2xl mx-auto leading-relaxed"
              >
                {filmTagline}
              </motion.p>
            )}

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10"
            >
              {activeTrailers.length > 0 && (
                <Button
                  onClick={() => setShowTrailer(true)}
                  variant="outline"
                  className="group px-8 py-6 text-base border-white/20 bg-white/5 hover:bg-white/10 text-white backdrop-blur-sm"
                >
                  <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" fill="currentColor" />
                  Watch Trailer
                </Button>
              )}
              <Button
                onClick={() => setShowTicketModal(true)}
                className="px-8 py-6 text-base bg-red-600 hover:bg-red-700 text-white"
              >
                Get Your Ticket
              </Button>
            </motion.div>

            {/* Credits Preview */}
            {(director || stars) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="mt-12 text-xs text-zinc-500 tracking-wider"
              >
                {director && (
                  <>
                    <span className="uppercase">Directed by</span>{' '}
                    <span className="text-zinc-300">{director}</span>
                  </>
                )}
                {director && stars && <span className="mx-3 text-zinc-700">|</span>}
                {stars && (
                  <>
                    <span className="uppercase">Starring</span>{' '}
                    <span className="text-zinc-300">{stars}</span>
                  </>
                )}
              </motion.div>
            )}
          </motion.div>

          {/* Scroll Indicator */}
          <motion.button
            onClick={scrollToContent}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors"
          >
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
              <ChevronDown className="w-8 h-8" />
            </motion.div>
          </motion.button>
        </div>
      </section>

      {/* Trailer Modal — uses Clappr HLS player instead of YouTube iframe */}
      <Dialog open={showTrailer} onOpenChange={setShowTrailer}>
        <DialogContent className="max-w-4xl p-0 bg-black border-zinc-800 overflow-hidden">
          <div className="aspect-video relative">
            {selectedTrailer && showTrailer && (
              <ClapprPlayer
                source={selectedTrailer.hls_url}
                autoPlay={true}
                muted={false}
                loop={false}
                controls={true}
              />
            )}
          </div>
          {/* WHAT: Trailer cut selector — lets viewers pick different durations */}
          {/* WHY: Filmmakers often prepare multiple cuts for different contexts */}
          {activeTrailers.length > 1 && (
            <TrailerSelector
              trailers={activeTrailers}
              selected={selectedTrailer}
              onSelect={setSelectedTrailer}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Ticket Purchase Modal */}
      <TicketPurchaseModal open={showTicketModal} onOpenChange={setShowTicketModal} />
    </>
  );
}