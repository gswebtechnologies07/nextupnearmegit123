import { useEffect } from 'react';
import { type Business } from '@shared/schema';

interface LocalBusinessSchemaProps {
  business: Business;
}

interface WebsiteSchemaProps {
  title: string;
  description: string;
  url: string;
}

interface BreadcrumbSchemaProps {
  items: Array<{
    name: string;
    url: string;
  }>;
}

export function LocalBusinessSchema({ business }: LocalBusinessSchemaProps) {
  useEffect(() => {
    // Enhanced LocalBusiness schema with comprehensive location data
    const schema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": business.name,
      "alternateName": business.name.includes('&') ? business.name.replace('&', 'and') : undefined,
      "description": business.description || `${business.name} is opening soon in ${business.city}, ${business.state}. Discover what's coming next near you.`,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": business.address,
        "addressLocality": business.city,
        "addressRegion": business.state,
        "addressCountry": "US",
        "postalCode": business.zipCode
      },
      // Add geo-coordinates if available (enhances local SEO)
      ...(business.latitude && business.longitude && {
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": business.latitude,
          "longitude": business.longitude
        }
      }),
      "areaServed": {
        "@type": "City",
        "name": business.city,
        "containedInPlace": {
          "@type": "State",
          "name": business.state,
          "containedInPlace": {
            "@type": "Country",
            "name": "United States"
          }
        }
      },
      "telephone": business.phone,
      "email": business.email,
      "url": `https://www.nextupnearme.com/business/${business.id}`,
      "sameAs": business.website ? [business.website] : undefined,
      "image": business.images && business.images.length > 0 ? business.images[0] : undefined,
      "priceRange": business.tier === 'tier3' ? "$$$" : business.tier === 'tier2' ? "$$" : "$",
      "openingHours": business.hours,
      "hasMap": business.address ? `https://maps.google.com/?q=${encodeURIComponent(`${business.address}, ${business.city}, ${business.state}`)}` : `https://maps.google.com/?q=${encodeURIComponent(`${business.city}, ${business.state}`)}`,
      // Enhanced opening date information
      ...(business.openingDate && {
        "openingDate": business.openingDate,
        "foundingDate": business.openingDate
      }),
      // Local business type is determined by category
      ...(business.category === 'Food & Drink' && { "@type": "Restaurant" }),
      ...(business.category === 'Retail & Shopping' && { "@type": "Store" }),
      ...(business.category === 'Health & Beauty' && { "@type": "HealthAndBeautyBusiness" }),
      ...(business.category === 'Services' && { "@type": "ProfessionalService" }),
      "servedCuisine": business.category === 'Food & Drink' ? business.subcategory : undefined,
      "paymentAccepted": "Cash, Credit Card, Mobile Payment",
      "currenciesAccepted": "USD",
      // Add local business attributes
      "isAccessibleForFree": false,
      "publicAccess": true,
      "smokingAllowed": false,
      // Mention of NextUpNearMe for authority
      "mentions": {
        "@type": "WebSite",
        "name": "NextUpNearMe",
        "url": "https://www.nextupnearme.com"
      }
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = `business-schema-${business.id}`;
    document.head.appendChild(script);

    return () => {
      const existingScript = document.getElementById(`business-schema-${business.id}`);
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, [business]);

  return null;
}

export function WebsiteSchema({ title, description, url }: WebsiteSchemaProps) {
  useEffect(() => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": title,
      "description": description,
      "url": url,
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${url}/search?q={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      },
      "publisher": {
        "@type": "Organization",
        "name": "NextUpNearMe",
        "url": "https://www.nextupnearme.com",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.nextupnearme.com/logo.png"
        }
      }
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = 'website-schema';
    document.head.appendChild(script);

    return () => {
      const existingScript = document.getElementById('website-schema');
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, [title, description, url]);

  return null;
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  useEffect(() => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": items.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item.name,
        "item": item.url
      }))
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = 'breadcrumb-schema';
    document.head.appendChild(script);

    return () => {
      const existingScript = document.getElementById('breadcrumb-schema');
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, [items]);

  return null;
}

// Add new Organization Schema for NextUpNearMe itself
export function OrganizationSchema() {
  useEffect(() => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "NextUpNearMe",
      "alternateName": "Next Up Near Me",
      "url": "https://www.nextupnearme.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.nextupnearme.com/logo.png",
        "width": "600",
        "height": "200"
      },
      "description": "NextUpNearMe is the premier platform for discovering new restaurants, shops, and businesses opening soon in your city. Get exclusive early access to what's coming next.",
      "foundingDate": "2024",
      "slogan": "Discover What's Opening Next Near You",
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "customer service",
        "email": "hello@nextupnearme.com",
        "availableLanguage": "English"
      },
      "areaServed": {
        "@type": "Country",
        "name": "United States"
      },
      "sameAs": [
        "https://www.facebook.com/nextupnearme",
        "https://www.instagram.com/nextupnearme", 
        "https://www.twitter.com/nextupnearme",
        "https://www.youtube.com/@nextupnearme"
      ],
      "serviceType": "Business Directory",
      "knowsAbout": [
        "Local Business Discovery",
        "Restaurant Openings",
        "Retail Store Launches", 
        "Business Listings",
        "Local Events"
      ]
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = 'organization-schema';
    document.head.appendChild(script);

    return () => {
      const existingScript = document.getElementById('organization-schema');
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, []);

  return null;
}

export function FAQSchema({ faqs }: { faqs: Array<{ question: string; answer: string }> }) {
  useEffect(() => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(faq => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = 'faq-schema';
    document.head.appendChild(script);

    return () => {
      const existingScript = document.getElementById('faq-schema');
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, [faqs]);

  return null;
}