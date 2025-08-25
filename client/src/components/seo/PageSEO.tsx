import { useEffect } from 'react';
import { useLocation } from 'wouter';

interface PageSEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  canonical?: string;
  noindex?: boolean;
  jsonLd?: object;
}

export function PageSEO({
  title = 'New Restaurants, Shops & Events Opening Soon Near You | NextUpNearMe',
  description = 'Discover businesses opening soon in your city. Find new restaurants, shops, services, and events before they launch. Get exclusive early access to what\'s coming next.',
  keywords = 'businesses opening soon, new restaurants opening, shops opening soon, upcoming events, local discovery, restaurant comings, store openings, city events, business listings',
  image = 'https://www.nextupnearme.com/og-image.png',
  canonical,
  noindex = false,
  jsonLd
}: PageSEOProps) {
  const [location] = useLocation();
  
  useEffect(() => {
    // Update document title
    document.title = title;
    
    // Update meta description
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    
    // Update Open Graph tags
    updateMetaProperty('og:title', title);
    updateMetaProperty('og:description', description);
    updateMetaProperty('og:image', image);
    updateMetaProperty('og:url', `https://www.nextupnearme.com${location}`);
    
    // Update Twitter Card tags
    updateMetaName('twitter:title', title);
    updateMetaName('twitter:description', description);
    updateMetaName('twitter:image', image);
    
    // Update canonical URL
    updateCanonical(canonical || `https://www.nextupnearme.com${location}`);
    
    // Update robots meta tag
    updateMetaName('robots', noindex ? 'noindex, nofollow' : 'index, follow');
    
    // Add JSON-LD structured data
    if (jsonLd) {
      addJsonLd(jsonLd);
    }
  }, [title, description, keywords, image, canonical, location, noindex, jsonLd]);

  return null;
}

function updateMetaTag(name: string, content: string) {
  let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = name;
    document.head.appendChild(meta);
  }
  meta.content = content;
}

function updateMetaProperty(property: string, content: string) {
  let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('property', property);
    document.head.appendChild(meta);
  }
  meta.content = content;
}

function updateMetaName(name: string, content: string) {
  let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = name;
    document.head.appendChild(meta);
  }
  meta.content = content;
}

function updateCanonical(href: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
}

function addJsonLd(jsonLd: object) {
  // Remove existing JSON-LD script if present
  const existingScript = document.querySelector('script[type="application/ld+json"]#page-jsonld');
  if (existingScript) {
    document.head.removeChild(existingScript);
  }
  
  // Add new JSON-LD script
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'page-jsonld';
  script.textContent = JSON.stringify(jsonLd);
  document.head.appendChild(script);
}