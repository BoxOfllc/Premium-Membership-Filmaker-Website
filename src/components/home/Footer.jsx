import React, { useState, useEffect } from 'react';
import { Film, Instagram, Twitter, Facebook, Youtube } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [bloxofficeUrl, setBloxofficeUrl] = useState('');

  useEffect(() => {
    checkAdmin();
    loadBloxofficeUrl();
  }, []);

  const checkAdmin = async () => {
    try {
      const user = await base44.auth.me();
      setIsAdmin(user?.role === 'admin');
    } catch (error) {
      setIsAdmin(false);
    }
  };

  const loadBloxofficeUrl = async () => {
    try {
      const settings = await base44.entities.SiteSettings.filter({ setting_key: 'bloxoffice_movie_url' });
      if (settings.length > 0 && settings[0].value) {
        setBloxofficeUrl(settings[0].value);
      }
    } catch (error) {
      // Fallback handled in render
    }
  };

  const getBloxofficeLink = () => {
    return bloxofficeUrl || 'https://bloxoffice.net';
  };

  const handleTitleClick = () => {
    if (isAdmin) {
      navigate('/AdminDashboard');
    } else {
      window.open(getBloxofficeLink(), '_blank');
    }
  };

  const handleLogin = async () => {
    await base44.auth.redirectToLogin('/AdminDashboard');
  };

  return (
    <footer className="bg-black border-t border-zinc-900 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo/Title */}
          <div className="text-center md:text-left">
            <button 
              onClick={handleTitleClick}
              className="group cursor-pointer transition-all"
            >
              <div className="flex items-center justify-center md:justify-start gap-3 mb-3 group-hover:opacity-80 transition-opacity">
                <Film className="w-6 h-6 text-red-500 group-hover:text-red-400 transition-colors" />
                <span className="text-xl text-white font-light tracking-wide group-hover:text-zinc-200 transition-colors">
                  SEED <span className="text-red-500 group-hover:text-red-400 transition-colors">of</span> DOUBT
                </span>
              </div>
              <p className="text-zinc-600 text-sm group-hover:text-zinc-500 transition-colors">
                A Jon L. Julsrud Film
              </p>
            </button>
            {!isAdmin && (
              <button
                onClick={handleLogin}
                className="mt-3 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                Admin Login
              </button>
            )}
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
            <a href={getBloxofficeLink()} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors">
              BLOXoffice
            </a>
            <Link to={createPageUrl('Merchandise')} className="text-zinc-500 hover:text-white transition-colors">
              Merchandise
            </Link>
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