import React from 'react';
import { Film, Instagram, Twitter, Facebook, Youtube } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black border-t border-zinc-900 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo/Title */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
              <Film className="w-6 h-6 text-red-500" />
              <span className="text-xl text-white font-light tracking-wide">
                SEED <span className="text-red-500">of</span> DOUBT
              </span>
            </div>
            <p className="text-zinc-600 text-sm">
              A William J. Cox Film
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <a href="#" className="p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
              <Instagram className="w-5 h-5 text-zinc-400 hover:text-white" />
            </a>
            <a href="#" className="p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
              <Twitter className="w-5 h-5 text-zinc-400 hover:text-white" />
            </a>
            <a href="#" className="p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
              <Facebook className="w-5 h-5 text-zinc-400 hover:text-white" />
            </a>
            <a href="#" className="p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
              <Youtube className="w-5 h-5 text-zinc-400 hover:text-white" />
            </a>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm">
            <a href="https://www.imdb.com/title/tt7285192/" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors">
              IMDb
            </a>
            <a href="https://bloxoffice.net/MovieDetails?movie=69116c639c61c6c65ecae6b6" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors">
              BLOXoffice
            </a>
            <a href="#" className="text-zinc-500 hover:text-white transition-colors">
              Press Kit
            </a>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-900 text-center">
          <p className="text-zinc-600 text-xs">
            © {currentYear} Seed of Doubt. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}