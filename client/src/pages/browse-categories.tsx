import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import SEOHead from "@/components/layout/seo-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, ArrowRight, Search, Filter, Building, TrendingUp, Bell, Share2, Clock, ArrowLeft, ChevronDown, ChevronUp, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { SEOTemplates } from "@/lib/seo";
import NotificationModal from "@/components/ui/notification-modal";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

// Mock data similar to city listings
interface Listing {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  city: string;
  neighborhood?: string;
  description: string;
  openingDate?: string;
  estimatedTimeframe?: string;
  image: string;
  tier: "free" | "tier2" | "tier3";
  status: "upcoming" | "recently-opened" | "relocating";
  type: "business" | "event";
}

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  color: string;
}

// Static category details for descriptions and subcategories
const CATEGORY_DETAILS: Record<string, { description: string; subcategories: string[]; gradientColor: string; }> = {
  'food-drink': {
    description: 'Restaurants, cafes, bars, and food trucks',
    subcategories: ['Coffee Store', 'Restaurant', 'Bar & Lounge', 'Food Truck', 'Bakery', 'Fast Casual', 'Fine Dining'],
    gradientColor: 'bg-gradient-to-br from-orange-50 to-red-50'
  },
  'retail': {
    description: 'Stores, boutiques, and shopping centers',
    subcategories: ['Clothing Store', 'Electronics', 'Home & Garden', 'Bookstore', 'Jewelry', 'Specialty Store', 'Department Store'],
    gradientColor: 'bg-gradient-to-br from-pink-50 to-purple-50'
  },
  'fitness': {
    description: 'Gyms, spas, yoga studios, and wellness centers',
    subcategories: ['Gym', 'Yoga Studio', 'Spa', 'Martial Arts', 'Dance Studio', 'Pilates', 'Wellness Center'],
    gradientColor: 'bg-gradient-to-br from-green-50 to-emerald-50'
  },
  'entertainment': {
    description: 'Movie theaters, clubs, bars, and venues',
    subcategories: ['Movie Theater', 'Live Music Venue', 'Comedy Club', 'Gaming Center', 'Bowling Alley', 'Arcade', 'Event Venue'],
    gradientColor: 'bg-gradient-to-br from-blue-50 to-indigo-50'
  },
  'services': {
    description: 'Salons, repair shops, and professional services',
    subcategories: ['Hair Salon', 'Barber Shop', 'Nail Salon', 'Repair Shop', 'Cleaning Service', 'Pet Grooming', 'Laundry Service'],
    gradientColor: 'bg-gradient-to-br from-yellow-50 to-orange-50'
  },
  'health': {
    description: 'Clinics, dental offices, and medical centers',
    subcategories: ['Dental Office', 'Medical Clinic', 'Pharmacy', 'Urgent Care', 'Veterinary Clinic', 'Eye Care', 'Physical Therapy'],
    gradientColor: 'bg-gradient-to-br from-teal-50 to-cyan-50'
  },
  'automotive': {
    description: 'Car dealerships, repair shops, and services',
    subcategories: ['Auto Repair', 'Car Dealership', 'Car Wash', 'Auto Parts', 'Gas Station', 'Tire Shop', 'Oil Change'],
    gradientColor: 'bg-gradient-to-br from-gray-50 to-slate-50'
  },
  'professional': {
    description: 'Law firms, consultancies, and business services',
    subcategories: ['Law Firm', 'Accounting', 'Real Estate', 'Insurance', 'Consulting', 'Marketing Agency', 'Financial Services'],
    gradientColor: 'bg-gradient-to-br from-violet-50 to-purple-50'
  }
};

const MOCK_LISTINGS: Listing[] = [
  {
    id: 1,
    name: "Artisan Coffee Roasters",
    category: "Food & Drink",
    subcategory: "Coffee Store",
    city: "Austin",
    neighborhood: "Downtown",
    description: "Locally sourced, small-batch coffee roasting with a focus on sustainability and community.",
    openingDate: "2025-03-15",
    image: "☕",
    tier: "tier3",
    status: "upcoming",
    type: "business"
  },
  {
    id: 2,
    name: "Vintage Threads Boutique",
    category: "Retail & Stores",
    subcategory: "Clothing Store",
    city: "Austin",
    neighborhood: "South Austin",
    description: "Curated vintage and sustainable fashion for the modern wardrobe.",
    openingDate: "2025-02-28",
    image: "👗",
    tier: "tier2",
    status: "upcoming",
    type: "business"
  },
  {
    id: 3,
    name: "TechFit Gym",
    category: "Fitness & Wellness",
    subcategory: "Gym",
    city: "Austin",
    neighborhood: "East Austin",
    description: "High-tech fitness experience with AI-powered personal training.",
    estimatedTimeframe: "Spring 2025",
    image: "🏋️",
    tier: "tier3",
    status: "upcoming",
    type: "business"
  },
  {
    id: 4,
    name: "The Craft Kitchen",
    category: "Food & Drink",
    subcategory: "Restaurant",
    city: "Austin",
    neighborhood: "Westlake",
    description: "Farm-to-table dining experience featuring local ingredients.",
    openingDate: "2025-01-20",
    image: "🍽️",
    tier: "tier3",
    status: "recently-opened",
    type: "business"
  },
];


export default function BrowseCategories() {
  const [location, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedSubcategory, setSelectedSubcategory] = useState("All Subcategories");
  const [sortBy, setSortBy] = useState("recent");
  const [listingType, setListingType] = useState("All");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { toast } = useToast();

  // Fetch categories with live counts from API (anti-caching enabled)
  const { data: apiCategories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 0, // Always fetch fresh data
    gcTime: 30000, // Cache for 30 seconds only
    refetchOnMount: true, // Always refetch when component mounts
    refetchOnWindowFocus: true // Refetch when window gains focus
  });

  // Fetch real businesses from API
  const { data: businessesData = [], isLoading } = useQuery({
    queryKey: ["/api/businesses"],
    enabled: true,
  });

  // Combine API categories with static category details and real subcategories from business data
  const categories = apiCategories.map(cat => {
    // Get real subcategories from actual business data
    const realSubcategories = businessesData
      .filter((business: any) => business.category === cat.name)
      .map((business: any) => business.subcategory || business.category)
      .filter(Boolean);
    const uniqueRealSubcategories = Array.from(new Set(realSubcategories));
    
    return {
      ...cat,
      description: CATEGORY_DETAILS[cat.id]?.description || '',
      subcategories: uniqueRealSubcategories.length > 0 ? uniqueRealSubcategories : CATEGORY_DETAILS[cat.id]?.subcategories || [],
      gradientColor: CATEGORY_DETAILS[cat.id]?.gradientColor || 'bg-gradient-to-br from-gray-50 to-slate-50'
    };
  });

  // Get all subcategories for autocomplete from real business data
  const allRealSubcategories = businessesData
    .map((business: any) => business.subcategory || business.category)
    .filter(Boolean);
  const uniqueSubcategories = Array.from(new Set(allRealSubcategories));

  // Generate dynamic sort options based on real data
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
  const hasRecentlyOpened = businessesData.some((business: any) => 
    business.openingDate && new Date(business.openingDate) >= thirtyDaysAgo && new Date(business.openingDate) <= now
  );
  const hasEvents = businessesData.some((business: any) => business.listingType === 'event');
  const hasBusinesses = businessesData.some((business: any) => business.listingType === 'business' || !business.listingType);

  const SORT_OPTIONS = [
    { value: "recent", label: "Most Recent" },
    ...(hasRecentlyOpened ? [{ value: "just-opened", label: "Just Opened" }] : []),
    ...(hasBusinesses ? [{ value: "business-first", label: "Business First" }] : []),
    ...(hasEvents ? [{ value: "event-first", label: "Event First" }] : []),
    { value: "opening-date", label: "Opening Date" }
  ];

  // Generate dynamic listing type options based on real data
  const totalCount = businessesData.length;
  const businessCount = businessesData.filter((business: any) => business.listingType === 'business' || !business.listingType).length;
  const eventCount = businessesData.filter((business: any) => business.listingType === 'event').length;

  const LISTING_TYPE_OPTIONS = [
    { value: "All", label: `All Businesses and Events (${totalCount})` },
    ...(businessCount > 0 ? [{ value: "Businesses Only", label: `Businesses Only (${businessCount})` }] : []),
    ...(eventCount > 0 ? [{ value: "Events Only", label: `Events Only (${eventCount})` }] : [])
  ];

  // Update suggestions based on search term
  useEffect(() => {
    if (searchTerm.length > 0) {
      const filtered = uniqueSubcategories.filter(subcategory =>
        subcategory.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 8)); // Limit to 8 suggestions
    } else {
      setSuggestions([]);
    }
  }, [searchTerm]);
  
  // Collapse states
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [categoriesExpanded, setCategoriesExpanded] = useState(true);
  
  // Notification modal state
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Generate SEO data for browse categories page
  const seoData = selectedCategory !== "All Categories" ? 
    SEOTemplates.categoryPage("All Cities", selectedCategory) :
    {
      title: "Browse Business Categories | NextUpNearMe",
      description: "Discover upcoming businesses organized by category. Find new restaurants, stores, services, and events opening soon near you.",
      keywords: "browse categories, business types, new businesses, restaurants, stores, services, upcoming openings",
      canonical: "https://www.nextupnearme.com/browse/"
    };

  // Get URL parameters for selected category
  useEffect(() => {
    if (!categories.length) return;
    
    // First check for path parameter (e.g., /categories/food-drink)
    const pathMatch = location.match(/^\/categories\/(.+)$/);
    if (pathMatch) {
      const categorySlug = pathMatch[1];
      const category = categories.find(cat => cat.id === categorySlug);
      if (category) {
        setSelectedCategory(category.name);
        setSelectedSubcategory("All Subcategories");
        return;
      }
    }
    
    // Fallback to query parameter (e.g., /categories?category=food-drink)
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    if (categoryParam) {
      const category = categories.find(cat => cat.id === categoryParam);
      if (category) {
        setSelectedCategory(category.name);
        setSelectedSubcategory("All Subcategories");
      }
    }
  }, [location, categories]);

  const handleCategoryClick = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    if (category) {
      setSelectedCategory(category.name);
      setSelectedSubcategory("All Subcategories"); // Reset subcategory when category changes
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    // Check if it's a category or subcategory
    const isCategory = categories.find(cat => cat.name === suggestion);
    
    if (isCategory) {
      setSelectedCategory(suggestion);
      setSelectedSubcategory("All Subcategories");
    } else {
      // It's a subcategory - find which category it belongs to
      const parentCategory = categories.find(cat => 
        cat.subcategories.includes(suggestion)
      );
      if (parentCategory) {
        setSelectedCategory(parentCategory.name);
        setSelectedSubcategory(suggestion);
      }
    }
    
    setSearchTerm(suggestion);
    setShowSuggestions(false);
  };





  const handleNotifyMe = (listingId: string) => {
    const listing = listings.find(l => l.id === listingId);
    if (listing) {
      setSelectedListing(listing);
      setNotificationModalOpen(true);
    } else {
      toast({
        title: "Error",
        description: "Could not find listing details.",
        variant: "destructive"
      });
    }
  };

  const handleShare = (listing: Listing) => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Link copied!",
      description: "Share this listing with friends.",
    });
  };

  // Convert API data to Listing format and apply filters
  const listings: Listing[] = React.useMemo(() => {
    let converted: Listing[] = businessesData.map((business: any) => ({
      id: business.id,
      name: business.name,
      category: business.category,
      subcategory: business.subcategory || business.category,
      city: business.city,
      neighborhood: business.neighborhood || business.city,
      description: business.description || "New business opening soon",
      openingDate: business.openingDate,
      estimatedTimeframe: business.estimatedTimeframe,
      image: business.listingType === 'event' ? "🎉" : "🏢", // Use event icon for events
      tier: business.tier || "free",
      status: business.status === 'approved' ? 'upcoming' : business.status || 'upcoming',
      type: business.listingType === 'event' ? 'event' : 'business'
    }));

    // Filter by category
    if (selectedCategory !== "All Categories") {
      converted = converted.filter(listing => listing.category === selectedCategory);
    }
    
    // Filter by subcategory
    if (selectedSubcategory !== "All Subcategories") {
      converted = converted.filter(listing => listing.subcategory === selectedSubcategory);
    }
    
    // Filter by type
    if (listingType === "Businesses Only") {
      converted = converted.filter(listing => listing.type === "business");
    } else if (listingType === "Events Only") {
      converted = converted.filter(listing => listing.type === "event");
    }
    
    // Filter for just-opened when that sort is selected
    if (sortBy === "just-opened") {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
      converted = converted.filter(listing => 
        listing.openingDate && 
        new Date(listing.openingDate) >= thirtyDaysAgo && 
        new Date(listing.openingDate) <= now
      );
    }
    
    // Apply sorting
    converted.sort((a, b) => {
      // Featured businesses always come first
      if (a.tier === "tier3" && b.tier !== "tier3") return -1;
      if (a.tier !== "tier3" && b.tier === "tier3") return 1;
      
      if (sortBy === "recent") {
        return new Date(b.openingDate || "2025-01-01").getTime() - new Date(a.openingDate || "2025-01-01").getTime();
      } else if (sortBy === "just-opened") {
        // Calculate which businesses opened in the last 30 days
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
        
        const aIsJustOpened = a.openingDate && new Date(a.openingDate) >= thirtyDaysAgo && new Date(a.openingDate) <= now;
        const bIsJustOpened = b.openingDate && new Date(b.openingDate) >= thirtyDaysAgo && new Date(b.openingDate) <= now;
        
        if (aIsJustOpened && !bIsJustOpened) return -1;
        if (!aIsJustOpened && bIsJustOpened) return 1;
        
        // If both are just opened, sort by most recent opening date
        if (aIsJustOpened && bIsJustOpened) {
          return new Date(b.openingDate || "2025-01-01").getTime() - new Date(a.openingDate || "2025-01-01").getTime();
        }
        return 0;
      } else if (sortBy === "business-first") {
        if (a.type === "business" && b.type === "event") return -1;
        if (a.type === "event" && b.type === "business") return 1;
        return 0;
      } else if (sortBy === "event-first") {
        if (a.type === "event" && b.type === "business") return -1;
        if (a.type === "business" && b.type === "event") return 1;
        return 0;
      } else if (sortBy === "opening-date") {
        const dateA = a.openingDate ? new Date(a.openingDate) : new Date("2025-12-31");
        const dateB = b.openingDate ? new Date(b.openingDate) : new Date("2025-12-31");
        return dateA.getTime() - dateB.getTime();
      }
      return 0;
    });
    
    return converted;
  }, [businessesData, selectedCategory, selectedSubcategory, listingType, sortBy]);

  // Remove duplicate category fetch - using the one above

  const filteredCategories = categories.filter((category: any) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearchSubmit = () => {
    if (searchTerm.trim()) {
      // Check if search term matches a category
      const matchedCategory = categories.find((cat: any) => 
        cat.name.toLowerCase() === searchTerm.toLowerCase()
      );
      if (matchedCategory) {
        setSelectedCategory(matchedCategory.name);
        setSelectedSubcategory("All Subcategories");
        setSearchTerm("");
        setShowSuggestions(false);
        return;
      }
      
      // Check if search term matches a subcategory
      const matchedSubcategory = uniqueSubcategories.find(sub => 
        sub.toLowerCase() === searchTerm.toLowerCase()
      );
      if (matchedSubcategory) {
        const parentCategory = categories.find((cat: any) => 
          cat.subcategories && cat.subcategories.includes(matchedSubcategory)
        );
        if (parentCategory) {
          setSelectedCategory(parentCategory.name);
          setSelectedSubcategory(matchedSubcategory);
          setSearchTerm("");
          setShowSuggestions(false);
        }
      }
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white" style={{ paddingTop: 0 }}>
      <SEOHead seoData={seoData} />
      {/* Hide header on mobile for subpages to maximize screen space */}
      <div className="hidden md:block">
        <Header />
      </div>
      
      {/* Hero Section with Fixed Search - always stays at top */}
      <section className="fixed top-0 md:top-16 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-md" data-testid="search-filter-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Header with Back Arrow */}
          <div className="text-center mb-4">
            <div className="relative mb-4">
              <Button
                variant="ghost"
                onClick={() => setLocation('/')}
                className="absolute left-0 top-1/2 -translate-y-1/2 p-2 text-num-black hover:text-gray-700"
                data-testid="button-back-home"
              >
                <ArrowLeft size={20} />
              </Button>
              <h1 className="text-2xl sm:text-3xl font-bold text-dark-navy">
                Browse by Category
              </h1>
            </div>


            {/* Show More / Show Less Toggle */}
            <div className="text-center mb-4">
              <button
                onClick={() => setFiltersExpanded(!filtersExpanded)}
                className="inline-flex items-center gap-2 text-sm text-gray-700 font-medium hover:text-gray-800 transition-colors"
                data-testid="button-show-more"
              >
                <span>{filtersExpanded ? 'Hide Filters' : 'Show Filters'}</span>
                {filtersExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
            
            {/* Everything below Show More button is collapsible */}
            {filtersExpanded && (
              <div className="animate-in slide-in-from-top-2 duration-200">
                <div className="max-w-2xl mx-auto relative mb-6">
                  {/* Unified search bar with same design as CitySearch component */}
                  <div className="flex border-2 border-gray-300 rounded-2xl focus-within:border-num-teal focus-within:ring-1 focus-within:ring-num-teal transition-colors overflow-hidden bg-white shadow-sm">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                      <Input
                        placeholder="Search categories or business types..."
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setShowSuggestions(e.target.value.length > 0);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSearchSubmit();
                          }
                          if (e.key === 'Escape') {
                            setShowSuggestions(false);
                          }
                        }}
                        onFocus={() => searchTerm.length > 0 && setShowSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        className="pl-12 pr-4 py-4 text-lg border-0 rounded-none focus:ring-0 focus:outline-none bg-transparent"
                        data-testid="input-category-search"
                      />
                    </div>
                    <Button
                      onClick={handleSearchSubmit}
                      className="px-6 py-4 bg-num-teal hover:bg-num-dark-teal text-white rounded-none border-0 rounded-r-2xl"
                      data-testid="button-search"
                    >
                      Search
                    </Button>
                  </div>
                    
                  {/* Search Suggestions */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
                      {suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 flex items-center gap-3"
                          data-testid={`suggestion-${index}`}
                        >
                          <Search size={16} className="text-gray-400" />
                          <span className="text-gray-700">
                            {suggestion}
                            {categories.find((cat: any) => cat.name === suggestion) ? (
                              <span className="text-xs text-gray-500 ml-2">Category</span>
                            ) : (
                              <span className="text-xs text-gray-500 ml-2">Subcategory</span>
                            )}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Filters */}
                <div className="mb-6">
                  <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                    <div className="flex gap-3 flex-wrap justify-center">
                      <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger className="w-48 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="All Categories">All Categories</SelectItem>
                          {categories.map((category: any) => (
                            <SelectItem key={category.id} value={category.name}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      {/* Subcategory Dropdown - Show when a specific category is selected */}
                      {selectedCategory !== "All Categories" && (
                        <Select value={selectedSubcategory} onValueChange={setSelectedSubcategory}>
                          <SelectTrigger className="w-52 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-subcategory-filter">
                            <SelectValue placeholder="Select subcategory..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="All Subcategories">All Subcategories</SelectItem>
                            {categories.find((cat: any) => cat.name === selectedCategory)?.subcategories?.map((subcategory: string) => (
                              <SelectItem key={subcategory} value={subcategory}>
                                {subcategory}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      
                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-44 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-sort">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SORT_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Select value={listingType} onValueChange={setListingType}>
                        <SelectTrigger className="w-48 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-listing-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LISTING_TYPE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main content with proper top spacing for fixed search section */}
      <div className="pt-44 md:pt-52 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-10">
            
            {/* Collapsible Categories Grid - Only show if All Categories selected */}
            {selectedCategory === "All Categories" && (
              <section>
                <button
                  onClick={() => setCategoriesExpanded(!categoriesExpanded)}
                  className="flex items-center gap-3 mb-6 hover:text-gray-800 transition-colors w-full text-left"
                  data-testid="button-toggle-categories"
                >
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-primary/80 rounded-xl flex items-center justify-center">
                    <Building className="text-white" size={20} />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-dark-navy">
                      All Categories
                    </h2>
                    <p className="text-gray-600 text-sm">Find exactly what you're looking for</p>
                  </div>
                  {categoriesExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                
                {categoriesExpanded && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryClick(category.id)}
                      className={`${category.color} rounded-2xl p-4 md:p-6 text-center hover:shadow-lg transition-all duration-300 group border border-gray-100 hover:-translate-y-1`}
                      data-testid={`category-${category.id}`}
                    >
                    <div className="text-2xl md:text-3xl mb-2 md:mb-3 group-hover:scale-110 transition-transform duration-300">{category.icon}</div>
                    <h3 className="text-base md:text-lg font-bold text-dark-navy mb-1 md:mb-2 group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 text-xs md:text-sm mb-1 md:mb-2">
                      {category.count} upcoming
                    </p>
                    <p className="text-xs text-gray-500 mb-2 md:mb-3 hidden sm:block">
                      {category.description}
                    </p>
                    <div className="flex items-center justify-center text-primary text-sm font-medium">
                      <span>Explore</span>
                      <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                    </button>
                  ))}
                </div>
                )}
              </section>
            )}

            {/* Featured Businesses Horizontal Scroll Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <Star className="text-white" size={20} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-dark-navy">
                    Featured Listings
                  </h2>
                  <p className="text-gray-600 text-sm">Featured businesses and events across all cities</p>
                </div>
              </div>

              {/* Horizontal Scroll Container for Mobile */}
              <div className="relative rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 p-4 md:p-6">
                {/* Mobile: Horizontal scroll */}
                <div className="block md:hidden overflow-x-auto scrollbar-hide touch-pan-x">
                  <div className="flex gap-4 pb-2 min-w-max">
                    {(listings.filter(listing => listing.tier === 'tier3' || listing.tier === 'Featured').length > 0 
                      ? listings.filter(listing => listing.tier === 'tier3' || listing.tier === 'Featured')
                      : listings.slice(0, 6)
                    ).slice(0, 6).map((listing) => (
                      <div
                        key={listing.id} 
                        className="flex-none w-80 group hover:shadow-lg transition-all duration-300 bg-white rounded-xl border border-gray-100 cursor-pointer"
                        onClick={() => setLocation(`/business/${listing.id}`)}
                      >
                        <div className="p-4">
                          {/* Business Image - Show real images for tier 2/3 */}
                          <div className="w-full h-32 bg-gradient-to-r from-gray-100 to-gray-50 rounded-xl mb-4 overflow-hidden relative">
                            {listing.tier === 'tier2' || listing.tier === 'tier3' ? (
                              <div className="w-full h-full bg-gradient-to-r from-primary/20 to-accent/20 flex items-center justify-center">
                                <div className="text-4xl">{listing.image}</div>
                                <div className="absolute bottom-2 right-2 bg-white/90 px-2 py-1 rounded text-xs font-medium">
                                  📷 Gallery Available
                                </div>
                              </div>
                            ) : (
                              <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                <div className="text-2xl opacity-50">{listing.image}</div>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex items-start gap-4 mb-4">
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <h3 className="font-bold text-base text-dark-navy group-hover:text-primary transition-colors line-clamp-2">
                                  {listing.name}
                                </h3>
                                <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-medium whitespace-nowrap">
                                  Featured
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">{listing.subcategory}</p>
                              <div className="flex items-center gap-1 mb-3">
                                <Calendar size={10} className="text-primary" />
                                <span className="text-xs text-gray-700">
                                  {listing.openingDate ? new Date(listing.openingDate).toLocaleDateString() : listing.estimatedTimeframe}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                // Handle follow action
                              }}
                              className="px-2 rounded-xl border-gray-300 hover:border-gray-600 hover:text-gray-600 transition-all duration-300 flex-1 text-xs"
                              data-testid={`button-follow-${listing.id}`}
                            >
                              <Heart size={12} className="mr-1" />
                              Follow
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                // handleLike logic
                              }}
                              className="px-2 rounded-xl border-gray-300 hover:border-red-300 hover:text-red-500 transition-all duration-300"
                              data-testid={`button-like-${listing.id}`}
                            >
                              <Heart size={12} className="text-red-500" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShare(listing);
                              }}
                              className="px-2 rounded-xl border-gray-300 hover:border-primary hover:text-primary transition-all duration-300"
                              data-testid={`button-share-${listing.id}`}
                            >
                              <Share2 size={12} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Desktop: Grid layout */}
                <div className="hidden md:block">
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {(listings.filter(listing => listing.tier === 'tier3' || listing.tier === 'Featured').length > 0 
                      ? listings.filter(listing => listing.tier === 'tier3' || listing.tier === 'Featured')
                      : listings.slice(0, 6)
                    ).slice(0, 6).map((listing) => (
                    <Card 
                      key={listing.id} 
                      className="group hover:shadow-lg transition-all duration-300 bg-white rounded-xl border border-gray-100 cursor-pointer"
                      onClick={() => setLocation(`/business/${listing.id}`)}
                    >
                        <CardContent className="p-4 md:p-5">
                          {/* Business Image - Show real images for tier 2/3 */}
                          <div className="w-full h-28 md:h-32 bg-gradient-to-r from-gray-100 to-gray-50 rounded-xl mb-3 md:mb-4 overflow-hidden relative">
                            {listing.tier === 'tier2' || listing.tier === 'tier3' ? (
                              <div className="w-full h-full bg-gradient-to-r from-primary/20 to-accent/20 flex items-center justify-center">
                                <div className="text-3xl md:text-4xl">{listing.image}</div>
                                <div className="absolute bottom-2 right-2 bg-white/90 px-2 py-1 rounded text-xs font-medium">
                                  📷 Gallery Available
                                </div>
                              </div>
                            ) : (
                              <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                <div className="text-xl md:text-2xl opacity-50">{listing.image}</div>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex items-start gap-3 md:gap-4 mb-3 md:mb-4">
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <h3 className="font-bold text-sm md:text-base text-dark-navy group-hover:text-primary transition-colors">
                                  {listing.name}
                                </h3>
                                <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-medium">
                                  Featured
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">{listing.subcategory}</p>
                              <div className="flex items-center gap-1 mb-2 md:mb-3">
                                <Calendar size={10} className="text-primary" />
                                <span className="text-xs text-gray-700">
                                  {listing.openingDate ? new Date(listing.openingDate).toLocaleDateString() : listing.estimatedTimeframe}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex gap-1 md:gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                // Handle follow action
                              }}
                              className="px-2 rounded-xl border-gray-300 hover:border-gray-600 hover:text-gray-600 transition-all duration-300 flex-1 text-xs"
                              data-testid={`button-follow-${listing.id}`}
                            >
                              <Heart size={12} className="mr-1" />
                              Follow
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                // handleLike logic
                              }}
                              className="px-2 rounded-xl border-gray-300 hover:border-red-300 hover:text-red-500 transition-all duration-300"
                              data-testid={`button-like-${listing.id}`}
                            >
                              <Heart size={12} className="text-red-500" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShare(listing);
                              }}
                              className="px-2 rounded-xl border-gray-300 hover:border-primary hover:text-primary transition-all duration-300"
                              data-testid={`button-share-${listing.id}`}
                            >
                              <Share2 size={12} />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    </div>
                  </div>
                </div>
            </section>

            {/* Main Listings Grid */}
            <section>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-dark-navy mb-1">
                    {selectedCategory === "All Categories" ? "All Listings" : 
                     selectedSubcategory !== "All Subcategories" ? selectedSubcategory : selectedCategory}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {listings.filter(listing => listing.tier !== 'tier3').length} {listings.filter(listing => listing.tier !== 'tier3').length === 1 ? 'listing' : 'listings'} found
                    {(selectedCategory !== "All Categories" || selectedSubcategory !== "All Subcategories") && (
                      <button 
                        onClick={() => {
                          setSelectedCategory("All Categories");
                          setSelectedSubcategory("All Subcategories");
                        }}
                        className="ml-2 text-primary hover:underline text-sm"
                      >
                        • Show all categories
                      </button>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Building size={16} className="text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Showing {listings.filter(listing => listing.tier !== 'tier3').length > 0 ? '1' : '0'}-{listings.filter(listing => listing.tier !== 'tier3').length} of {listings.filter(listing => listing.tier !== 'tier3').length}
                  </span>
                </div>
              </div>

              {isLoading ? (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i} className="animate-pulse bg-white rounded-2xl shadow-sm">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="h-3 bg-gray-200 rounded"></div>
                          <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                        </div>
                        <div className="flex gap-2 mt-4">
                          <div className="h-8 bg-gray-200 rounded flex-1"></div>
                          <div className="h-8 w-8 bg-gray-200 rounded"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : listings.filter(listing => listing.tier !== 'tier3').length === 0 ? (
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl flex items-center justify-center">
                    <div className="text-4xl">🔍</div>
                  </div>
                  <h3 className="text-2xl font-bold text-dark-navy mb-3">
                    No listings found in this category
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                    Be the first to know when {selectedSubcategory !== "All Subcategories" ? selectedSubcategory.toLowerCase() + " businesses" : selectedCategory.toLowerCase() + " businesses"} launch near you. 
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <Button 
                      onClick={() => {
                        toast({
                          title: "Notifications enabled!",
                          description: `We'll notify you about new ${selectedCategory} listings.`,
                        });
                      }}
                      className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                      data-testid="button-get-notified"
                    >
                      <Bell size={18} />
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setLocation('/list-business')}
                      className="border-2 border-gray-300 hover:border-primary hover:text-primary px-6 py-3 rounded-xl font-medium transition-all duration-300"
                      data-testid="button-suggest-business"
                    >
                      <Building className="mr-2" size={18} />
                      List Your Business
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {listings.filter(listing => listing.tier !== 'tier3').map((listing) => (
                    <Card key={listing.id} className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-white rounded-2xl border border-gray-100 overflow-hidden">
                      <CardContent className="p-0">
                        {/* Card Header */}
                        <div className="p-6 pb-4">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                              {listing.image}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <h3 className="font-bold text-lg text-dark-navy leading-tight group-hover:text-primary transition-colors duration-300">
                                  {listing.name}
                                </h3>
                                {listing.tier === "tier3" && (
                                  <Badge className="bg-gradient-to-r from-accent to-accent/80 text-white text-xs font-medium shrink-0 shadow-sm">
                                    Featured
                                  </Badge>
                                )}
                              </div>
                              
                              {listing.subcategory && (
                                <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium">
                                  {listing.subcategory}
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Location and Date */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin size={14} className="text-gray-400" />
                              <span className="font-medium">{listing.city}, {listing.neighborhood ? listing.neighborhood + ' • ' : ''}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Clock size={14} className="text-gray-400" />
                              <span>
                                {listing.openingDate 
                                  ? new Date(listing.openingDate).toLocaleDateString('en-US', { 
                                      month: 'short', 
                                      day: 'numeric',
                                      year: 'numeric'
                                    })
                                  : listing.estimatedTimeframe
                                }
                              </span>
                            </div>
                          </div>

                          {listing.description && (
                            <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed mb-4">
                              {listing.description}
                            </p>
                          )}
                        </div>

                        {/* Card Actions */}
                        <div className="px-6 pb-6 pt-2 border-t border-gray-50 bg-gray-50/30">
                          <div className="flex gap-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleNotifyMe(listing.id)}
                              className="px-2 rounded-xl"
                              data-testid={`button-notify-${listing.id}`}
                            >
                              <Bell size={14} className="text-gray-600" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleShare(listing)}
                              className="px-3 rounded-xl border-gray-300 hover:border-primary hover:text-primary transition-all duration-300"
                              data-testid={`button-share-${listing.id}`}
                            >
                              <Share2 size={14} />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-32 space-y-6">
              {/* Popular Categories */}
              <Card className="bg-white rounded-2xl shadow-sm border border-gray-100">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-primary/80 rounded-lg flex items-center justify-center">
                      <TrendingUp size={16} className="text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-dark-navy">
                        Popular Categories
                      </CardTitle>
                      <p className="text-xs text-gray-600">Most searched this week</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {categories.slice(0, 4).map((category: any, index: number) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryClick(category.id)}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200 group cursor-pointer w-full"
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-lg group-hover:scale-110 transition-transform duration-200">
                        {category.icon}
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <h4 className="font-semibold text-sm text-dark-navy truncate group-hover:text-primary transition-colors">
                          {category.name}
                        </h4>
                        <p className="text-xs text-gray-600 truncate">{category.count} listings</p>
                      </div>
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                        {index + 1}
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>

              {/* Help Card */}
              <Card className="bg-gradient-to-br from-primary/10 via-white to-accent/10 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-accent to-accent/80 rounded-lg flex items-center justify-center">
                      <Star size={16} className="text-white" />
                    </div>
                    <h3 className="font-bold text-dark-navy">Need Help?</h3>
                  </div>
                  <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                    Can't find what you're looking for? We're always adding new categories and businesses.
                  </p>
                  <div className="flex flex-col gap-2">
                    <Button 
                      size="sm"
                      onClick={() => setLocation('/list-business')}
                      className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-white font-medium rounded-xl"
                    >
                      List Your Business
                    </Button>
                    <Button 
                      size="sm"
                      variant="outline"
                      className="border-gray-300 hover:border-primary hover:text-primary rounded-xl"
                    >
                      Suggest Category
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Notification Modal */}
      {selectedListing && (
        <NotificationModal
          isOpen={notificationModalOpen}
          onClose={() => setNotificationModalOpen(false)}
          business={{
            id: selectedListing.id.toString(),
            name: selectedListing.name,
            city: selectedListing.city
          }}
        />
      )}

    </div>
  );
}