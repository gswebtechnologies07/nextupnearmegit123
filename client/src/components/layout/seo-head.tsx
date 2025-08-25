import { useEffect } from "react";
import type { SEOData } from "@/lib/seo";

interface SEOHeadProps {
  seoData: SEOData;
  noindex?: boolean;
}

export default function SEOHead({ seoData, noindex = false }: SEOHeadProps) {
  useEffect(() => {
    // Update document title
    document.title = seoData.title;

    // Update or create meta tags
    const updateMetaTag = (name: string, content: string, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      
      if (!meta) {
        meta = document.createElement('meta');
        if (property) {
          meta.setAttribute('property', name);
        } else {
          meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Update canonical link
    const updateCanonical = (url: string) => {
      let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', url);
    };

    // Update JSON-LD schema
    const updateSchema = (schema: any) => {
      // Remove existing schema
      const existingSchema = document.querySelector('script[type="application/ld+json"]');
      if (existingSchema) {
        existingSchema.remove();
      }

      // Add new schema
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    };

    // Basic SEO meta tags
    updateMetaTag('description', seoData.description);
    if (seoData.keywords) {
      updateMetaTag('keywords', seoData.keywords);
    }

    // Robots directive for noindex
    if (noindex) {
      updateMetaTag('robots', 'noindex, nofollow, noarchive, nosnippet');
    } else {
      updateMetaTag('robots', 'index, follow');
    }

    // Open Graph tags
    updateMetaTag('og:title', seoData.title, true);
    updateMetaTag('og:description', seoData.description, true);
    updateMetaTag('og:type', 'website', true);
    updateMetaTag('og:site_name', 'NextUpNearMe', true);

    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', seoData.title);
    updateMetaTag('twitter:description', seoData.description);

    // Canonical URL
    if (seoData.canonical) {
      updateCanonical(seoData.canonical);
      updateMetaTag('og:url', seoData.canonical, true);
    }

    // JSON-LD Schema
    if (seoData.schema) {
      updateSchema(seoData.schema);
    }

    // Cleanup function to avoid memory leaks
    return () => {
      // Optional: Clean up if needed when component unmounts
    };
  }, [seoData]);

  // This component doesn't render anything visible
  return null;
}