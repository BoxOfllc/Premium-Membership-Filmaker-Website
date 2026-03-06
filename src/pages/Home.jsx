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

  const loadContent = async () => {
    try {
      const [settingsData, mediaData, seoData] = await Promise.all([
        base44.entities.SiteSettings.list(),
        base44.entities.MediaAsset.list('-display_order'),
        base44.entities.SEO.filter({ page_path: '/Home', is_active: true })
      ]);

      const settingsMap = {};
      settingsData.forEach(s => {
        settingsMap[s.setting_key] = s.value;
      });

      setSettings(settingsMap);
      setMedia(mediaData);
      setSeo(seoData[0] || null);
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const trailerUrl = settings.trailer_url || null;
  const heroImage = settings.hero_image_url || media.find(m => m.type === 'key_art' && m.is_featured)?.file_url;
  const bloxofficeUrl = settings.bloxoffice_url || 'https://bloxoffice.net/MovieDetails?movie=69116c639c61c6c65ecae6b6';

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
        title={seo?.meta_title || "Seed of Doubt | Psychological Thriller Film by Jon L. Julsrud"}
        description={seo?.meta_description || "Watch Seed of Doubt, a gripping psychological thriller about a couple trapped by their therapist. Available now on BLOXoffice. Independent cinema at its finest."}
        keywords={seo?.meta_keywords || "psychological thriller, independent film, seed of doubt, thriller movie, suspense film, Jon L. Julsrud, indie cinema, psychological drama"}
        image={seo?.og_image || media[0]?.file_url}
        pagePath="/Home"
      />
      <Navigation />
      <HeroSection trailerUrl={trailerUrl} heroImage={heroImage} />
      <SynopsisSection />
      <PurchaseSection />
      <MerchandiseCarousel />
      <GallerySection images={media} />
      <CastSection />
      <NewsletterSignup />
      <Footer />
    </div>
  );
}