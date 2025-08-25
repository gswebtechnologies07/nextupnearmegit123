// Home page configuration - easily manage content without touching component code
// This file controls what appears on the home page sections

export interface City {
  value: string;
  label: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  color: string;
}

export interface HomePageCopy {
  hero: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    monthlyDigestButton: string;
    learnMoreButton: string;
  };
  categories: {
    title: string;
    subtitle: string;
    viewAllButton: string;
  };
  featured: {
    title: string;
    subtitle: string;
    viewAllButton: string;
  };
  justOpened: {
    title: string;
    subtitle: string;
    viewAllButton: string;
  };
  faq: {
    title: string;
    subtitle: string;
    viewMoreButton: string;
    contactMessage: string;
    contactLink: string;
  };
}

// POPULAR CITIES CONFIGURATION
// You can have 3-6 cities here. Just add/remove cities as needed.
export const POPULAR_CITIES: City[] = [
  { value: "atlanta-ga", label: "Atlanta, GA" },
  { value: "nashville-tn", label: "Nashville, TN" },
  { value: "portland-or", label: "Portland, OR" },
  { value: "austin-tx", label: "Austin, TX" },
  { value: "cincinnati-oh", label: "Cincinnati, OH" },
  { value: "denver-co", label: "Denver, CO" },
];

// HOME PAGE CATEGORIES CONFIGURATION  
// These 4 categories will show on the home page. Change the order or swap out categories as needed.
// Available categories: food-drink, retail, services, fitness, entertainment, automotive, health, professional
export const HOME_PAGE_CATEGORIES: Category[] = [
  { id: 'food-drink', name: 'Food & Drink', icon: '🍕', count: 245, color: 'bg-red-50 hover:bg-red-100' },
  { id: 'retail', name: 'Retail & Shopping', icon: '🛍️', count: 189, color: 'bg-purple-50 hover:bg-purple-100' },
  { id: 'services', name: 'Services', icon: '✂️', count: 134, color: 'bg-blue-50 hover:bg-blue-100' },
  { id: 'fitness', name: 'Fitness & Wellness', icon: '💪', count: 98, color: 'bg-green-50 hover:bg-green-100' },
];

// ALL AVAILABLE CATEGORIES 
// This is the complete list of categories. Don't modify this unless adding new category types.
export const ALL_CATEGORIES: Category[] = [
  { id: 'food-drink', name: 'Food & Drink', icon: '🍕', count: 245, color: 'bg-red-50 hover:bg-red-100' },
  { id: 'retail', name: 'Retail & Shopping', icon: '🛍️', count: 189, color: 'bg-purple-50 hover:bg-purple-100' },
  { id: 'fitness', name: 'Fitness & Wellness', icon: '💪', count: 98, color: 'bg-green-50 hover:bg-green-100' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', count: 76, color: 'bg-yellow-50 hover:bg-yellow-100' },
  { id: 'services', name: 'Services', icon: '✂️', count: 134, color: 'bg-blue-50 hover:bg-blue-100' },
  { id: 'health', name: 'Health & Beauty', icon: '💄', count: 67, color: 'bg-pink-50 hover:bg-pink-100' },
  { id: 'technology', name: 'Technology', icon: '💻', count: 43, color: 'bg-blue-50 hover:bg-blue-100' },
  { id: 'automotive', name: 'Automotive', icon: '🚗', count: 45, color: 'bg-gray-50 hover:bg-gray-100' },
  { id: 'professional', name: 'Professional Services', icon: '💼', count: 112, color: 'bg-indigo-50 hover:bg-indigo-100' },
  { id: 'education', name: 'Education', icon: '🎓', count: 38, color: 'bg-emerald-50 hover:bg-emerald-100' },
  { id: 'arts', name: 'Arts & Culture', icon: '🎨', count: 29, color: 'bg-violet-50 hover:bg-violet-100' },
  { id: 'travel', name: 'Travel & Hospitality', icon: '🏨', count: 52, color: 'bg-cyan-50 hover:bg-cyan-100' },
];

// SOCIAL MEDIA CONFIGURATION
// Update social media URLs for the platform
export const SOCIAL_MEDIA_LINKS = {
  facebook: "https://www.facebook.com/nextupnearme",
  instagram: "https://www.instagram.com/nextupnearme", 
  youtube: "https://www.youtube.com/@nextupnearme",
  twitter: "https://www.twitter.com/nextupnearme"
};

// Helper function to validate configuration
export function validateHomeConfig() {
  if (POPULAR_CITIES.length < 3 || POPULAR_CITIES.length > 6) {
    console.warn(`Warning: POPULAR_CITIES should have 3-6 cities, currently has ${POPULAR_CITIES.length}`);
  }
  
  if (HOME_PAGE_CATEGORIES.length !== 4) {
    console.warn(`Warning: HOME_PAGE_CATEGORIES should have exactly 4 categories, currently has ${HOME_PAGE_CATEGORIES.length}`);
  }
  
  // Check if home page categories exist in all categories
  const allCategoryIds = ALL_CATEGORIES.map(cat => cat.id);
  const invalidCategories = HOME_PAGE_CATEGORIES.filter(cat => !allCategoryIds.includes(cat.id));
  
  if (invalidCategories.length > 0) {
    console.warn(`Warning: Invalid categories in HOME_PAGE_CATEGORIES:`, invalidCategories.map(cat => cat.id));
  }
}

// Default city for initial load
export const DEFAULT_CITY = POPULAR_CITIES[0]?.value || "austin";

// HOME PAGE COPY CONFIGURATION
// Update any text that appears on the home page
export const HOME_PAGE_COPY: HomePageCopy = {
  hero: {
    title: "Discover What's Opening Soon Near You",
    subtitle: "Find new restaurants, shops, and businesses opening soon in your city. Get exclusive early access to upcoming openings, grand openings, and local events before they launch.",
    searchPlaceholder: "Enter your city to search",
    monthlyDigestButton: "Get Free Monthly Updates",
    learnMoreButton: "How It Works"
  },
  categories: {
    title: "Explore by Category",
    subtitle: "Find exactly what you're looking for in your city",
    viewAllButton: "View All Categories"
  },
  featured: {
    title: "Featured Listings",
    subtitle: "Don't miss these exciting new businesses opening in cities across the country",
    viewAllButton: "View All Featured"
  },
  justOpened: {
    title: "Just Opened in {city}",
    subtitle: "Check out these exciting new businesses that recently opened their doors",
    viewAllButton: "View All Recently Opened"
  },
  faq: {
    title: "Frequently Asked Questions",
    subtitle: "Everything you need to know about NextUpNearMe",
    viewMoreButton: "View More Questions",
    contactMessage: "Still have questions? We're here to help!",
    contactLink: "Contact Us →"
  }
};