import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import TicketPurchaseModal from './TicketPurchaseModal';

export default function HeroSection({ trailerUrl, heroImage }) {
  const [showTrailer, setShowTrailer] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const iframeRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToContent = () => {
    document.getElementById('synopsis')?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleMute = () => {
    if (iframeRef.current) {
      const iframe = iframeRef.current;
      const message = isMuted ? '{"event":"command","func":"unMute","args":""}' : '{"event":"command","func":"mute","args":""}';
      iframe.contentWindow.postMessage(message, '*');
      setIsMuted(!isMuted);
    }
  };

  return (
    <>
      <section className="relative h-screen w-full overflow-hidden bg-black">
        {/* YouTube Background Video */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <iframe
            ref={iframeRef}
            className="absolute top-1/2 left-1/2 w-[177.77vh] h-[56.25vw] min-w-full min-h-full"
            style={{ transform: 'translate(-50%, -50%)' }}
            src={isMobile 
              ? "https://www.youtube.com/embed/zIKM0uZU3M8?autoplay=1&mute=1&loop=1&playlist=zIKM0uZU3M8&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1"
              : "https://www.youtube.com/embed/nuATDgAeGKg?autoplay=1&mute=1&loop=1&playlist=nuATDgAeGKg&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&start=21"
            }
            frameBorder="0"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80 pointer-events-none" />
        </div>

        {/* Grain Overlay */}
        <div className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Mute/Unmute Button */}
        <motion.button
          onClick={toggleMute}
          className="absolute top-8 right-8 z-20 p-3 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm border border-white/10 transition-all"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label={isMuted ? "Unmute video" : "Mute video"}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-white" />
          ) : (
            <Volume2 className="w-5 h-5 text-white" />
          )}
        </motion.button>

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-center max-w-4xl"
          >
            {/* Genre Tags */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center gap-3 mb-6"
            >
              <span className="px-3 py-1 text-xs tracking-[0.3em] uppercase text-amber-400/90 border border-amber-400/30 rounded-full">
                Mystery
              </span>
              <span className="px-3 py-1 text-xs tracking-[0.3em] uppercase text-red-400/90 border border-red-400/30 rounded-full">
                Thriller
              </span>
            </motion.div>

            {/* Title */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tight text-white mb-2">
              <span className="font-extralight">SEED</span>
              <span className="text-red-500 mx-3 font-light">of</span>
              <span className="font-extralight">DOUBT</span>
            </h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-lg md:text-xl text-zinc-400 font-light tracking-wide mt-6 max-w-2xl mx-auto leading-relaxed"
            >
              When trust becomes the ultimate betrayal
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10"
            >
              {trailerUrl && (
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
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="mt-12 text-xs text-zinc-500 tracking-wider"
            >
              <span className="uppercase">Directed by</span>{' '}
              <span className="text-zinc-300">William J. Cox</span>
              <span className="mx-3 text-zinc-700">|</span>
              <span className="uppercase">Starring</span>{' '}
              <span className="text-zinc-300">Sarah Utterback • Paul James • Naiyah D. Scaife</span>
            </motion.div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.button
            onClick={scrollToContent}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors"
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <ChevronDown className="w-8 h-8" />
            </motion.div>
          </motion.button>
        </div>
      </section>

      {/* Trailer Modal */}
      <Dialog open={showTrailer} onOpenChange={setShowTrailer}>
        <DialogContent className="max-w-4xl p-0 bg-black border-zinc-800 overflow-hidden">
          <div className="aspect-video">
            {trailerUrl && (
              <iframe
                src={trailerUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Ticket Purchase Modal */}
      <TicketPurchaseModal open={showTicketModal} onOpenChange={setShowTicketModal} />
    </>
  );
}