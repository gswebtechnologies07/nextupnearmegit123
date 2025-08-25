// SEO utility functions for NextUpNearMe
export interface SEOData {
  title: string;
  description: string;
  canonical?: string;
  keywords?: string;
  schema?: any;
}

// SEO Templates based on the comprehensive specification
export const SEOTemplates = {
  homepage: (): SEOData => ({
    title: "New Restaurants, Shops & Events Opening Soon Near You | NextUpNearMe",
    description: "Discover businesses opening soon in your city. Find new restaurants, shops, services, and events before they launch. Get exclusive early access to what's coming next.",
    keywords: "businesses opening soon, new restaurants opening, shops opening soon, upcoming events, local discovery, restaurant comings, store openings, city events, business listings",
    canonical: "https://www.nextupnearme.com",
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
    title: `Coming Soon to ${city} – New Restaurants & Shops Opening Soon | NextUpNearMe`,
    description: `Discover restaurants opening soon in ${city}, new shops, and businesses launching near you. Get exclusive early access to what's coming next to ${city}.`,
    keywords: `restaurants opening soon ${city}, new businesses in ${city}, shops opening soon ${city}, ${city} coming soon, ${city} business directory`,
    canonical: `https://www.nextupnearme.com/city/${city.toLowerCase().replace(/\s+/g, '-')}`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `Coming Soon in ${city}`,
      "description": `Businesses and events opening soon in ${city}`,
      "url": `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/`
    }
  }),

  categoryPage: (city: string, category: string): SEOData => {
    const subcategoryExamples = getSubcategoryExamples(category);
    return {
      title: `Upcoming ${category} Businesses Opening Soon in ${city} | NextUpNearMe`,
      description: `Find ${category} businesses and events opening soon in ${city}. From ${subcategoryExamples} to more, discover what's launching near you with NextUpNearMe.`,
      keywords: `${category.toLowerCase()} opening soon ${city}, new ${category.toLowerCase()} ${city}, ${city} ${category.toLowerCase()} events, upcoming ${category.toLowerCase()} businesses`,
      canonical: `https://www.nextupnearme.com/city/${city.toLowerCase().replace(/\s+/g, '-')}?category=${encodeURIComponent(category)}`,
      schema: {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": `${category} in ${city}`,
        "description": `New ${category} businesses opening in ${city}`
      }
    };
  },

  subcategoryPage: (city: string, category: string, subcategory: string): SEOData => ({
    title: `New ${subcategory} in ${city} | NextUpNearMe`,
    description: `Check out the newest ${subcategory.toLowerCase()} businesses opening soon in ${city}. Discover what's next near you.`,
    keywords: `new ${subcategory.toLowerCase()} in ${city}, ${subcategory.toLowerCase()} opening soon ${city}, upcoming ${subcategory.toLowerCase()} ${city}`,
    canonical: `https://www.nextupnearme.com/city/${city.toLowerCase().replace(/\s+/g, '-')}?category=${encodeURIComponent(category)}&subcategory=${encodeURIComponent(subcategory)}`,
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
    canonical: `https://www.nextupnearme.com/city/${city.toLowerCase().replace(/\s+/g, '-')}?featured=true`,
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
    title: `${businessName} – Opening Soon in ${city} | NextUpNearMe`,
    description: `${businessName} is opening soon in ${city}. Learn more about their opening date, location, and upcoming launch details on NextUpNearMe.`,
    keywords: `${businessName} opening ${city}, new ${category.toLowerCase()} ${city}, ${city} coming soon business`,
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
  }),

  // Event pages
  eventProfile: (eventName: string, city: string, eventDate?: string): SEOData => ({
    title: `${eventName} – Happening in ${city} | NextUpNearMe`,
    description: `${eventName} is coming to ${city}. Get details, dates, and location for this upcoming event on NextUpNearMe.`,
    keywords: `${eventName} ${city}, upcoming events ${city}, new events ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/events/${eventName.toLowerCase().replace(/\s+/g, '-')}/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "Event",
      "name": eventName,
      "description": `${eventName} happening in ${city}`,
      "location": {
        "@type": "Place",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": city
        }
      },
      ...(eventDate && { "startDate": eventDate })
    }
  }),

  // Featured listings page
  featuredGlobal: (): SEOData => ({
    title: "Featured Businesses & Events Near You | NextUpNearMe",
    description: "See which businesses and events are featured in your area. Explore highlighted upcoming openings on NextUpNearMe.",
    keywords: "featured businesses near me, promoted listings, best new openings",
    canonical: "https://www.nextupnearme.com/featured/",
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Featured Businesses & Events",
      "description": "Highlighted upcoming openings and events"
    }
  }),

  // Coming soon city pages (fallback)
  cityComingSoon: (city: string): SEOData => ({
    title: `Coming Soon to ${city} | NextUpNearMe`,
    description: `NextUpNearMe is launching soon in ${city}! Sign up to get notified when we go live and be the first to discover new businesses and events opening near you.`,
    keywords: `new businesses ${city}, coming soon ${city}, nextupnearme ${city}`,
    canonical: `https://www.nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}/coming-soon/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": `Coming Soon to ${city}`,
      "description": `NextUpNearMe launching soon in ${city}`
    }
  }),

  // Static pages
  about: (): SEOData => ({
    title: "About NextUpNearMe – Discover What's Opening Soon",
    description: "NextUpNearMe helps people discover new businesses and events opening in their city. Learn about our mission and how we support local communities.",
    keywords: "about nextupnearme, local discovery, business directory, community platform",
    canonical: "https://www.nextupnearme.com/about/"
  }),

  howItWorks: (): SEOData => ({
    title: "How It Works – NextUpNearMe",
    description: "Learn how NextUpNearMe connects locals with new businesses and events. Free listings for owners, easy discovery for customers.",
    keywords: "how nextupnearme works, business listings, local discovery guide",
    canonical: "https://www.nextupnearme.com/how-it-works/"
  }),

  contact: (): SEOData => ({
    title: "Contact NextUpNearMe",
    description: "Get in touch with the NextUpNearMe team for support, partnerships, or questions about business listings.",
    keywords: "contact nextupnearme, support, business partnerships",
    canonical: "https://www.nextupnearme.com/contact/"
  }),

  comingSoon: (): SEOData => ({
    title: "Coming Soon to Your City | NextUpNearMe",
    description: "NextUpNearMe is expanding to cities nationwide. Be the first to discover new businesses and events opening in your area when we launch.",
    keywords: "nextupnearme coming soon, local business discovery, new businesses near me, events near me",
    canonical: "https://www.nextupnearme.com/coming-soon/"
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
  "Retail & Stores": [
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
    "service businesses opening soon",
    "professional services opening",
    "local services coming soon",
    "salons opening soon",
    "repair shops opening"
  ],
  "Automotive": [
    "auto shops opening",
    "car dealerships",
    "automotive services"
  ]
};

// Helper function to get subcategory examples for meta descriptions
function getSubcategoryExamples(category: string): string {
  const examples: Record<string, string> = {
    "Food & Drink": "restaurants, cafes, bars",
    "Retail & Stores": "clothing stores, boutiques, specialty stores",
    "Health & Wellness": "gyms, spas, yoga studios",
    "Entertainment": "theaters, venues, gaming centers",
    "Services": "salons, barber shops, repair services, professional services",
    "Events": "concerts, festivals, workshops"
  };
  return examples[category] || "various businesses";
}

// URL generation utilities (friendly slugs)
export const generateURL = {
  city: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/`,
  category: (city: string, category: string) => 
    `/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/`,
  subcategory: (city: string, category: string, subcategory: string) => 
    `/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/${subcategory.toLowerCase().replace(/\s+/g, '-')}/`,
  business: (city: string, category: string, businessName: string) => 
    `/${city.toLowerCase().replace(/\s+/g, '-')}/${category.toLowerCase().replace(/\s+/g, '-')}/${businessName.toLowerCase().replace(/\s+/g, '-')}/`,
  event: (city: string, eventName: string) => 
    `/${city.toLowerCase().replace(/\s+/g, '-')}/events/${eventName.toLowerCase().replace(/\s+/g, '-')}/`,
  featured: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/featured/`,
  justOpened: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/just-opened/`,
  events: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/events/`,
  cityComingSoon: (city: string) => `/${city.toLowerCase().replace(/\s+/g, '-')}/coming-soon/`
};

// H1 heading templates for consistency
export const H1Templates = {
  homepage: "Discover What's Opening Next Near You",
  cityPage: (city: string) => `Businesses Opening Soon in ${city}`,
  categoryPage: (category: string, city: string) => `${category} Businesses Opening Soon in ${city}`,
  businessProfile: (businessName: string, openingDate?: string) => 
    `${businessName}${openingDate ? ` – Opening ${openingDate}` : ' – Opening Soon'}`,
  eventProfile: (eventName: string) => eventName,
  featuredPage: "Featured Businesses Opening Soon",
  justOpenedPage: (city: string) => `Recently Opened in ${city}`,
  cityComingSoon: (city: string) => `We're Not Live in ${city} Yet – But We're Coming Soon!`,
  servicesCategory: (city: string) => `Service Businesses Opening Soon in ${city}`
};