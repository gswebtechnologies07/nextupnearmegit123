// SEO utility functions for NextUpNearMe
export interface SEOData {
  title: string;
  description: string;
  canonical?: string;
  keywords?: string;
  schema?: any;
}

// SEO Templates based on the specification
export const SEOTemplates = {
  homepage: (): SEOData => ({
    title: "Discover New Businesses & Events Near You | NextUpNearMe",
    description: "Find the latest businesses opening soon, new restaurants, and upcoming events in your city. Stay ahead with NextUpNearMe.",
    keywords: "new businesses opening near me, upcoming events, restaurants opening soon, what's opening near me",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "NextUpNearMe",
      "url": "https://www.nextupnearme.com",
      "description": "Discover new businesses and events opening near you",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://www.nextupnearme.com/search?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  }),

  cityPage: (city: string): SEOData => ({
    title: `New Businesses Opening in ${city} | NextUpNearMe`,
    description: `Discover upcoming businesses and events in ${city}. From restaurants to shops, NextUpNearMe shows what's opening near you.`,
    keywords: `new businesses ${city}, upcoming events ${city}, restaurants opening soon in ${city}, next businesses opening ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `New Businesses in ${city}`,
      "description": `Upcoming businesses and events in ${city}`,
      "url": `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/`
    }
  }),

  categoryPage: (city: string, category: string): SEOData => ({
    title: `Upcoming ${category} in ${city} | NextUpNearMe`,
    description: `See all new ${category} businesses opening in ${city}. Find the latest ${category.toLowerCase()} near you.`,
    keywords: `new ${category.toLowerCase()} in ${city}, upcoming ${category.toLowerCase()} ${city}, ${category.toLowerCase()} opening soon ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `${category} in ${city}`,
      "description": `New ${category} businesses opening in ${city}`
    }
  }),

  subcategoryPage: (city: string, category: string, subcategory: string): SEOData => ({
    title: `New ${subcategory} in ${city} | NextUpNearMe`,
    description: `Check out the newest ${subcategory.toLowerCase()} businesses opening soon in ${city}. Discover what's next near you.`,
    keywords: `new ${subcategory.toLowerCase()} in ${city}, ${subcategory.toLowerCase()} opening soon ${city}, upcoming ${subcategory.toLowerCase()} ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/${subcategory.toLowerCase().replace(/\s+/g, '-')}/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `${subcategory} in ${city}`,
      "description": `New ${subcategory} businesses opening in ${city}`
    }
  }),

  featuredPage: (city: string): SEOData => ({
    title: `Featured Businesses in ${city} | NextUpNearMe`,
    description: `Top-rated and promoted businesses opening soon in ${city}. Discover featured spots first.`,
    keywords: `featured businesses ${city}, top businesses opening ${city}, promoted businesses ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/featured/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `Featured Businesses in ${city}`,
      "description": `Top-rated businesses opening soon in ${city}`
    }
  }),

  justOpenedPage: (city: string): SEOData => ({
    title: `Recently Opened in ${city} | NextUpNearMe`,
    description: `See businesses that just opened in ${city} this month. Stay updated on the newest openings near you.`,
    keywords: `recently opened ${city}, just opened businesses ${city}, new openings ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/just-opened/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `Recently Opened in ${city}`,
      "description": `Businesses that recently opened in ${city}`,
      "datePublished": new Date().toISOString()
    }
  }),

  eventsPage: (city: string): SEOData => ({
    title: `Upcoming Events in ${city} | NextUpNearMe`,
    description: `Stay updated on upcoming events in ${city}. From concerts to festivals, see what's happening near you.`,
    keywords: `upcoming events ${city}, events near me ${city}, concerts ${city}, festivals ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/events/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `Events in ${city}`,
      "description": `Upcoming events in ${city}`
    }
  }),

  businessProfile: (businessName: string, city: string, category: string, openingDate?: string): SEOData => ({
    title: `${businessName} – Coming Soon in ${city} | NextUpNearMe`,
    description: `${businessName} is opening soon in ${city}. Find details, opening date, and location on NextUpNearMe.`,
    keywords: `${businessName} ${city}, ${businessName} opening date, ${businessName} location, new ${category.toLowerCase()} ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/${businessName.toLowerCase().replace(/\s+/g, '-')}/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": businessName,
      "description": `${businessName} opening soon in ${city}`,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": city
      },
      ...(openingDate && { "openingDate": openingDate })
    }
  })
};

// SEO Keywords by Category
export const SEOKeywords = {
  "Food & Drink": [
    "restaurants opening soon",
    "new cafes",
    "bars opening",
    "food trucks",
    "bakeries opening"
  ],
  "Retail & Shopping": [
    "new stores opening",
    "clothing stores",
    "boutiques opening",
    "shopping centers"
  ],
  "Fitness & Wellness": [
    "gyms opening",
    "yoga studios",
    "spas opening",
    "wellness centers"
  ],
  "Entertainment": [
    "movie theaters opening",
    "entertainment venues",
    "gaming centers",
    "event venues"
  ],
  "Services": [
    "service businesses",
    "professional services",
    "local services"
  ],
  "Automotive": [
    "auto shops opening",
    "car dealerships",
    "automotive services"
  ]
};

// URL generation utilities
export const generateURL = {
  city: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/`,
  category: (city: string, category: string) => 
    `/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/`,
  subcategory: (city: string, category: string, subcategory: string) => 
    `/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/${subcategory.toLowerCase().replace(/\s+/g, '-')}/`,
  business: (city: string, category: string, businessName: string) => 
    `/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/${businessName.toLowerCase().replace(/\s+/g, '-')}/`,
  featured: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/featured/`,
  justOpened: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/just-opened/`,
  events: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/events/`
};