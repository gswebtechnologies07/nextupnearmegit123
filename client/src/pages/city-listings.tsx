import { useState, useEffect } from "react";
import { useRoute, useLocation, Link } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  MapPin, 
  Calendar, 
  Star, 
  Bell, 
  Share2, 
  Filter, 
  Search, 
  Plus,
  Clock,
  TrendingUp,
  Building,
  ArrowLeft,
  ChevronUp,
  ChevronDown,
  Menu,
  X,
  Users,
  Heart
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import CitySearch from "@/components/ui/city-search";
import ScrollToTop from "@/components/ui/scroll-to-top";
import { SEOTemplates } from "@/lib/seo";
import { CITY_SEO_CONFIGS } from "@shared/city-seo-config";
import ShareModal from "@/components/ui/share-modal";

const CATEGORIES = [
  "Food & Drink",
  "Retail & Shopping", 
  "Fitness & Wellness",
  "Entertainment",
  "Services",
  "Health & Beauty",
  "Technology",
  "Automotive",
  "Professional Services",
  "Education",
  "Arts & Culture",
  "Travel & Hospitality"
];

const SORT_OPTIONS = [
  { value: "recent", label: "Most Recent" },
  { value: "just-opened", label: "Just Opened" },
  { value: "opening-date", label: "Opening Date" }
];

// Dynamic listing type options will be calculated from data

// Live cities - cities that have NextUpNearMe available
const LIVE_CITIES = [
  'austin', 'brooklyn', 'bronx', 'chicago', 'manhattan', 'new-york', 'san-francisco', 'miami', 'denver', 'atlanta', 'nashville', 'portland', 'cincinnati'
];

interface Listing {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  city: string;
  state?: string;
  neighborhood?: string;
  openingDate?: string;
  estimatedTimeframe?: string;
  image?: string;
  description?: string;
  tier: "free" | "tier2" | "tier3";
  status: "upcoming" | "recently-opened" | "relocating";
  type: "business" | "event";
}



const MOCK_LISTINGS: Listing[] = [
  // Austin listings
  {
    id: "1",
    name: "The Coffee Lab",
    category: "Food & Drink",
    subcategory: "Coffee Store",
    city: "Austin",
    neighborhood: "Downtown",
    openingDate: "2025-03-15",
    image: "☕",
    description: "Artisanal coffee roasting with locally sourced beans",
    tier: "tier3",
    status: "upcoming",
    type: "business"
  },
  {
    id: "2", 
    name: "Verde Fitness Studio",
    category: "Fitness",
    subcategory: "Yoga Studio",
    city: "Austin",
    neighborhood: "East Austin",
    openingDate: "2024-12-15",
    image: "🏋️",
    description: "Eco-friendly fitness studio with sustainable equipment and outdoor classes. Our mission is to provide a healthy space for both your body and the environment.",
    tier: "tier2",
    status: "recently-opened",
    type: "business"
  },
  {
    id: "3",
    name: "Sakura Ramen Bar",
    category: "Food & Drink", 
    subcategory: "Restaurant",
    city: "Austin",
    neighborhood: "South Austin",
    estimatedTimeframe: "Spring 2025",
    image: "🍜",
    description: "Authentic Japanese ramen with house-made noodles",
    tier: "free",
    status: "upcoming",
    type: "business"
  },
  {
    id: "4",
    name: "Local Arts Festival",
    category: "Events",
    subcategory: "Festival",
    city: "Austin",
    openingDate: "2025-03-22",
    image: "🎨",
    description: "Celebrating local artists and creativity",
    tier: "tier2",
    status: "upcoming",
    type: "event"
  },
  // New York listings
  {
    id: "5",
    name: "Brooklyn Artisan Bakery",
    category: "Food & Drink",
    subcategory: "Bakery",
    city: "New York",
    neighborhood: "Brooklyn",
    openingDate: "2025-01-05",
    image: "🥖",
    description: "Fresh artisan breads and pastries daily",
    tier: "tier2",
    status: "recently-opened",
    type: "business"
  },
  {
    id: "6",
    name: "Manhattan Tech Hub",
    category: "Professional Services",
    subcategory: "Coworking Space",
    city: "New York",
    neighborhood: "Manhattan",
    openingDate: "2025-04-15",
    image: "💻",
    description: "Modern coworking space for tech startups",
    tier: "tier3",
    status: "upcoming",
    type: "business"
  },
  // Chicago listings
  {
    id: "7",
    name: "Deep Dish Deluxe",
    category: "Food & Drink",
    subcategory: "Restaurant",
    city: "Chicago",
    neighborhood: "Downtown",
    openingDate: "2024-12-20",
    image: "🍕",
    description: "Authentic Chicago deep dish pizza",
    tier: "tier2",
    status: "recently-opened",
    type: "business"
  },
  // San Francisco listings  
  {
    id: "8",
    name: "Golden Gate Fitness",
    category: "Fitness",
    subcategory: "Gym",
    city: "San Francisco",
    neighborhood: "Mission District",
    openingDate: "2025-01-15",
    image: "🏃‍♂️",
    description: "State-of-the-art fitness facility",
    tier: "tier3",
    status: "recently-opened",
    type: "business"
  },
  // Denver listings
  {
    id: "9",
    name: "Mountain Brew Coffee",
    category: "Food & Drink",
    subcategory: "Coffee Shop",
    city: "Denver",
    neighborhood: "Capitol Hill",
    openingDate: "2025-01-10",
    image: "☕",
    description: "Locally roasted coffee with mountain views",
    tier: "tier2",
    status: "recently-opened",
    type: "business"
  },
  {
    id: "10",
    name: "Rocky Mountain Gear",
    category: "Retail & Stores",
    subcategory: "Outdoor Store",
    city: "Denver",
    neighborhood: "LoDo",
    openingDate: "2025-04-01",
    image: "🏔️",
    description: "Premium outdoor and hiking equipment",
    tier: "tier3",
    status: "upcoming",
    type: "business"
  },
  {
    id: "11",
    name: "Denver Food Truck Festival",
    category: "Events",
    subcategory: "Festival",
    city: "Denver",
    openingDate: "2025-03-28",
    image: "🚚",
    description: "Best food trucks from around Colorado",
    tier: "tier2",
    status: "upcoming",
    type: "event"
  },
  // Miami listings
  {
    id: "12",
    name: "Ocean Drive Bistro",
    category: "Food & Drink",
    subcategory: "Restaurant",
    city: "Miami",
    neighborhood: "South Beach",
    openingDate: "2024-12-28",
    image: "🌴",
    description: "Fresh seafood with ocean views",
    tier: "tier3",
    status: "recently-opened",
    type: "business"
  },
  // Additional tier examples for Denver
  {
    id: "13",
    name: "Basic Burger Joint",
    category: "Food & Drink",
    subcategory: "Fast Food",
    city: "Denver",
    neighborhood: "Capitol Hill",
    estimatedTimeframe: "Late Spring 2025",
    image: "🍔",
    description: "Classic burgers and fries",
    tier: "free",
    status: "upcoming",
    type: "business"
  },
  {
    id: "14",
    name: "Denver Premium Spa",
    category: "Health & Beauty",
    subcategory: "Spa",
    city: "Denver",
    neighborhood: "Cherry Creek",
    openingDate: "2025-04-10",
    image: "💆‍♀️",
    description: "Luxury spa treatments and wellness services",
    tier: "tier2",
    status: "upcoming",
    type: "business"
  },
  {
    id: "15",
    name: "Mountain Peak Luxury Resort",
    category: "Hotels & Lodging",
    subcategory: "Resort",
    city: "Denver",
    neighborhood: "Downtown",
    openingDate: "2025-05-01",
    image: "🏔️",
    description: "5-star mountain resort with panoramic views",
    tier: "tier3",
    status: "upcoming",
    type: "business"
  },
  // Additional tier examples for Austin
  {
    id: "16",
    name: "Simple Auto Repair",
    category: "Automotive",
    subcategory: "Auto Repair",
    city: "Austin",
    neighborhood: "North Austin",
    estimatedTimeframe: "Summer 2025",
    image: "🔧",
    description: "Basic automotive repair services",
    tier: "free",
    status: "upcoming",
    type: "business"
  },
  {
    id: "17",
    name: "Austin Business Center",
    category: "Professional Services",
    subcategory: "Office Space",
    city: "Austin",
    neighborhood: "Downtown",
    openingDate: "2025-04-20",
    image: "🏢",
    description: "Professional office spaces and meeting rooms",
    tier: "tier2",
    status: "upcoming",
    type: "business"
  },
  {
    id: "18",
    name: "Elite Country Club",
    category: "Recreation & Entertainment",
    subcategory: "Golf Course",
    city: "Austin",
    neighborhood: "West Austin",
    openingDate: "2025-06-01",
    image: "⛳",
    description: "Exclusive golf club and country club experience",
    tier: "tier3",
    status: "upcoming",
    type: "business"
  },
  // Events and Promotions Examples
  {
    id: "19",
    name: "Community Yard Sale",
    category: "Events & Experiences", 
    subcategory: "Community Event",
    city: "Austin",
    neighborhood: "East Austin",
    openingDate: "2025-03-30",
    image: "🏠",
    description: "Neighborhood yard sale with local vendors",
    tier: "free",
    status: "upcoming",
    type: "event"
  },
  {
    id: "20",
    name: "Food & Wine Festival",
    category: "Events & Experiences",
    subcategory: "Festival", 
    city: "Denver",
    neighborhood: "RiNo",
    openingDate: "2025-04-15",
    image: "🍷",
    description: "Premium food and wine tasting experience",
    tier: "tier2",
    status: "upcoming",
    type: "event"
  },
  {
    id: "21",
    name: "International Music Summit",
    category: "Events & Experiences",
    subcategory: "Concert",
    city: "Miami",
    neighborhood: "South Beach",
    openingDate: "2025-05-10",
    image: "🎵",
    description: "World-class music festival with top artists",
    tier: "tier3",
    status: "upcoming",
    type: "event"
  },
  {
    id: "22",
    name: "Local Business Happy Hour",
    category: "Deals & Launch Offers",
    subcategory: "Happy Hour",
    city: "Austin",
    neighborhood: "Downtown",
    openingDate: "2025-03-25",
    image: "🍻",
    description: "Weekly happy hour promotion for local workers",
    tier: "free",
    status: "upcoming",
    type: "event"
  },
  {
    id: "23",
    name: "Grand Opening Sale",
    category: "Deals & Launch Offers", 
    subcategory: "Grand Opening",
    city: "Denver",
    neighborhood: "Capitol Hill",
    openingDate: "2025-04-05",
    image: "🎉",
    description: "50% off all items during grand opening week",
    tier: "tier2",
    status: "upcoming",
    type: "event"
  },
  {
    id: "24",
    name: "VIP Launch Experience",
    category: "Deals & Launch Offers",
    subcategory: "VIP Event",
    city: "New York",
    neighborhood: "Manhattan",
    openingDate: "2025-04-20",
    image: "✨",
    description: "Exclusive VIP launch with celebrity appearances",
    tier: "tier3",
    status: "upcoming",
    type: "event"
  }
];

export default function CityListings() {
  const [match, params] = useRoute("/city/:cityName");
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState(params?.cityName || "");

  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("recent");
  const [listingType, setListingType] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "recently-opened" | "featured" | "just-opened">("all");
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [selectedBusinessForNotification, setSelectedBusinessForNotification] = useState<Listing | null>(null);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [comingSoonCity, setComingSoonCity] = useState<string>("");
  const [showComingSoonDialog, setShowComingSoonDialog] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedBusinessForShare, setSelectedBusinessForShare] = useState<Listing | null>(null);
  const { toast } = useToast();

  const cityName = params?.cityName || searchQuery;

  // Handle search functionality
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    // Convert search query to city slug format
    const citySlug = searchQuery.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-');
    
    // Check if the city is live
    if (!LIVE_CITIES.includes(citySlug)) {
      setComingSoonCity(searchQuery);
      setShowComingSoon(true);
      setShowComingSoonDialog(true);
      return;
    }
    
    // Navigate to the city page if it's live
    setLocation(`/city/${citySlug}`);
  };

  // Handle city selection from autocomplete
  const handleCitySelect = (city: { name: string; state: string; country: string }) => {
    console.log("Selected city:", city);
    
    // Convert city name to slug format
    const citySlug = city.name.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-');
    console.log("City slug:", citySlug, "LIVE_CITIES:", LIVE_CITIES);
    
    // Check if the city is live
    if (!LIVE_CITIES.includes(citySlug)) {
      setComingSoonCity(`${city.name}, ${city.state}`);
      setShowComingSoon(true);
      setShowComingSoonDialog(true);
      return;
    }

    // Navigate to the city page - for Atlanta, go to the existing route
    if (citySlug === 'atlanta') {
      setLocation('/city/atlanta');
    } else {
      setLocation(`/city/${citySlug}`);
    }
  };

  // Notification form schema
  const notificationFormSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    city: z.string().min(2, "Please enter a city name"),
  });

  const notificationForm = useForm<z.infer<typeof notificationFormSchema>>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      name: "",
      email: "",
      city: cityName === 'all' ? '' : cityName.replace('-', ' '),
    },
  });

  // Update city field when coming soon city changes
  useEffect(() => {
    if (comingSoonCity && showComingSoonDialog) {
      notificationForm.setValue('city', comingSoonCity);
    }
  }, [comingSoonCity, showComingSoonDialog, notificationForm]);
  
  // Format city name for display  
  const displayCityName = (() => {
    if (cityName === 'all') {
      return statusFilter === 'recently-opened' || sortBy === 'just-opened' ? 'Just Opened in All Cities' : 'All Cities';
    }
    
    const cityDisplayMap: Record<string, string> = {
      'austin-tx': 'Austin, Texas',
      'atlanta-ga': 'Atlanta, GA',
      'new-york-ny': 'New York, New York',
      'san-francisco-ca': 'San Francisco, California',
      'chicago-il': 'Chicago, Illinois',
      'houston-tx': 'Houston, Texas',
      'philadelphia-pa': 'Philadelphia, Pennsylvania',
      'phoenix-az': 'Phoenix, Arizona',
      'los-angeles-ca': 'Los Angeles, California'
    };
    
    return cityDisplayMap[cityName] || (cityName ? cityName.replace('-', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 'Your City');
  })();

  // Generate SEO data based on page context
  const getSEOData = () => {
    if (statusFilter === 'recently-opened' || sortBy === 'just-opened') {
      return SEOTemplates.justOpenedPage(displayCityName);
    } else if (statusFilter === 'featured') {
      return SEOTemplates.featuredPage(displayCityName);
    } else if (selectedCategory !== "All Categories") {
      return SEOTemplates.categoryPage(displayCityName, selectedCategory);
    } else {
      // Check if city has custom SEO configuration
      const cityConfig = CITY_SEO_CONFIGS[cityName];
      if (cityConfig) {
        return {
          title: cityConfig.title,
          description: cityConfig.description,
          keywords: cityConfig.keywords,
          canonical: `https://www.nextupnearme.com/city/${cityName}`,
          schema: {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": `Coming Soon in ${cityConfig.city}`,
            "description": `Businesses and events opening soon in ${cityConfig.city}`,
            "url": `https://www.nextupnearme.com/city/${cityName}`
          }
        };
      }
      return SEOTemplates.cityPage(displayCityName);
    }
  };

  const seoData = getSEOData();
  
  // Check URL params for filters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const filterParam = urlParams.get('filter');
    console.log('URL filter param:', filterParam);
    if (filterParam === 'just-opened') {
      console.log('Setting just-opened filter');
      setStatusFilter('just-opened'); // Change this to match the logic
      setSortBy('just-opened');
    } else if (filterParam === 'featured') {
      setStatusFilter('featured');
    }
  }, []);

  // Simple API query for listings - following just-opened.tsx pattern
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['/api/businesses', cityName, selectedCategory, sortBy, listingType, statusFilter],
    queryFn: async () => {
      // Convert city slug to actual database city name for API call
      const cityNameMap: Record<string, string> = {
        'atlanta-ga': 'Atlanta',
        'austin-tx': 'Austin',
        'new-york-ny': 'New York',
        'san-francisco-ca': 'San Francisco',
        'chicago-il': 'Chicago',
        'houston-tx': 'Houston',
        'philadelphia-pa': 'Philadelphia',
        'phoenix-az': 'Phoenix',
        'los-angeles-ca': 'Los Angeles',
        'nashville': 'Nashville',
        'portland': 'Portland',
        'austin': 'Austin',
        'cincinnati': 'Cincinnati',
        'denver': 'Denver'
      };
      const actualCityName = cityNameMap[cityName] || cityName.replace(/-/g, ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
      
      // Build query parameters
      const params = new URLSearchParams();
      if (cityName !== 'all') {
        params.append('city', actualCityName);
      }
      
      // Add sorting parameter
      if (sortBy) {
        params.append('sortBy', sortBy);
      }
      
      // Fetch real data from API
      const response = await fetch(`/api/businesses?${params.toString()}`);
      const businesses = await response.json();
      
      // Convert API data to Listing format and apply basic filtering
      return businesses
        .filter((business: any) => {
          // For just-opened filter, only show businesses that have actually opened
          if (sortBy === 'just-opened' && business.openingDate) {
            const openingDate = new Date(business.openingDate);
            const today = new Date();
            today.setHours(23, 59, 59, 999); // End of today
            return openingDate <= today; // Only show if opened today or earlier
          }
          
          return true;
        })
        .map((business: any) => ({
          id: business.id,
          name: business.name,
          category: business.category,
          subcategory: business.category,
          city: business.city,
          state: business.state,
          neighborhood: business.city,
          openingDate: business.openingDate,
          image: business.listingType === 'event' ? "📅" : "🏢",
          description: business.description || (business.listingType === 'event' ? "Event coming soon" : "New business opening soon"),
          tier: business.tier,
          status: business.status === 'approved' ? 'upcoming' : business.status,
          type: business.listingType === 'event' ? 'event' : 'business'
        }));
    },
    enabled: !!cityName,
  });

  // Apply client-side filtering based on listing type
  const filteredListings = listings.filter((listing: Listing) => {
    if (listingType === "Businesses Only") {
      return listing.type === 'business';
    } else if (listingType === "Events Only") {
      return listing.type === 'event';
    }
    return true; // "All" shows everything
  });

  // Generate dynamic listing type options based on original fetched data (not filtered)
  const totalCount = listings.length;
  const businessCount = listings.filter((listing: Listing) => listing.type === 'business').length;
  const eventCount = listings.filter((listing: Listing) => listing.type === 'event').length;

  const LISTING_TYPE_OPTIONS = [
    { value: "All", label: `All Businesses and Events (${totalCount})` },
    ...(businessCount > 0 ? [{ value: "Businesses Only", label: `Businesses Only (${businessCount})` }] : []),
    ...(eventCount > 0 ? [{ value: "Events Only", label: `Events Only (${eventCount})` }] : [])
  ];

  // Removed handleCitySearch - using simple search instead

  const handleNotifyMe = (listingId: string) => {
    const business = filteredListings.find((l: Listing) => l.id === listingId);
    setSelectedBusinessForNotification(business || null);
    setShowNotificationDialog(true);
  };

  const onSubmitNotification = async (values: z.infer<typeof notificationFormSchema>) => {
    try {
      if (selectedBusinessForNotification) {
        // Specific business notification - use /api/notifications
        await apiRequest("POST", "/api/notifications", {
          businessId: selectedBusinessForNotification.id,
          name: values.name,
          email: values.email,
          city: values.city
        });
        
        toast({
          title: "Notification set!",
          description: `We'll send you an email when ${selectedBusinessForNotification.name} opens.`,
        });
      } else {
        // General area notifications - use weekly digest
        await apiRequest("POST", "/api/weekly-digest", values);
        
        toast({
          title: "Notifications enabled!",
          description: `You'll receive weekly updates about new listings in ${values.city}.`,
        });
      }
      
      setShowNotificationDialog(false);
      setSelectedBusinessForNotification(null);
      notificationForm.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to set up notifications. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleShare = (listing: Listing) => {
    setSelectedBusinessForShare(listing);
    setShareModalOpen(true);
  };

  const recentlyOpened = listings?.filter((listing: Listing) => {
    if (listing.status !== "recently-opened") return false;
    if (cityName === 'all') return true; // Show all recently opened when viewing all cities
    const citySlug = listing.city.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-');
    return citySlug === cityName.toLowerCase() || listing.city.toLowerCase() === cityName.toLowerCase();
  }) || [];

  const upcomingBusinesses = listings?.filter((listing: Listing) => listing.type === "business" && listing.status === "upcoming") || [];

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
            <div className="relative mb-4 flex items-center justify-center">
              <Button
                variant="ghost"
                onClick={() => setLocation('/')}
                className="absolute left-0 p-2 text-num-black hover:text-gray-700"
                data-testid="button-back-home"
              >
                <ArrowLeft size={20} />
              </Button>
              <h1 className="text-2xl sm:text-3xl font-bold text-dark-navy mx-12">
                {statusFilter === 'featured' ? `Featured Listings in ${displayCityName}` : 
                 sortBy === 'just-opened' ? `Just Opened in ${displayCityName}` : 
                 cityName === 'all' ? 'Businesses and Events in All Cities' : `All Businesses and Events in ${displayCityName}`}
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
                <div className="max-w-lg mx-auto relative mb-6">
                  {/* Simple city search */}
                  <CitySearch
                    onCitySelect={(city: { name: string; state: string; country: string }) => {
                      console.log("🚀 City selected from autocomplete:", city);
                      // Check if city is launched 
                      const launchedCities = ['austin', 'new york', 'brooklyn', 'manhattan', 'chicago', 'san francisco', 'miami', 'denver', 'atlanta'];
                      const isLaunched = launchedCities.includes(city.name.toLowerCase());
                      
                      if (isLaunched) {
                        // Navigate to city listings page
                        const citySlug = city.name.toLowerCase().replace(/\s+/g, '-');
                        setLocation(`/city/${citySlug}`);
                      } else {
                        // Store the searched city name for the coming soon page
                        localStorage.setItem('searchedCityName', city.name);
                        setLocation(`/coming-soon`);
                      }
                    }}
                    placeholder="Enter City to search"
                    buttonText="Search"
                    className="w-full"
                    noDefault={true}
                    data-testid="city-search-listings"
                  />
                </div>
                
                {/* Filters */}
                <div className="mb-6">
                  <div className="flex flex-col gap-3 justify-center items-center">
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
                      <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger className="w-full sm:w-48 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="All Categories">All Categories</SelectItem>
                          {CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-full sm:w-44 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-sort">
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
                        <SelectTrigger className="w-full sm:w-48 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-listing-type">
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

      {/* Coming Soon Section - Show this instead of listings if city is not live */}
      {showComingSoon && (
        <div className="pt-44 md:pt-52 min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Coming Soon Hero */}
            <div className="text-center mb-12">
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
                Coming Soon to{" "}
                <span className="text-primary">{comingSoonCity}</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                Get notified when new businesses and events launch in {comingSoonCity}. Be the first to discover what's opening near you.
              </p>

              {/* Social Proof */}
              <div className="inline-flex items-center bg-white rounded-full px-6 py-3 shadow-sm border mb-8">
                <Users size={20} className="text-primary mr-2" />
                <span className="font-medium text-gray-900">{Math.floor(Math.random() * 300) + 50} locals</span>
                <span className="text-gray-600 ml-1">have already signed up to be notified</span>
              </div>

              {/* Get Notified Form */}
              {!showComingSoonDialog ? (
                <Button
                  onClick={() => setShowComingSoonDialog(true)}
                  className="bg-[#00BFA6] hover:bg-[#008577] text-white py-4 px-8 text-lg font-semibold mb-8"
                >
                  Get Notified When We Launch
                </Button>
              ) : (
                <div className="max-w-md mx-auto mb-8 bg-white rounded-lg shadow-lg p-6 border">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Join the Waitlist</h3>
                  <Form {...notificationForm}>
                    <form onSubmit={notificationForm.handleSubmit((data) => {
                      toast({
                        title: "Thanks for signing up!",
                        description: `We'll email you when NextUpNearMe launches in ${comingSoonCity}.`,
                      });
                      setShowComingSoonDialog(false);
                      setShowComingSoon(false);
                      notificationForm.reset();
                    })} className="space-y-4">
                      <FormField
                        control={notificationForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Enter your name" {...field} className="text-center" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={notificationForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Enter your email" type="email" {...field} className="text-center" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={notificationForm.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input {...field} value={comingSoonCity} readOnly className="text-center bg-gray-50" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <div className="flex gap-3 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowComingSoonDialog(false)}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          variant="outline"
                          className="flex-1"
                        >
                          <Bell className="mr-2 text-gray-600" size={16} />
                          Get Notified
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              )}

              {/* Back Button */}
              <div>
                <Button
                  variant="ghost"
                  onClick={() => setShowComingSoon(false)}
                  className="text-gray-600 hover:text-gray-800"
                >
                  ← Back to Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content with proper top spacing for fixed search section */}
      {!showComingSoon && (
        <div className="pt-28 md:pt-52 min-h-screen">
          {/* Dynamic city-specific intro text section */}
          {CITY_SEO_CONFIGS[cityName] && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="text-center mb-12">
                <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg p-8 mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    {CITY_SEO_CONFIGS[cityName].introText.heading}
                  </h2>
                  <p className="text-lg text-gray-700 max-w-4xl mx-auto leading-relaxed">
                    {CITY_SEO_CONFIGS[cityName].introText.mainParagraph}
                  </p>
                  <p className="text-md text-gray-600 mt-4 max-w-3xl mx-auto">
                    {CITY_SEO_CONFIGS[cityName].introText.subParagraph}
                  </p>
                </div>
              </div>
            </div>
          )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="grid lg:grid-cols-1 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-1 space-y-10">
            {/* Recently Opened Section - Only show if not filtering */}
            {recentlyOpened.length > 0 && statusFilter === "all" && selectedCategory === "All Categories" && sortBy !== "just-opened" && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Star className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-dark-navy">
                      Just Opened{cityName === 'all' ? '' : ` in ${displayCityName}`} ({recentlyOpened.length})
                    </h2>
                    <p className="text-gray-600 text-sm">Scroll through fresh arrivals{cityName === 'all' ? ' across all cities' : ' in your area'}</p>
                  </div>
                </div>
                {/* Horizontal Scrolling Recently Opened */}
                <div className="overflow-x-auto scrollbar-hide pb-4" style={{ overflowX: 'auto', width: '100%' }}>
                  <div className="flex gap-6" style={{ width: 'max-content', minWidth: '100%' }}>
                  {recentlyOpened.map((listing) => (
                    <div 
                      key={listing.id} 
                      className="flex-shrink-0 w-80 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
                      onClick={() => setLocation(`/business/${listing.id}`)}
                    >
                      {/* Gallery Icon Section */}
                      <div className="relative bg-gray-50 h-40 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-5xl mb-2">{listing.type === 'event' ? '🎫' : '🏢'}</div>
                          <div className="text-xs text-gray-600 font-medium">📷 Gallery Available</div>
                        </div>
                        <Badge className="absolute top-3 right-3 bg-accent text-white text-xs font-medium">
                          Recently Opened
                        </Badge>
                      </div>
                      
                      {/* Content */}
                      <div className="p-4">
                        <h3 className="font-bold text-lg text-dark-navy mb-2 line-clamp-2">
                          {listing.name}
                        </h3>
                        <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium mb-2">
                          {listing.subcategory}
                        </Badge>
                        <p className="text-sm text-gray-500 mb-3">{listing.city}{listing.state ? `, ${listing.state}` : ''}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                          <Calendar size={14} />
                          <span>
                            {listing.openingDate ? new Date(listing.openingDate).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' }) : listing.estimatedTimeframe}
                          </span>
                        </div>
                        
                        {/* Action Icons */}
                        <div className="flex items-center justify-center gap-8 pt-4 pb-2 border-t border-gray-100">
                          <Heart 
                            size={16} 
                            className="text-gray-400 hover:text-red-500 cursor-pointer transition-colors" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNotifyMe(listing.id);
                            }}
                          />
                          <Share2 
                            size={16} 
                            className="text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShare(listing);
                            }}
                          />
                          <Bell 
                            size={16} 
                            className="text-gray-400 hover:text-green-500 cursor-pointer transition-colors" 
                            onClick={(e) => {
                              e.stopPropagation();
                              console.log('Notify clicked for', listing.name);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  </div>
                </div>
              </section>
            )}

            {/* Featured Listings Section - Show if has featured listings */}
            {statusFilter === "all" && selectedCategory === "All Categories" && listings.filter(l => l.tier === 'tier3').length > 0 && (
              <section className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Star className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-dark-navy">
                      Featured Listings{cityName === 'all' ? '' : ` in ${displayCityName}`} ({listings.filter((listing: Listing) => listing.tier === 'tier3').length})
                    </h2>
                    <p className="text-gray-600 text-sm">Scroll through featured businesses with enhanced visibility</p>
                  </div>
                </div>
                
                {/* Horizontal Scrolling Featured Listings */}
                <div className="overflow-x-auto scrollbar-hide pb-4" style={{ overflowX: 'auto', width: '100%' }}>
                  <div className="flex gap-6" style={{ width: 'max-content', minWidth: '100%' }}>
                    {listings.filter((listing: Listing) => listing.tier === 'tier3').map((listing: Listing) => (
                      <div 
                        key={listing.id} 
                        className="flex-shrink-0 w-80 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
                        onClick={() => setLocation(`/business/${listing.id}`)}
                      >
                        {/* Gallery Icon Section */}
                        <div className="relative bg-gray-50 h-40 flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-5xl mb-2">{listing.type === 'event' ? '🎫' : '🏢'}</div>
                            <div className="text-xs text-gray-600 font-medium">📷 Gallery Available</div>
                          </div>
                          <Badge className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-medium">
                            Featured
                          </Badge>
                        </div>
                        
                        {/* Content */}
                        <div className="p-4">
                          <h3 className="font-bold text-lg text-dark-navy mb-2 line-clamp-2">
                            {listing.name}
                          </h3>
                          <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium mb-2">
                            {listing.subcategory}
                          </Badge>
                          <p className="text-sm text-gray-500 mb-3">{listing.city}{listing.state ? `, ${listing.state}` : ''}</p>
                          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                            <Calendar size={14} />
                            <span>
                              {listing.openingDate ? new Date(listing.openingDate).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' }) : listing.estimatedTimeframe}
                            </span>
                          </div>
                          
                          {/* Action Icons */}
                          <div className="flex items-center justify-center gap-8 pt-4 pb-2 border-t border-gray-100">
                            <Heart 
                              size={16} 
                              className="text-gray-400 hover:text-red-500 cursor-pointer transition-colors" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleNotifyMe(listing.id);
                              }}
                            />
                            <Share2 
                              size={16} 
                              className="text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShare(listing);
                              }}
                            />
                            <Bell 
                              size={16} 
                              className="text-gray-400 hover:text-green-500 cursor-pointer transition-colors" 
                              onClick={(e) => {
                                e.stopPropagation();
                                console.log('Notify clicked for', listing.name);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Featured Listings in Just Opened Section */}
            {(statusFilter === "recently-opened" || sortBy === "just-opened") && listings.filter(l => l.tier === 'tier3').length > 0 && (
              <section className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Star className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-dark-navy">
                      Featured Just Opened{cityName === 'all' ? '' : ` in ${displayCityName}`} ({listings.filter((listing: Listing) => listing.tier === 'tier3').length})
                    </h2>
                    <p className="text-gray-600 text-sm">Scroll through featured businesses that just opened</p>
                  </div>
                </div>
                
                {/* Horizontal Scrolling Featured Just Opened Listings */}
                <div className="overflow-x-auto scrollbar-hide pb-4" style={{ overflowX: 'auto', width: '100%' }}>
                  <div className="flex gap-6" style={{ width: 'max-content', minWidth: '100%' }}>
                    {listings.filter((listing: Listing) => listing.tier === 'tier3').map((listing: Listing) => (
                      <div 
                        key={listing.id} 
                        className="flex-shrink-0 w-80 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
                        onClick={() => setLocation(`/business/${listing.id}`)}
                      >
                        {/* Gallery Icon Section */}
                        <div className="relative bg-gray-50 h-40 flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-5xl mb-2">{listing.type === 'event' ? '🎫' : '🏢'}</div>
                            <div className="text-xs text-gray-600 font-medium">📷 Gallery Available</div>
                          </div>
                          <Badge className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-medium">
                            Featured
                          </Badge>
                        </div>
                        
                        {/* Content */}
                        <div className="p-4">
                          <h3 className="font-bold text-lg text-dark-navy mb-2 line-clamp-2">
                            {listing.name}
                          </h3>
                          <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium mb-2">
                            {listing.subcategory || listing.category}
                          </Badge>
                          <p className="text-sm text-gray-500 mb-3">{listing.city}{listing.state ? `, ${listing.state}` : ''}</p>
                          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                            <MapPin size={14} />
                            <span className="truncate">{listing.neighborhood || listing.city}{listing.state ? `, ${listing.state}` : ''}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <Share2 
                              size={16} 
                              className="text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShare(listing);
                              }}
                            />
                            <Bell 
                              size={16} 
                              className="text-gray-400 hover:text-green-500 cursor-pointer transition-colors" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleNotifyMe(listing.id);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Main Listings Grid */}
            <section>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                  {statusFilter === 'featured' && (
                    <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                      <Star className="text-white" size={20} />
                    </div>
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-dark-navy mb-1">
                      {statusFilter === "recently-opened" || sortBy === "just-opened" ? 
                        (cityName === 'all' ? "Just Opened" : "Just Opened in ") : 
                       statusFilter === "featured" ? 
                        (cityName === 'all' ? `Featured Listings (${listings.filter((listing: Listing) => listing.tier === 'tier3').length})` : `Featured Listings in ${displayCityName} (${listings.filter((listing: Listing) => listing.tier === 'tier3').length})`) :
                       selectedCategory === "All Categories" ? 
                        (cityName === 'all' ? "All Businesses & Events" : "All Businesses & Events in ") : 
                        (cityName === 'all' ? selectedCategory : selectedCategory + " in ")}{cityName === 'all' ? '' : displayCityName}
                    </h2>
                    <p className="text-gray-600 text-sm">
                      {statusFilter === 'featured' 
                        ? 'Featured businesses with enhanced visibility' 
                        : `${filteredListings.length} ${filteredListings.length === 1 ? 'listing' : 'listings'} found`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Building size={16} className="text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Showing {filteredListings.length > 0 ? '1' : '0'}-{filteredListings.length} of {filteredListings.length}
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
              ) : filteredListings.length === 0 ? (
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-6 sm:p-12 text-center border border-gray-100 shadow-sm mx-4 sm:mx-0">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl flex items-center justify-center">
                    <div className="text-4xl">🔍</div>
                  </div>
                  <h3 className="text-2xl font-bold text-dark-navy mb-3">
                    Be the first to discover!
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                    Get notified when new businesses and events launch in {cityName.replace('-', ' ')}. 
                    You'll be among the first to know about the next big thing in your area.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <Button 
                      onClick={() => setShowNotificationDialog(true)}
                      variant="outline"
                      size="sm"
                      className="px-3 py-2 rounded-xl"
                      data-testid="button-get-notified"
                    >
                      <Bell size={16} className="text-gray-600" />
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setLocation('/list-business')}
                      className="border-2 border-gray-300 hover:border-primary hover:text-primary px-6 py-3 rounded-xl font-medium transition-all duration-300"
                      data-testid="button-suggest-business"
                    >
                      <Plus className="mr-2" size={18} />
                      Suggest a Business
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto px-4">
                  {(statusFilter === 'featured' ? filteredListings.filter((listing: Listing) => listing.tier === 'tier3') : filteredListings.filter((listing: Listing) => listing.tier !== 'tier3')).map((listing: Listing) => (
                    <div 
                      key={listing.id} 
                      className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
                      onClick={() => setLocation(`/business/${listing.id}`)}
                    >
                      {/* Gallery Icon Section */}
                      <div className="relative bg-gray-50 h-40 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-5xl mb-2">{listing.type === 'event' ? '🎫' : '🏢'}</div>
                          <div className="text-xs text-gray-600 font-medium">📷 Gallery Available</div>
                        </div>
                        {(listing.tier === "tier3") && (
                          <Badge className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-medium">
                            Featured
                          </Badge>
                        )}
                      </div>
                      
                      {/* Content */}
                      <div className="p-4">
                        <h3 className="font-bold text-lg text-dark-navy mb-2 line-clamp-2">
                          {listing.name}
                        </h3>
                        <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium mb-2">
                          {listing.subcategory || listing.category}
                        </Badge>
                        <p className="text-sm text-gray-500 mb-3">{listing.city}{listing.state ? `, ${listing.state}` : ''}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                          <Calendar size={14} />
                          <span>
                            {listing.openingDate 
                              ? new Date(listing.openingDate).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })
                              : listing.estimatedTimeframe || 'Coming Soon'
                            }
                          </span>
                        </div>
                        
                        {/* Action Icons */}
                        <div className="flex items-center justify-center gap-8 pt-4 pb-2 border-t border-gray-100">
                          <Heart 
                            size={16} 
                            className="text-gray-400 hover:text-red-500 cursor-pointer transition-colors" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNotifyMe(listing.id);
                            }}
                          />
                          <Share2 
                            size={16} 
                            className="text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShare(listing);
                            }}
                          />
                          <Bell 
                            size={16} 
                            className="text-gray-400 hover:text-green-500 cursor-pointer transition-colors" 
                            onClick={(e) => {
                              e.stopPropagation();
                              console.log('Notify clicked for', listing.name);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-32 space-y-6">
              {/* Trending Now */}
              <Card className="bg-white rounded-2xl shadow-sm border border-gray-100">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-primary/80 rounded-lg flex items-center justify-center">
                      <TrendingUp size={16} className="text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-dark-navy">
                        Trending in {cityName === 'austin' ? 'Austin, TX' : cityName === 'atlanta' ? 'Atlanta, GA' : cityName === 'new-york' ? 'New York, NY' : cityName === 'san-francisco' ? 'San Francisco, CA' : cityName.replace('-', ' ')}
                      </CardTitle>
                      <p className="text-xs text-gray-600">Most viewed this week</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {listings.slice(0, 5).map((listing, index) => (
                      <div 
                        key={listing.id} 
                        className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-200 group cursor-pointer"
                        onClick={() => setLocation(`/business/${listing.id}`)}
                      >
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-sm group-hover:scale-110 transition-transform duration-200 flex-shrink-0">
                          {listing.image}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-dark-navy truncate group-hover:text-primary transition-colors">
                            {listing.name}
                          </h4>
                          <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium">
                            {listing.subcategory}
                          </Badge>
                        </div>
                        <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                          {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                  {filteredListings.length === 0 && (
                    <div className="text-center py-4">
                      <p className="text-sm text-gray-500">No trending listings yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Spotlight Story */}
              <Card className="bg-gradient-to-br from-primary/10 via-white to-accent/10 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                      <Star size={16} className="text-white" />
                    </div>
                    <h3 className="font-bold text-dark-navy">Success Story</h3>
                  </div>
                  <blockquote className="text-sm text-gray-700 mb-4 leading-relaxed italic">
                    "NextUpNearMe helped us connect with 500+ local customers before we even opened our doors! The buzz we generated was incredible."
                  </blockquote>
                  <div className="flex items-center gap-3 p-3 bg-white/60 rounded-xl">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-lg">
                      ☕
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark-navy">The Coffee Lab</p>
                      <p className="text-xs text-gray-600">Downtown {displayCityName}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Notification Dialog */}
      <Dialog open={showNotificationDialog} onOpenChange={(open) => {
        setShowNotificationDialog(open);
        if (!open) setSelectedBusinessForNotification(null);
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-dark-navy">
              {selectedBusinessForNotification ? 'Get Notified' : 'Get Notified'}
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              {selectedBusinessForNotification ? (
                <>
                  We'll send you an email when <span className="font-medium">{selectedBusinessForNotification.name}</span> opens.
                </>
              ) : (
                'Enter your details to receive notifications about new businesses and events in your area.'
              )}
            </DialogDescription>
          </DialogHeader>
          <Form {...notificationForm}>
            <form onSubmit={notificationForm.handleSubmit(onSubmitNotification)} className="space-y-4">
              <FormField
                control={notificationForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your name" {...field} data-testid="input-notification-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={notificationForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="your@email.com" type="email" {...field} data-testid="input-notification-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={notificationForm.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your city" {...field} data-testid="input-notification-city" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowNotificationDialog(false);
                    setSelectedBusinessForNotification(null);
                  }}
                  className="flex-1"
                  data-testid="button-cancel-notification"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#00BFA6] hover:bg-[#008577] text-white"
                  data-testid="button-submit-notification"
                >
                  <Bell className="mr-2" size={16} />
                  {selectedBusinessForNotification ? 'Notify Me' : 'Get Notified'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      {selectedBusinessForShare && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => {
            setShareModalOpen(false);
            setSelectedBusinessForShare(null);
          }}
          business={{
            id: selectedBusinessForShare.id,
            name: selectedBusinessForShare.name,
            description: selectedBusinessForShare.description,
            city: selectedBusinessForShare.city,
            location: selectedBusinessForShare.neighborhood || selectedBusinessForShare.city
          }}
        />
      )}
        </div>
      )}
      
      {/* Notification Dialog */}
      <Dialog open={showNotificationDialog} onOpenChange={(open) => {
        setShowNotificationDialog(open);
        if (!open) setSelectedBusinessForNotification(null);
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-dark-navy">
              {selectedBusinessForNotification ? 'Get Notified' : 'Get Notified'}
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              {selectedBusinessForNotification ? (
                <>
                  We'll send you an email when <span className="font-medium">{selectedBusinessForNotification.name}</span> opens.
                </>
              ) : (
                'Enter your details to receive notifications about new businesses and events in your area.'
              )}
            </DialogDescription>
          </DialogHeader>
          <Form {...notificationForm}>
            <form onSubmit={notificationForm.handleSubmit(onSubmitNotification)} className="space-y-4">
              <FormField
                control={notificationForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your name" {...field} data-testid="input-notification-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={notificationForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="your@email.com" type="email" {...field} data-testid="input-notification-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={notificationForm.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your city" {...field} data-testid="input-notification-city" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowNotificationDialog(false);
                    setSelectedBusinessForNotification(null);
                  }}
                  className="flex-1"
                  data-testid="button-cancel-notification"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#00BFA6] hover:bg-[#008577] text-white"
                  data-testid="button-submit-notification"
                >
                  <Bell className="mr-2" size={16} />
                  {selectedBusinessForNotification ? 'Notify Me' : 'Get Notified'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      {selectedBusinessForShare && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => {
            setShareModalOpen(false);
            setSelectedBusinessForShare(null);
          }}
          business={{
            id: selectedBusinessForShare.id,
            name: selectedBusinessForShare.name,
            description: selectedBusinessForShare.description,
            city: selectedBusinessForShare.city,
            location: selectedBusinessForShare.neighborhood || selectedBusinessForShare.city
          }}
        />
      )}
      
      <Footer />
      <ScrollToTop />
    </div>
  );
}