// WHAT: Fixed top navigation bar for the film's public landing page
// WHY: Uses settings.film_title from SiteSettings so each filmmaker deployment
//      shows their own film name — no hardcoded titles

import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Film } from 'lucide-react';

export default function Navigation({ settings = {} }) {
  const filmTitle = settings.film_title || 'Film Title';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="w-6 h-6 text-red-500" />
            <span className="text-white font-light text-lg">{filmTitle}</span>
          </div>
          
          <div className="flex items-center gap-8">
            <a href="#about" className="text-zinc-400 hover:text-white transition-colors text-sm">About</a>
            <a href="#gallery" className="text-zinc-400 hover:text-white transition-colors text-sm">Gallery</a>
            <a href="#cast" className="text-zinc-400 hover:text-white transition-colors text-sm">Cast</a>
            <Link to={createPageUrl('Screenings')} className="text-zinc-400 hover:text-white transition-colors text-sm">
              Screenings
            </Link>
            <Link to={createPageUrl('Merchandise')} className="text-zinc-400 hover:text-white transition-colors text-sm">
              Merchandise
            </Link>
            <Link to={createPageUrl('PressKit')} className="text-zinc-400 hover:text-white transition-colors text-sm">
              Press Kit
            </Link>
            <a href="#contact" className="text-zinc-400 hover:text-white transition-colors text-sm">Contact</a>
          </div>
        </div>
      </div>
    </nav>
  );
}