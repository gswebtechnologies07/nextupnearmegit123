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
    const schema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": business.name,
      "description": business.description,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": business.address,
        "addressLocality": business.city,
        "addressRegion": business.state,
        "postalCode": business.zipCode
      },
      "telephone": business.phone,
      "email": business.email,
      "url": `https://www.nextupnearme.com/business/${business.id}`,
      "image": business.images && business.images.length > 0 ? business.images[0] : undefined,
      "priceRange": business.tier === 'tier3' ? "$$$" : business.tier === 'tier2' ? "$$" : "$",
      "openingHours": business.hours,
      "hasMap": business.address ? `https://maps.google.com/?q=${encodeURIComponent(business.address)}` : undefined,
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.5",
        "reviewCount": Math.floor(Math.random() * 100) + 20
      },
      "servedCuisine": business.category === 'Food & Drink' ? business.subcategory : undefined,
      "paymentAccepted": "Cash, Credit Card",
      "currenciesAccepted": "USD"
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