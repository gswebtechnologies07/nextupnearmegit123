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

const LISTING_TYPE_OPTIONS = [
  { value: "All", label: "All businesses and events" },
  { value: "Businesses", label: "Business only" },
  { value: "Events/Promotions", label: "Events only" }
];

// Live cities - cities that have NextUpNearMe available
const LIVE_CITIES = [
  'austin', 'brooklyn', 'chicago', 'manhattan', 'new-york', 'san-francisco', 'miami', 'denver', 'atlanta'
];

interface Listing {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  city: string;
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
  const [statusFilter, setStatusFilter] = useState<"all" | "recently-opened" | "featured">("all");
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
    
    // Check if the city is live
    if (!LIVE_CITIES.includes(citySlug)) {
      setComingSoonCity(`${city.name}, ${city.state}`);
      setShowComingSoon(true);
      setShowComingSoonDialog(true);
      return;
    }

    // Navigate to the city page
    setLocation(`/city/${citySlug}`);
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

  // Real API query for listings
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
        'los-angeles-ca': 'Los Angeles'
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
      
      // Debug logging
      console.log('Frontend city query:', {
        cityName,
        actualCityName,
        url: `/api/businesses?${params.toString()}`
      });
      
      // Fetch real data from API
      const response = await fetch(`/api/businesses?${params.toString()}`);
      const businesses = await response.json();
      
      console.log('API response:', businesses.length, 'businesses found');
      
      // Convert API data to Listing format
      let converted: Listing[] = businesses.map((business: any) => ({
        id: business.id,
        name: business.name,
        category: business.category,
        subcategory: business.category,
        city: business.city,
        neighborhood: business.city,
        openingDate: business.openingDate,
        image: business.listingType === 'event' ? "🎉" : "🏢", // Use event icon for events
        description: business.description || "New business opening soon",
        tier: business.tier,
        status: business.status === 'approved' ? 'upcoming' : business.status,
        type: business.listingType === 'event' ? 'event' : 'business'
      }));
      
      // Apply client-side filtering for categories and sorting
      let filtered = converted;
      
      // Filter out future dates for just-opened - only show businesses that have already opened
      if (statusFilter === 'just-opened' || sortBy === 'just-opened') {
        const now = new Date();
        converted = converted.filter(listing => {
          // Only include businesses (not events)
          if (listing.type === 'event') return false;
          
          // Only include businesses that have already opened
          if (!listing.openingDate) return false;
          const openingDate = new Date(listing.openingDate);
          return openingDate <= now;
        });
        console.log('Filtered to businesses with past opening dates:', converted.length, 'businesses');
      }
      
      console.log('Filtered to businesses with past opening dates:', converted.length, 'businesses');
      
      if (selectedCategory !== "All Categories") {
        // Map UI categories to API categories
        const categoryMapping: { [key: string]: string } = {
          "Food & Drink": "Restaurant",
          "Fitness & Wellness": "Fitness", 
          "Professional Services": "Professional Services"
        };
        const apiCategory = categoryMapping[selectedCategory] || selectedCategory;
        filtered = filtered.filter(listing => 
          listing.category === apiCategory || 
          listing.category === selectedCategory
        );
      }
      
      // Apply listing type filter
      if (listingType === "Businesses") {
        filtered = filtered.filter(listing => listing.type === "business");
      } else if (listingType === "Events/Promotions") {
        filtered = filtered.filter(listing => listing.type === "event");
      }
      
      // Apply status filter
      if (statusFilter === "recently-opened") {
        // Only filter by status when explicitly set, not when sortBy is just-opened
        filtered = filtered.filter(listing => listing.status === "recently-opened");
      } else if (statusFilter === "featured") {
        filtered = filtered.filter(listing => listing.tier === "tier3");
      } else if (statusFilter === "just-opened") {
        // For just-opened filter, don't filter by status - trust API sorting
        console.log('Just-opened filter applied, showing all businesses:', filtered.length);
      }
      // Note: When sortBy is "just-opened", we trust the API sorting and don't filter by status
      
      // Sort listings with featured businesses always at the top
      filtered.sort((a, b) => {
        // Featured businesses (tier3) always come first regardless of sort option
        const aTier = a.tier === "tier3" ? 0 : 1;
        const bTier = b.tier === "tier3" ? 0 : 1;
        
        if (aTier !== bTier) {
          return aTier - bTier;
        }
        
        // If both have same tier, apply the selected sort
        if (sortBy === "recent") {
          // Show most recently opened businesses first
          const dateA = a.openingDate ? new Date(a.openingDate) : new Date("2020-01-01");
          const dateB = b.openingDate ? new Date(b.openingDate) : new Date("2020-01-01");
          return dateB.getTime() - dateA.getTime();
        } else if (sortBy === "soonest") {
          // Show soonest opening businesses first
          const dateA = a.openingDate ? new Date(a.openingDate) : new Date("2025-12-31");
          const dateB = b.openingDate ? new Date(b.openingDate) : new Date("2025-12-31");
          return dateA.getTime() - dateB.getTime();
        } else if (sortBy === "featured") {
          // Secondary sort by tier level
          const tierOrder = { tier3: 0, tier2: 1, free: 2 } as any;
          return tierOrder[a.tier] - tierOrder[b.tier];
        } else if (sortBy === "just-opened") {
          // Sort by recently opened date, most recent first
          const dateA = a.openingDate ? new Date(a.openingDate) : new Date("2020-01-01");
          const dateB = b.openingDate ? new Date(b.openingDate) : new Date("2020-01-01");
          return dateB.getTime() - dateA.getTime();
        }
        return 0;
      });
      
      return filtered;
    },
    enabled: !!cityName,
  });

  // Removed handleCitySearch - using simple search instead

  const handleNotifyMe = (listingId: string) => {
    const business = listings.find(l => l.id === listingId);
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

  const recentlyOpened = listings?.filter(listing => {
    if (listing.status !== "recently-opened") return false;
    if (cityName === 'all') return true; // Show all recently opened when viewing all cities
    const citySlug = listing.city.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-');
    return citySlug === cityName.toLowerCase() || listing.city.toLowerCase() === cityName.toLowerCase();
  }) || [];

  const upcomingEvents = listings?.filter(listing => listing.type === "event") || [];
  const upcomingBusinesses = listings?.filter(listing => listing.type === "business" && listing.status === "upcoming") || [];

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
                {displayCityName}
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
                  {/* Simple city search */}
                  <CitySearch
                    onCitySelect={(city: { name: string; state: string; country: string }) => {
                      console.log("🚀 City selected from autocomplete:", city);
                      // Check if city is launched 
                      const launchedCities = ['austin', 'new york', 'brooklyn', 'manhattan', 'chicago', 'san francisco', 'miami', 'denver'];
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
        <>
        <div className="pt-44 md:pt-52 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-10">
            {/* Recently Opened Section - Only show if not filtering */}
            {recentlyOpened.length > 0 && statusFilter === "all" && selectedCategory === "All Categories" && sortBy !== "just-opened" && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-accent to-accent/80 rounded-xl flex items-center justify-center">
                    <Star className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-dark-navy">
                      Just Opened{cityName === 'all' ? '' : ` in ${displayCityName}`}
                    </h2>
                    <p className="text-gray-600 text-sm">Fresh arrivals{cityName === 'all' ? ' across all cities' : ' in your area'}</p>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {recentlyOpened.slice(0, 4).map((listing) => (
                    <Card key={listing.id} className="group hover:shadow-lg transition-all duration-300 border-l-4 border-l-accent bg-gradient-to-r from-accent/5 to-transparent">
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <div className="text-3xl group-hover:scale-110 transition-transform duration-300">
                            {listing.image}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-lg text-dark-navy group-hover:text-accent transition-colors">
                              {listing.name}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">{listing.subcategory}</p>
                            <Badge className="bg-accent/10 text-accent border-accent/20 font-medium">
                              Recently Opened
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}


            {/* Featured Listings Section - Only show if not filtering and has featured listings */}
            {statusFilter === "all" && selectedCategory === "All Categories" && sortBy !== "just-opened" && listings.filter(l => l.tier === 'tier3').length > 0 && (
              <section className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-accent to-accent/80 rounded-xl flex items-center justify-center">
                    <Star className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-dark-navy">
                      Featured Listings{cityName === 'all' ? '' : ` in ${displayCityName}`}
                    </h2>
                    <p className="text-gray-600 text-sm">Premium businesses with enhanced visibility</p>
                  </div>
                </div>
                
                {/* Horizontal Scrolling Container */}
                <div className="relative rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 p-4 md:p-6">
                  <div className="flex overflow-x-auto gap-4 md:gap-6 pb-4">
                    <div className="flex gap-4 md:gap-6 min-w-max">
                      {listings.filter(listing => listing.tier === 'tier3').slice(0, 8).map((listing) => (
                        <Card key={listing.id} className="group hover:shadow-lg transition-all duration-300 bg-white rounded-xl border border-gray-100 min-w-[240px] md:min-w-[280px] flex-shrink-0 cursor-pointer"
                              onClick={() => setLocation(`/business/${listing.id}`)}>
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
                                  <Badge className="bg-gradient-to-r from-accent to-accent/80 text-white text-xs font-medium">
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
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNotifyMe(listing.id);
                                }}
                                className="px-2 md:px-3 rounded-xl border-gray-300 hover:border-gray-600 hover:text-gray-600 transition-all duration-300 flex-1 text-xs md:text-sm"
                                data-testid={`button-follow-${listing.id}`}
                              >
                                <Heart size={14} className="mr-1" />
                                Follow
                              </Button>
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLocation(`/business/${listing.id}`);
                                }}
                                className="px-2 md:px-3 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-xs md:text-sm"
                                data-testid={`button-view-${listing.id}`}
                              >
                                View
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Main Listings Grid */}
            <section>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-dark-navy mb-1">
                    {statusFilter === "recently-opened" || sortBy === "just-opened" ? 
                      (cityName === 'all' ? "Just Opened" : "Just Opened in ") : 
                     statusFilter === "featured" ? 
                      (cityName === 'all' ? "Featured Listings" : "Featured Listings in ") :
                     selectedCategory === "All Categories" ? 
                      (cityName === 'all' ? "All Businesses & Events" : "All Businesses & Events in ") : 
                      (cityName === 'all' ? selectedCategory : selectedCategory + " in ")}{cityName === 'all' ? '' : displayCityName}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {listings.length} {listings.length === 1 ? 'listing' : 'listings'} found
                    {(statusFilter !== "all" || sortBy === "just-opened") && (
                      <button 
                        onClick={() => {
                          setStatusFilter("all");
                          setSortBy("soonest");
                          window.history.replaceState({}, '', `/city/${cityName}`);
                        }}
                        className="ml-2 text-primary hover:underline text-sm"
                      >
                        • Show all listings
                      </button>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Building size={16} className="text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Showing {listings.length > 0 ? '1' : '0'}-{listings.length} of {listings.length}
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
              ) : listings.length === 0 ? (
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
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
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {listings.filter(listing => 
                    // Filter out tier3 listings if featured section is showing
                    !(statusFilter === "all" && selectedCategory === "All Categories" && sortBy !== "just-opened" && listing.tier === 'tier3')
                  ).map((listing) => (
                    <Card 
                          className={`group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-white rounded-2xl overflow-hidden shadow-lg cursor-pointer ${
                            listing.tier === "tier3" 
                              ? "border-2 border-accent/30 shadow-accent/10" 
                              : listing.tier === "tier2"
                              ? "border-2 border-blue-200 shadow-blue-100"
                              : "border border-gray-200"
                          }`}
                          onClick={() => setLocation(`/business/${listing.id}`)}
                          data-testid={`card-business-${listing.id}`}
                        >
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
                                        ⭐ Featured
                                      </Badge>
                                    )}
                                  </div>
                                  <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium">
                                    {listing.subcategory}
                                  </Badge>
                                </div>
                              </div>
                              <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <MapPin size={14} className="text-gray-400" />
                                  <span className="font-medium">{listing.neighborhood || listing.city}</span>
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
                          </CardContent>
                        </Card>
                    ))}
                  </div>
              )}
              {/* Regular grid layout for other views */}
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
              ) : listings.length === 0 ? (
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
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
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    <div className="flex overflow-x-auto pb-4 gap-6 scrollbar-hide" data-testid="business-horizontal-scroll">
                      {listings.filter(listing => listing.type !== 'event').map((listing) => (
                        <div key={listing.id} className="flex-none w-80">
                          <Card 
                            className={`group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-white rounded-2xl overflow-hidden shadow-lg cursor-pointer ${
                              listing.tier === "tier3" 
                                ? "border-2 border-accent/30 shadow-accent/10" 
                                : listing.tier === "tier2"
                                ? "border-2 border-blue-200 shadow-blue-100"
                                : "border border-gray-200"
                            }`}
                            onClick={() => setLocation(`/business/${listing.id}`)}
                            data-testid={`card-business-${listing.id}`}
                          >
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
                                          ⭐ Featured
                                        </Badge>
                                      )}
                                    </div>
                                    <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium">
                                      {listing.subcategory}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="space-y-2 mb-4">
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <MapPin size={14} className="text-gray-400" />
                                    <span className="font-medium">{listing.neighborhood || listing.city}</span>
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
                            </CardContent>
                          </Card>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* Regular grid layout for other views */
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {listings.filter(listing => 
                    // Filter out tier3 listings if featured section is showing
                    !(statusFilter === "all" && selectedCategory === "All Categories" && sortBy !== "just-opened" && listing.tier === 'tier3')
                  ).map((listing) => (
                    <Card 
                      key={listing.id} 
                      className={`group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-white rounded-2xl overflow-hidden shadow-lg cursor-pointer ${
                        listing.tier === "tier3" 
                          ? "border-2 border-accent/30 shadow-accent/10" 
                          : listing.tier === "tier2"
                          ? "border-2 border-blue-200 shadow-blue-100"
                          : "border border-gray-200"
                      }`}
                      onClick={() => setLocation(`/business/${listing.id}`)}
                      data-testid={`card-business-${listing.id}`}
                    >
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
                                    ⭐ Featured
                                  </Badge>
                                )}
                              </div>
                              
                              <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700 font-medium">
                                {listing.subcategory}
                              </Badge>
                            </div>
                          </div>

                          {/* Location and Date */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin size={14} className="text-gray-400" />
                              <span className="font-medium">{listing.neighborhood || listing.city}</span>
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
                        <div className="px-6 pb-6 pt-2 border-t border-gray-100 bg-gray-50/50">
                          {/* Stats */}
                          <div className="flex items-center text-xs text-gray-500 mb-3">
                            <Heart size={12} className="mr-1" />
                            <span>{Math.floor(Math.random() * 2000) + 500} following</span>
                          </div>
                          {/* Action Buttons */}
                          <div className="flex gap-2">
                            {/* Follow button - Only for Tier 2+ */}
                            {(listing.tier === 'tier2' || listing.tier === 'tier3') && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle follow action
                                }}
                                className="px-3 rounded-xl border-gray-300 hover:border-gray-600 hover:text-gray-600 transition-all duration-300"
                                data-testid={`button-follow-${listing.id}`}
                              >
                                <Heart size={14} />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleNotifyMe(listing.id);
                              }}
                              className="px-2 rounded-xl"
                              data-testid={`button-notify-${listing.id}`}
                            >
                              <Bell size={14} className="text-gray-600" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShare(listing);
                              }}
                              className="px-3 rounded-xl border-gray-300 hover:border-gray-600 hover:text-gray-600 transition-all duration-300"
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
                <CardContent className="p-0">
                  <div className="overflow-x-auto scrollbar-hide">
                    <div className="flex gap-3 p-4 min-w-max">
                      {listings.slice(0, 8).map((listing, index) => (
                        <div 
                          key={listing.id} 
                          className="flex-shrink-0 w-48 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-200 group cursor-pointer"
                          onClick={() => setLocation(`/business/${listing.id}`)}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-lg group-hover:scale-110 transition-transform duration-200">
                              {listing.image}
                            </div>
                            <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                              {index + 1}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <h4 className="font-semibold text-sm text-dark-navy truncate group-hover:text-primary transition-colors">
                              {listing.name}
                            </h4>
                            <p className="text-xs text-gray-600 truncate">{listing.subcategory}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {listings.length === 0 && (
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
                    <div className="w-8 h-8 bg-gradient-to-r from-accent to-accent/80 rounded-lg flex items-center justify-center">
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

      <Footer />
      <ScrollToTop />
      </>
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