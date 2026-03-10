// WHAT: Site footer with film branding, social links, navigation, and admin login
// WHY: All film-specific content (title, subtitle, social URLs, IMDb link, copyright)
//      comes from SiteSettings so each filmmaker deployment is self-configuring

import React, { useState, useEffect } from 'react';
import { Film, Instagram, Twitter, Facebook, Youtube } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function Footer({ settings = {} }) {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  // WHAT: Pull display values from settings with safe fallbacks
  const filmTitle = settings.film_title || 'Film Title';
  const filmSubtitle = settings.film_subtitle || '';
  const copyrightHolder = settings.copyright_holder || filmTitle;
  const imdbUrl = settings.imdb_url || '';
  const bloxofficeUrl = settings.bloxoffice_movie_url || settings.bloxoffice_url || 'https://bloxoffice.net';

  // WHAT: Social media links — only show icons for platforms that have URLs configured
  const socialLinks = [
    { url: settings.social_instagram, icon: Instagram, label: 'Instagram' },
    { url: settings.social_twitter, icon: Twitter, label: 'Twitter' },
    { url: settings.social_facebook, icon: Facebook, label: 'Facebook' },
    { url: settings.social_youtube, icon: Youtube, label: 'YouTube' },
  ].filter(link => link.url);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const user = await base44.auth.me();
      setIsAdmin(user?.role === 'admin');
    } catch { setIsAdmin(false); }
  };

  const handleTitleClick = () => {
    if (isAdmin) {
      navigate('/AdminDashboard');
    } else {
      window.open(bloxofficeUrl, '_blank');
    }
  };

  const handleLogin = async () => {
    await base44.auth.redirectToLogin('/AdminDashboard');
  };

  // WHAT: Render film title with middle word in red accent (matches hero section pattern)
  const titleParts = filmTitle.split(' ');
  const renderTitle = () => {
    if (titleParts.length >= 3) {
      const midIndex = Math.floor(titleParts.length / 2);
      return (
        <>
          {titleParts.slice(0, midIndex).join(' ').toUpperCase()}{' '}
          <span className="text-red-500 group-hover:text-red-400 transition-colors">
            {titleParts[midIndex]}
          </span>{' '}
          {titleParts.slice(midIndex + 1).join(' ').toUpperCase()}
        </>
      );
    }
    return filmTitle.toUpperCase();
  };

  return (
    <footer className="bg-black border-t border-zinc-900 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo/Title */}
          <div className="text-center md:text-left">
            <button onClick={handleTitleClick} className="group cursor-pointer transition-all">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-3 group-hover:opacity-80 transition-opacity">
                <Film className="w-6 h-6 text-red-500 group-hover:text-red-400 transition-colors" />
                <span className="text-xl text-white font-light tracking-wide group-hover:text-zinc-200 transition-colors">
                  {renderTitle()}
                </span>
              </div>
              {filmSubtitle && (
                <p className="text-zinc-600 text-sm group-hover:text-zinc-500 transition-colors">
                  {filmSubtitle}
                </p>
              )}
            </button>
            {!isAdmin && (
              <button onClick={handleLogin} className="mt-3 text-xs text-zinc-600 hover:text-zinc-400 transition-colors">
                Admin Login
              </button>
            )}
          </div>

          {/* Social Links — only rendered if URLs are configured */}
          {socialLinks.length > 0 && (
            <div className="flex items-center gap-4">
              {socialLinks.map(({ url, icon: Icon, label }) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
                  <Icon className="w-5 h-5 text-zinc-400 hover:text-white" />
                </a>
              ))}
            </div>
          )}

          {/* Links */}
          <div className="flex items-center gap-6 text-sm">
            {imdbUrl && (
              <a href={imdbUrl} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors">
                IMDb
              </a>
            )}
            <a href={bloxofficeUrl} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors">
              BLOXoffice
            </a>
            <Link to={createPageUrl('Merchandise')} className="text-zinc-500 hover:text-white transition-colors">
              Merchandise
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-900 text-center">
          <p className="text-zinc-600 text-xs">
            © {currentYear} {copyrightHolder}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}