import { useEffect } from 'react';

const CANONICAL_BASE = 'https://www.seedofdoubtmovie.com';

export default function SEOHead({ 
  title, 
  description, 
  keywords, 
  image,
  pagePath
}) {
  useEffect(() => {
    // Build canonical URL from page path
    const canonicalUrl = pagePath 
      ? `${CANONICAL_BASE}${pagePath.startsWith('/') ? '' : '/'}${pagePath}`
      : `${CANONICAL_BASE}${window.location.pathname}`;

    // Update title
    if (title) {
      document.title = title;
    }

    // Update or create canonical link tag
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Update or create meta tags
    const updateMetaTag = (name, content, property = false) => {
      if (!content) return;
      
      const attribute = property ? 'property' : 'name';
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      
      element.setAttribute('content', content);
    };

    // Standard meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);

    // Open Graph tags
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:image', image, true);
    updateMetaTag('og:url', canonicalUrl, true);
    updateMetaTag('og:type', 'website', true);

    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', image);
  }, [title, description, keywords, image, pagePath]);

  return null;
}