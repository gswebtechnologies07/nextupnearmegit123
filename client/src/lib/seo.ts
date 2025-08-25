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
    description: "Discover businesses opening soon in your city. Find new restaurants, shops, services, and events before they launch in Atlanta, Nashville, Austin, Denver, and more cities nationwide.",
    keywords: "businesses opening soon, new restaurants opening, shops opening soon Atlanta, upcoming events Nashville, local discovery Austin, restaurant openings Denver, store openings near me, city events, business listings, coming soon near me",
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
    description: `Discover the hottest restaurants opening soon in ${city}, exciting new shops, and innovative businesses launching in your neighborhood. Be the first to know what's opening next in ${city} with exclusive early access updates.`,
    keywords: `restaurants opening soon ${city}, new restaurants ${city}, shops opening soon ${city}, ${city} business openings, new businesses ${city}, ${city} restaurant launches, upcoming ${city} stores, ${city} coming soon, ${city} local business directory, what's opening in ${city}`,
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
      title: `New ${category} Businesses Opening Soon in ${city} | NextUpNearMe`,
      description: `Discover amazing ${category} businesses opening soon in ${city} and surrounding neighborhoods. From ${subcategoryExamples} to unique local favorites, find out what's launching near you first.`,
      keywords: `${category.toLowerCase()} opening soon ${city}, new ${category.toLowerCase()} ${city}, best ${category.toLowerCase()} ${city}, ${city} ${category.toLowerCase()} openings, upcoming ${category.toLowerCase()} businesses ${city}, ${city} ${category.toLowerCase()} news, local ${category.toLowerCase()} ${city}`,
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
    title: `Just Opened: New Restaurants & Businesses in ${city} | NextUpNearMe`,
    description: `Discover restaurants and businesses that just opened in ${city} this month. Explore the newest hotspots, cafes, shops, and services that recently launched in your neighborhood.`,
    keywords: `just opened ${city}, recently opened businesses ${city}, new restaurants ${city}, new shops ${city}, latest openings ${city}, brand new ${city}, grand openings ${city}, recently launched ${city}`,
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
    title: `${businessName} – New ${category} Opening Soon in ${city} | NextUpNearMe`,
    description: `${businessName} is an exciting new ${category.toLowerCase()} opening soon in ${city}. Get the inside scoop on their opening date, exact location, menu details, and exclusive launch information.`,
    keywords: `${businessName} ${city}, ${businessName} opening, new ${category.toLowerCase()} ${city}, ${businessName} grand opening, ${city} ${businessName}, when does ${businessName} open, ${businessName} location ${city}`,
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

// Helper function to get subcategory examples for meta descriptions with local appeal
function getSubcategoryExamples(category: string): string {
  const examples: Record<string, string> = {
    "Food & Drink": "trendy restaurants, cozy cafes, craft breweries, local eateries",
    "Retail & Shopping": "boutique clothing stores, unique specialty shops, local retailers",
    "Health & Wellness": "fitness studios, luxury spas, wellness centers, yoga studios",
    "Entertainment": "live music venues, entertainment centers, local theaters",
    "Services": "full-service salons, professional services, local specialists",
    "Events": "community events, live concerts, local festivals, workshops"
  };
  return examples[category] || "exciting local businesses";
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