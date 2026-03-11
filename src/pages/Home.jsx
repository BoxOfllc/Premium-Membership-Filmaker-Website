import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import SEOHead from '../components/SEOHead';
import Navigation from '../components/home/Navigation';
import HeroSection from '../components/home/HeroSection';
import SynopsisSection from '../components/home/SynopsisSection';
import PurchaseSection from '../components/home/PurchaseSection';
import MerchandiseCarousel from '../components/home/MerchandiseCarousel';
import GallerySection from '../components/home/GallerySection';
import CastSection from '../components/home/CastSection';
import NewsletterSignup from '../components/home/NewsletterSignup';
import Footer from '../components/home/Footer';

export default function Home() {
  const [settings, setSettings] = useState({});
  const [media, setMedia] = useState([]);
  const [seo, setSeo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadContent();
  }, []);

  // WHAT: Also fetch FilmTrailer entity for OTT-hosted trailer cuts
  // WHY: Trailers are now managed via FilmTrailer entity, not a single YouTube URL in SiteSettings
  const [trailers, setTrailers] = useState([]);

  const loadContent = async () => {
    try {
      const [settingsData, mediaData, seoData, trailerData] = await Promise.all([
        base44.entities.SiteSettings.list(),
        base44.entities.MediaAsset.list('-display_order'),
        base44.entities.SEO.filter({ page_path: '/Home', is_active: true }),
        base44.entities.FilmTrailer.list('display_order')
      ]);

      const settingsMap = {};
      settingsData.forEach(s => {
        settingsMap[s.setting_key] = s.value;
      });

      setSettings(settingsMap);
      setMedia(mediaData);
      setSeo(seoData[0] || null);
      setTrailers(trailerData || []);
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // WHAT: Derive display values from SiteSettings with safe fallbacks
  // WHY: Everything must be configurable per filmmaker — no hardcoded film content
  const trailerUrl = settings.trailer_url || null;
  const heroImage = settings.hero_image_url || media.find(m => m.type === 'key_art' && m.is_featured)?.file_url;
  const filmTitle = settings.film_title || 'Film Title';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-black">
      <SEOHead
        title={seo?.meta_title || `${filmTitle} | Independent Film`}
        description={seo?.meta_description || `Watch ${filmTitle}. Available now on BLOXoffice. Independent cinema at its finest.`}
        keywords={seo?.meta_keywords || `independent film, ${filmTitle.toLowerCase()}, indie cinema`}
        image={seo?.og_image || media[0]?.file_url}
        pagePath="/Home"
      />
      <Navigation settings={settings} />
      <HeroSection trailerUrl={trailerUrl} heroImage={heroImage} settings={settings} />
      <SynopsisSection settings={settings} />
      <PurchaseSection />
      <MerchandiseCarousel />
      <GallerySection images={media} />
      <CastSection settings={settings} />
      <NewsletterSignup />
      <Footer settings={settings} />
    </div>
  );
}