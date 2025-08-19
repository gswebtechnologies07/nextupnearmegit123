import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import SEOHead from "@/components/layout/seo-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Calendar, 
  Share2, 
  Bell, 
  Star,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Users,
  Flag,
  Navigation
} from "lucide-react";
import { type Business } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import ScrollToTop from "@/components/ui/scroll-to-top";
import { SEOTemplates } from "@/lib/seo";

export default function BusinessProfile() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [flagDialogOpen, setFlagDialogOpen] = useState(false);
  const [alertEmail, setAlertEmail] = useState("");
  const [flagReason, setFlagReason] = useState("");



  // Mock business data lookup for city listings
  const MOCK_LISTINGS = [
      // Austin listings
      {
        id: "1",
        name: "The Coffee Lab",
        category: "Food & Drink",
        subcategory: "Coffee Store",
        city: "Austin",
        state: "TX",
        neighborhood: "Downtown",
        openingDate: "2025-03-15",
        image: "☕",
        description: "Artisanal coffee roasting with locally sourced beans. We source our beans directly from small farms and roast them in-house daily. Join us for the perfect cup of coffee in a cozy, welcoming atmosphere.",
        tier: "tier3",
        status: "upcoming",
        type: "business",
        address: "123 Main St, Austin, TX 78701",
        phone: "(512) 555-0123",
        email: "hello@coffeelab.com",
        website: "https://coffeelab.com",
        isFeatured: true,
        isJustOpened: false
      },
      {
        id: "2", 
        name: "Verde Fitness Studio",
        category: "Fitness",
        subcategory: "Yoga Studio",
        city: "Austin",
        state: "TX",
        neighborhood: "East Austin",
        openingDate: "2025-04-01",
        image: "🏋️",
        description: "Eco-friendly fitness studio with sustainable equipment. Our mission is to provide a healthy space for both your body and the environment. We feature solar-powered facilities and equipment made from recycled materials.",
        tier: "tier2",
        status: "upcoming",
        type: "business",
        address: "456 East Ave, Austin, TX 78702",
        phone: "(512) 555-0456",
        email: "info@verdefitness.com",
        website: "https://verdefitness.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "3",
        name: "Sakura Ramen Bar",
        category: "Food & Drink", 
        subcategory: "Restaurant",
        city: "Austin",
        state: "TX",
        neighborhood: "South Austin",
        estimatedTimeframe: "Spring 2025",
        image: "🍜",
        description: "Authentic Japanese ramen with house-made noodles. Experience traditional Japanese flavors with our carefully crafted broths that simmer for 24 hours and fresh noodles made daily.",
        tier: "free",
        status: "upcoming",
        type: "business",
        address: "789 South St, Austin, TX 78704",
        phone: "(512) 555-0789",
        email: "orders@sakuraramen.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "4",
        name: "Local Arts Festival",
        category: "Events",
        subcategory: "Festival",
        city: "Austin",
        state: "TX",
        openingDate: "2025-03-22",
        image: "🎨",
        description: "Celebrating local artists and creativity. Join us for a weekend of art, music, and community celebration featuring over 50 local artists, live performances, and interactive workshops.",
        tier: "tier2",
        status: "upcoming",
        type: "event",
        address: "Austin City Park, Austin, TX",
        website: "https://localartsfest.com",
        isFeatured: false,
        isJustOpened: false
      },
      // New York listings
      {
        id: "5",
        name: "Brooklyn Artisan Bakery",
        category: "Food & Drink",
        subcategory: "Bakery",
        city: "New York",
        state: "NY",
        neighborhood: "Brooklyn",
        openingDate: "2025-03-10",
        image: "🥖",
        description: "Fresh artisan breads and pastries daily. From sourdough to croissants, everything is made from scratch using traditional techniques and the finest ingredients.",
        tier: "tier2",
        status: "upcoming",
        type: "business",
        address: "321 Brooklyn Ave, Brooklyn, NY 11201",
        phone: "(718) 555-0321",
        email: "info@brooklynbakery.com",
        website: "https://brooklynbakery.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "6",
        name: "Manhattan Tech Hub",
        category: "Professional Services",
        subcategory: "Coworking Space",
        city: "New York",
        state: "NY",
        neighborhood: "Manhattan",
        openingDate: "2025-04-15",
        image: "💻",
        description: "Modern coworking space for tech startups. State-of-the-art facilities, high-speed internet, meeting rooms, and a collaborative environment for innovative minds.",
        tier: "tier3",
        status: "upcoming",
        type: "business",
        address: "555 Tech St, Manhattan, NY 10001",
        phone: "(212) 555-0555",
        email: "hello@manhattantechhub.com",
        website: "https://manhattantechhub.com",
        isFeatured: true,
        isJustOpened: false
      },
      // Chicago listings
      {
        id: "7",
        name: "Deep Dish Deluxe",
        category: "Food & Drink",
        subcategory: "Restaurant",
        city: "Chicago",
        state: "IL",
        neighborhood: "Downtown",
        openingDate: "2025-03-20",
        image: "🍕",
        description: "Authentic Chicago deep dish pizza. Experience the true taste of Chicago with our legendary deep dish pizza, made with fresh ingredients and our secret family recipe.",
        tier: "tier2",
        status: "upcoming",
        type: "business",
        address: "444 Chicago Ave, Chicago, IL 60601",
        phone: "(312) 555-0444",
        email: "orders@deepdishdeluxe.com",
        website: "https://deepdishdeluxe.com",
        isFeatured: false,
        isJustOpened: false
      },
      // San Francisco listings  
      {
        id: "8",
        name: "Golden Gate Fitness",
        category: "Fitness",
        subcategory: "Gym",
        city: "San Francisco",
        state: "CA",
        neighborhood: "Mission District",
        openingDate: "2025-04-05",
        image: "🏃‍♂️",
        description: "State-of-the-art fitness facility. Premium equipment, expert trainers, and stunning views of the city. Your fitness journey starts here.",
        tier: "tier3",
        status: "upcoming",
        type: "business",
        address: "888 Mission St, San Francisco, CA 94103",
        phone: "(415) 555-0888",
        email: "info@goldengatefitness.com",
        website: "https://goldengatefitness.com",
        isFeatured: true,
        isJustOpened: false
      },
      // Denver listings
      {
        id: "9",
        name: "Mountain Brew Coffee",
        category: "Food & Drink",
        subcategory: "Coffee Shop",
        city: "Denver",
        state: "CO",
        neighborhood: "Capitol Hill",
        openingDate: "2025-03-15",
        image: "☕",
        description: "Locally roasted coffee with mountain views. Experience the perfect blend of altitude and attitude in every cup. We source our beans from high-altitude farms and roast them fresh daily.",
        tier: "tier2",
        status: "upcoming",
        type: "business",
        address: "1234 Colfax Ave, Denver, CO 80218",
        phone: "(303) 555-0123",
        email: "hello@mountainbrewcoffee.com",
        website: "https://mountainbrewcoffee.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "10",
        name: "Rocky Mountain Gear",
        category: "Retail & Stores",
        subcategory: "Outdoor Store",
        city: "Denver",
        state: "CO",
        neighborhood: "LoDo",
        openingDate: "2025-04-01",
        image: "🏔️",
        description: "Premium outdoor and hiking equipment. Your one-stop shop for conquering Colorado's peaks. From climbing gear to camping essentials, we have everything for your next adventure.",
        tier: "tier3",
        status: "upcoming",
        type: "business",
        address: "1650 16th St, Denver, CO 80202",
        phone: "(303) 555-0456",
        email: "info@rockymountaingear.com",
        website: "https://rockymountaingear.com",
        isFeatured: true,
        isJustOpened: false
      },
      {
        id: "11",
        name: "Denver Food Truck Festival",
        category: "Events",
        subcategory: "Festival",
        city: "Denver",
        state: "CO",
        neighborhood: "Downtown",
        openingDate: "2025-03-28",
        image: "🚚",
        description: "Best food trucks from around Colorado. A weekend celebration of mobile culinary excellence featuring over 50 food trucks, live music, and family-friendly activities.",
        tier: "tier2",
        status: "upcoming",
        type: "event",
        address: "Civic Center Park, Denver, CO 80202",
        phone: "(303) 555-0789",
        email: "info@denverfoodtruckfest.com",
        website: "https://denverfoodtruckfest.com",
        isFeatured: false,
        isJustOpened: false
      },
      // Miami listings
      {
        id: "12",
        name: "Ocean Drive Bistro",
        category: "Food & Drink",
        subcategory: "Restaurant",
        city: "Miami",
        state: "FL",
        neighborhood: "South Beach",
        openingDate: "2025-03-25",
        image: "🌴",
        description: "Fresh seafood with ocean views. Indulge in the finest coastal cuisine while enjoying breathtaking views of the Atlantic Ocean. Our menu features the freshest catches and tropical flavors.",
        tier: "tier3",
        status: "upcoming",
        type: "business",
        address: "1234 Ocean Drive, Miami Beach, FL 33139",
        phone: "(305) 555-0123",
        email: "reservations@oceandrivebistro.com",
        website: "https://oceandrivebistro.com",
        isFeatured: true,
        isJustOpened: false
      },
      // Additional tier examples for Denver
      {
        id: "13",
        name: "Basic Burger Joint",
        category: "Food & Drink",
        subcategory: "Fast Food",
        city: "Denver",
        state: "CO",
        neighborhood: "Capitol Hill",
        estimatedTimeframe: "Late Spring 2025",
        image: "🍔",
        description: "Classic burgers and fries. Simple, honest food at affordable prices. We focus on quality ingredients without the fancy extras.",
        tier: "free",
        status: "upcoming",
        type: "business",
        address: "2245 Colfax Ave, Denver, CO 80205",
        phone: "(303) 555-2245",
        email: "info@basicburgerdenver.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "14",
        name: "Denver Premium Spa",
        category: "Health & Beauty",
        subcategory: "Spa",
        city: "Denver",
        state: "CO",
        neighborhood: "Cherry Creek",
        openingDate: "2025-04-10",
        image: "💆‍♀️",
        description: "Luxury spa treatments and wellness services. Rejuvenate your mind and body with our premium treatments including massages, facials, and wellness therapies in an elegant setting.",
        tier: "tier2",
        status: "upcoming",
        type: "business",
        address: "3000 E 1st Ave, Denver, CO 80206",
        phone: "(303) 555-3000",
        email: "bookings@denverpremiumspa.com",
        website: "https://denverpremiumspa.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "15",
        name: "Mountain Peak Luxury Resort",
        category: "Hotels & Lodging",
        subcategory: "Resort",
        city: "Denver",
        state: "CO",
        neighborhood: "Downtown",
        openingDate: "2025-05-01",
        image: "🏔️",
        description: "5-star mountain resort with panoramic views. Experience unparalleled luxury with our world-class amenities, Michelin-starred dining, and breathtaking Rocky Mountain vistas. Your exclusive alpine retreat awaits.",
        tier: "tier3",
        status: "upcoming",
        type: "business",
        address: "1500 17th St, Denver, CO 80202",
        phone: "(303) 555-1500",
        email: "reservations@mountainpeakresort.com",
        website: "https://mountainpeakresort.com",
        isFeatured: true,
        isJustOpened: false
      },
      // Additional tier examples for Austin
      {
        id: "16",
        name: "Simple Auto Repair",
        category: "Automotive",
        subcategory: "Auto Repair",
        city: "Austin",
        state: "TX",
        neighborhood: "North Austin",
        estimatedTimeframe: "Summer 2025",
        image: "🔧",
        description: "Basic automotive repair services. Honest, reliable car repair at fair prices. We handle routine maintenance and basic repairs to keep your vehicle running smoothly.",
        tier: "free",
        status: "upcoming",
        type: "business",
        address: "1234 N Lamar Blvd, Austin, TX 78756",
        phone: "(512) 555-1234",
        email: "service@simpleautoaustin.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "17",
        name: "Austin Business Center",
        category: "Professional Services",
        subcategory: "Office Space",
        city: "Austin",
        state: "TX",
        neighborhood: "Downtown",
        openingDate: "2025-04-20",
        image: "🏢",
        description: "Professional office spaces and meeting rooms. Modern workspace solutions for growing businesses. Features include high-speed internet, conference facilities, and flexible lease terms.",
        tier: "tier2",
        status: "upcoming",
        type: "business",
        address: "500 W 2nd St, Austin, TX 78701",
        phone: "(512) 555-0500",
        email: "leasing@austinbusinesscenter.com",
        website: "https://austinbusinesscenter.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "18",
        name: "Elite Country Club",
        category: "Recreation & Entertainment",
        subcategory: "Golf Course",
        city: "Austin",
        state: "TX",
        neighborhood: "West Austin",
        openingDate: "2025-06-01",
        image: "⛳",
        description: "Exclusive golf club and country club experience. Championship 18-hole golf course designed by renowned architects, luxury clubhouse, fine dining, and exclusive member amenities. By invitation only.",
        tier: "tier3",
        status: "upcoming",
        type: "business",
        address: "12000 Bee Caves Rd, Austin, TX 78738",
        phone: "(512) 555-1200",
        email: "membership@elitecountryclub.com",
        website: "https://elitecountryclub.com",
        isFeatured: true,
        isJustOpened: false
      },
      // Events and Promotions Examples
      {
        id: "19",
        name: "Community Yard Sale",
        category: "Events & Experiences", 
        subcategory: "Community Event",
        city: "Austin",
        state: "TX",
        neighborhood: "East Austin",
        openingDate: "2025-03-30",
        image: "🏠",
        description: "Neighborhood yard sale with local vendors. Join your neighbors for a fun community event featuring local artisans, food vendors, and great deals on household items.",
        tier: "free",
        status: "upcoming",
        type: "event",
        address: "2200 E Cesar Chavez St, Austin, TX 78702",
        email: "info@communityyard.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "20",
        name: "Food & Wine Festival",
        category: "Events & Experiences",
        subcategory: "Festival", 
        city: "Denver",
        state: "CO",
        neighborhood: "RiNo",
        openingDate: "2025-04-15",
        image: "🍷",
        description: "Premium food and wine tasting experience. Sample exquisite wines from local vineyards paired with gourmet cuisine from Denver's top chefs in this sophisticated outdoor festival.",
        tier: "tier2",
        status: "upcoming",
        type: "event",
        address: "3500 Walnut St, Denver, CO 80205",
        phone: "(303) 555-3500",
        email: "tickets@foodwinefest.com",
        website: "https://denverfoodwinefest.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "21",
        name: "International Music Summit",
        category: "Events & Experiences",
        subcategory: "Concert",
        city: "Miami",
        state: "FL",
        neighborhood: "South Beach",
        openingDate: "2025-05-10",
        image: "🎵",
        description: "World-class music festival with top artists. Three days of incredible performances from international headliners, emerging artists, and exclusive DJ sets on the beautiful South Beach waterfront.",
        tier: "tier3",
        status: "upcoming",
        type: "event",
        address: "1001 Ocean Drive, Miami Beach, FL 33139",
        phone: "(305) 555-1001",
        email: "info@musicsummit.com",
        website: "https://internationalmusicsummit.com",
        isFeatured: true,
        isJustOpened: false
      },
      {
        id: "22",
        name: "Local Business Happy Hour",
        category: "Deals & Launch Offers",
        subcategory: "Happy Hour",
        city: "Austin",
        state: "TX",
        neighborhood: "Downtown",
        openingDate: "2025-03-25",
        image: "🍻",
        description: "Weekly happy hour promotion for local workers. Join us every Friday for discounted drinks and appetizers, perfect for networking with other local business professionals.",
        tier: "free",
        status: "upcoming",
        type: "event",
        address: "600 Congress Ave, Austin, TX 78701",
        phone: "(512) 555-0600",
        email: "events@localhappyhour.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "23",
        name: "Grand Opening Sale",
        category: "Deals & Launch Offers", 
        subcategory: "Grand Opening",
        city: "Denver",
        state: "CO",
        neighborhood: "Capitol Hill",
        openingDate: "2025-04-05",
        image: "🎉",
        description: "50% off all items during grand opening week. Celebrate our new location with incredible savings on our entire inventory, plus free refreshments and live music throughout the week.",
        tier: "tier2",
        status: "upcoming",
        type: "event",
        address: "1400 E Colfax Ave, Denver, CO 80218",
        phone: "(303) 555-1400",
        email: "sales@grandopening.com",
        website: "https://grandopeningsale.com",
        isFeatured: false,
        isJustOpened: false
      },
      {
        id: "24",
        name: "VIP Launch Experience",
        category: "Deals & Launch Offers",
        subcategory: "VIP Event",
        city: "New York",
        state: "NY",
        neighborhood: "Manhattan",
        openingDate: "2025-04-20",
        image: "✨",
        description: "Exclusive VIP launch with celebrity appearances. An invitation-only evening featuring red carpet arrivals, premium cocktails, gourmet catering, and special performances by A-list celebrities.",
        tier: "tier3",
        status: "upcoming",
        type: "event",
        address: "555 5th Ave, New York, NY 10017",
        phone: "(212) 555-0555",
        email: "vip@launchexperience.com",
        website: "https://viplaunchexperience.com",
        isFeatured: true,
        isJustOpened: false
      }
    ];

  const getMockBusiness = (businessId: string) => {
    return MOCK_LISTINGS.find(listing => listing.id === businessId);
  };

  // Get navigation helpers
  const getBusinessNavigation = (currentBusinessId: string, currentCity?: string) => {
    // Filter businesses by city if specified
    const cityBusinesses = currentCity 
      ? MOCK_LISTINGS.filter(business => business.city?.toLowerCase() === currentCity.toLowerCase())
      : MOCK_LISTINGS;
    
    const currentIndex = cityBusinesses.findIndex(business => business.id === currentBusinessId);
    
    return {
      previousBusiness: currentIndex > 0 ? cityBusinesses[currentIndex - 1] : null,
      nextBusiness: currentIndex < cityBusinesses.length - 1 ? cityBusinesses[currentIndex + 1] : null,
      currentPosition: currentIndex + 1,
      totalBusinesses: cityBusinesses.length
    };
  };

  const { data: business, isLoading } = useQuery({
    queryKey: ['/api/businesses', id],
    queryFn: () => {
      // Simulate API call with mock data
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockBusiness = getMockBusiness(id!);
          resolve(mockBusiness);
        }, 300);
      });
    },
    enabled: !!id,
  }) as { data: any, isLoading: boolean };

  // Get navigation data
  const navigation = business ? getBusinessNavigation(id!, business.city) : null;

  // Generate SEO data for business profile
  const seoData = business ? 
    SEOTemplates.businessProfile(
      business.name || 'Business',
      business.city || 'Unknown City',
      business.category || 'Business',
      business.openingDate ? 
        (typeof business.openingDate === 'string' ? business.openingDate : business.openingDate.toISOString()) 
        : 'Coming Soon'
    ) : 
    {
      title: "Business Profile | NextUpNearMe",
      description: "Discover new businesses opening soon near you on NextUpNearMe.",
      keywords: "business profile, opening soon, new businesses"
    };

  const alertMutation = useMutation({
    mutationFn: (email: string) =>
      apiRequest('/api/featured-alerts', 'POST', { 
        businessId: id, 
        email,
        category: business?.category 
      }),
    onSuccess: () => {
      toast({
        title: "Alert set successfully!",
        description: "You'll be notified when a featured spot becomes available in this category.",
      });
      setAlertDialogOpen(false);
      setAlertEmail("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to set alert. Please try again.",
        variant: "destructive",
      });
    },
  });

  const flagMutation = useMutation({
    mutationFn: (reason: string) =>
      apiRequest(`/api/businesses/${id}/flag`, 'POST', { reason }),
    onSuccess: () => {
      toast({
        title: "Report submitted",
        description: "Thank you for reporting this listing. We'll review it shortly.",
      });
      setFlagDialogOpen(false);
      setFlagReason("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active_free": return "bg-green-100 text-green-800";
      case "active_featured": return "bg-blue-100 text-blue-800";
      case "active_basic": return "bg-purple-100 text-purple-800";
      case "active_sponsored": return "bg-orange-100 text-orange-800";
      case "recently_opened": return "bg-emerald-100 text-emerald-800";
      case "under_review": return "bg-amber-100 text-amber-800";
      case "flagged": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const getStatusDisplayName = (status: string) => {
    switch (status) {
      case "active_free": return "Active";
      case "active_featured": return "Featured";
      case "active_basic": return "Premium";
      case "active_sponsored": return "Sponsored";
      case "recently_opened": return "Recently Opened";
      case "under_review": return "Under Review";
      case "flagged": return "Under Review";
      default: return "Active";
    }
  };

  const handleShare = async () => {
    if (navigator.share && business) {
      try {
        await navigator.share({
          title: business.name,
          text: business.description || `Check out ${business.name} on NextUpNearMe`,
          url: shareUrl,
        });
      } catch (error) {
        // Fallback to clipboard
        navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link copied!",
          description: "Share link copied to clipboard.",
        });
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Link copied!",
        description: "Share link copied to clipboard.",
      });
    }
    setShareDialogOpen(false);
  };

  const handleSetAlert = () => {
    if (!alertEmail) {
      toast({
        title: "Email required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }
    alertMutation.mutate(alertEmail);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="h-64 bg-gray-200 rounded mb-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Business Not Found</h1>
            <p className="text-gray-600 mb-8">The business you're looking for doesn't exist.</p>
            <Link href="/">
              <Button className="p-2">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isFeatured = business.tier === "tier3" || business.isFeatured;
  const isJustOpened = business.isJustOpened;

  return (
    <div className="min-h-screen bg-gray-50">
      <SEOHead seoData={seoData} />
      {/* Hide header on mobile for subpages to maximize screen space */}
      <div className="hidden md:block">
        <Header />
      </div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between mb-6">
          {/* Back to city listings */}
          <Link href={business?.city ? `/city/${business.city.toLowerCase()}` : "/"}>
            <Button variant="outline" size="sm" className="p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>

          {/* Previous/Next Navigation */}
          {navigation && (
            <div className="flex items-center space-x-3">
              {/* Previous Button */}
              {navigation.previousBusiness ? (
                <Link href={`/business/${navigation.previousBusiness.id}`}>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2">
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" size="sm" disabled className="flex items-center space-x-2">
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Previous</span>
                </Button>
              )}

              {/* Position Counter */}
              <span className="text-sm text-gray-600 px-2">
                {navigation.currentPosition} of {navigation.totalBusinesses}
              </span>

              {/* Next Button */}
              {navigation.nextBusiness ? (
                <Link href={`/business/${navigation.nextBusiness.id}`}>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2">
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" size="sm" disabled className="flex items-center space-x-2">
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Business Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-4">
                  <h1 className="text-3xl font-bold text-gray-900" data-testid="business-name">
                    {business.name || 'Business Name'}
                  </h1>
                  {business.tier === "tier3" && (
                    <Badge className="bg-gradient-to-r from-accent to-accent/80 text-white font-medium">
                      ⭐ Featured - {business.type === "event" ? "This Event Opens Soon" : "This Business Opens Soon"}
                    </Badge>
                  )}
                  {business.tier === "tier2" && (
                    <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium">
                      Verified Listing
                    </Badge>
                  )}
                  {business.tier === "free" && (
                    <Badge variant="secondary" className="bg-gray-100 text-gray-700 font-medium">
                      Basic Listing
                    </Badge>
                  )}
                  {isJustOpened && (
                    <Badge className="bg-green-100 text-green-800">
                      Just Opened!
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center space-x-4 text-gray-600 mb-4">
                  <span className="bg-gray-100 px-3 py-1 rounded-full text-sm font-medium">
                    {business.subcategory || business.category || 'Business'}
                  </span>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{business.city || 'City'}, {business.state || 'State'}</span>
                  </div>
                </div>

                {/* Show description only for Tier 2 and Tier 3 */}
                {business.description && business.tier !== "free" && (
                  <p className="text-gray-700 text-lg leading-relaxed mb-6">
                    {business.description}
                  </p>
                )}
                
                {/* Tier 1 - Basic visibility only */}
                {business.tier === "free" && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                    <div className="flex items-center space-x-2 mb-3">
                      <Bell className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-blue-900">Coming Soon in {business.city}</span>
                    </div>
                    <p className="text-blue-700 mb-4">
                      {business.estimatedTimeframe ? `Estimated Opening: ${business.estimatedTimeframe}` : 'Opening date to be announced'}
                    </p>
                    <div className="bg-white rounded-lg p-4 border border-blue-200">
                      <p className="text-sm text-gray-600 mb-2">Want to know more about this {business.type === "event" ? "event" : "business"}?</p>
                      <p className="text-xs text-gray-500">Contact details and full description available with Basic Listing upgrade</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col space-y-3 ml-8">
                {/* Tier 1 - Basic CTAs only */}
                {business.tier === "free" && (
                  <>
                    <Button className="bg-accent hover:bg-accent/90 text-white" data-testid="button-notify">
                      <Bell className="w-4 h-4 mr-2" />
                      Get Notified
                    </Button>
                    <Button variant="outline" data-testid="button-share" onClick={() => setShareDialogOpen(true)}>
                      <Share2 className="w-4 h-4 mr-2" />
                      Share This Listing
                    </Button>
                  </>
                )}
                
                {/* Tier 2 & 3 - Enhanced CTAs plus share */}
                {business.tier !== "free" && (
                  <>
                    <Button className="bg-accent hover:bg-accent/90 text-white" data-testid="button-notify">
                      <Bell className="w-4 h-4 mr-2" />
                      Notify Me When It Opens
                    </Button>
                    {business.website && (
                      <Button variant="outline" asChild>
                        <a href={business.website} target="_blank" rel="noopener noreferrer">
                          <Globe className="w-4 h-4 mr-2" />
                          Visit Website
                        </a>
                      </Button>
                    )}
                    {business.phone && (
                      <Button variant="outline" asChild>
                        <a href={`tel:${business.phone}`}>
                          <Phone className="w-4 h-4 mr-2" />
                          Call Now
                        </a>
                      </Button>
                    )}
                    <Button variant="outline" data-testid="button-share" onClick={() => setShareDialogOpen(true)}>
                      <Share2 className="w-4 h-4 mr-2" />
                      Share This Listing
                    </Button>
                  </>
                )}
                

                
                {/* Share dialog - only show once outside of tier-specific CTAs */}
                <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Share {business.name}</DialogTitle>
                      <DialogDescription>
                        Share this business with your friends and family.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="share-url">Business URL</Label>
                        <Input
                          id="share-url"
                          value={shareUrl}
                          readOnly
                          className="mt-1"
                        />
                      </div>
                      <Button onClick={handleShare} className="w-full">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share Now
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Featured CTA for Tier 3 only */}
                {business.tier === "tier3" && (
                  <div className="bg-gradient-to-r from-accent to-accent/80 text-white p-3 rounded-lg text-center">
                    <p className="font-semibold text-sm">Opening Day Blast</p>
                    <p className="text-xs opacity-90">Featured in {business.city} Today</p>
                  </div>
                )}

                <Dialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" data-testid="button-alert">
                      <Flag className="w-4 h-4 mr-2" />
                      Set Featured Alert
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Set Featured Spot Alert</DialogTitle>
                      <DialogDescription>
                        Get notified when a featured spot becomes available in the {business.category} category.
                        You'll have 15 minutes to claim the spot.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="alert-email">Your Email Address</Label>
                        <Input
                          id="alert-email"
                          type="email"
                          placeholder="Enter your email"
                          value={alertEmail}
                          onChange={(e) => setAlertEmail(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <Button 
                        onClick={handleSetAlert} 
                        className="w-full"
                        disabled={alertMutation.isPending}
                      >
                        {alertMutation.isPending ? (
                          "Setting Alert..."
                        ) : (
                          <>
                            <Bell className="w-4 h-4 mr-2" />
                            Set Alert
                          </>
                        )}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={flagDialogOpen} onOpenChange={setFlagDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" data-testid="button-flag">
                      <Flag className="w-4 h-4 mr-2" />
                      Report
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Report Business</DialogTitle>
                      <DialogDescription>
                        Help us maintain quality by reporting any issues with this listing.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="flag-reason">Reason for reporting</Label>
                        <Input
                          id="flag-reason"
                          placeholder="e.g., Inappropriate content, incorrect information..."
                          value={flagReason}
                          onChange={(e) => setFlagReason(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <Button 
                        onClick={() => flagMutation.mutate(flagReason)} 
                        className="w-full"
                        disabled={flagMutation.isPending || !flagReason.trim()}
                      >
                        {flagMutation.isPending ? (
                          "Submitting Report..."
                        ) : (
                          <>
                            <Flag className="w-4 h-4 mr-2" />
                            Submit Report
                          </>
                        )}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Status Information */}
            <div className="border-t pt-6 mt-6">
              <div className="flex items-center space-x-4">
                <Badge className={getStatusColor(business.status)}>
                  {getStatusDisplayName(business.status)}
                </Badge>
                {business.isVerified && (
                  <Badge className="bg-blue-100 text-blue-800">
                    ✓ Verified Business
                  </Badge>
                )}
                {business.isSponsored && (
                  <Badge className="bg-orange-100 text-orange-800">
                    Sponsored
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tier Benefits Section */}
        {business.tier && (
          <div className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-6 mb-8 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {business.type === "event" ? (
                <>
                  {business.tier === "tier3" && "⭐ Featured Event Benefits"}
                  {business.tier === "tier2" && "🎫 Premium Event Benefits"}
                  {business.tier === "free" && "📅 Free Event Listing Benefits"}
                </>
              ) : (
                <>
                  {business.tier === "tier3" && "⭐ Featured Business Benefits"}
                  {business.tier === "tier2" && "💼 Premium Business Benefits"}
                  {business.tier === "free" && "📋 Free Listing Benefits"}
                </>
              )}
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {business.tier === "tier3" && (
                <>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Star className="w-4 h-4 text-accent" />
                    <span>Featured placement in listings</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Globe className="w-4 h-4 text-accent" />
                    <span>{business.type === "event" ? "Enhanced event profile" : "Enhanced business profile"}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Users className="w-4 h-4 text-accent" />
                    <span>Priority customer support</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Bell className="w-4 h-4 text-accent" />
                    <span>{business.type === "event" ? "Advanced event notifications" : "Advanced notification options"}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <DollarSign className="w-4 h-4 text-accent" />
                    <span>{business.type === "event" ? "Event analytics dashboard" : "Business dashboard access"}</span>
                  </div>
                  {business.type === "event" && (
                    <div className="flex items-center space-x-2 text-sm text-gray-700">
                      <Calendar className="w-4 h-4 text-accent" />
                      <span>Premium event promotion</span>
                    </div>
                  )}
                </>
              )}
              {business.tier === "tier2" && (
                <>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Globe className="w-4 h-4 text-blue-500" />
                    <span>{business.type === "event" ? "Enhanced event profile" : "Enhanced business profile"}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Bell className="w-4 h-4 text-blue-500" />
                    <span>{business.type === "event" ? "Event notifications" : "Email notifications"}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Users className="w-4 h-4 text-blue-500" />
                    <span>Customer support</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <span>{business.type === "event" ? "Social media promotion" : "Event promotion options"}</span>
                  </div>
                  {business.type === "event" && (
                    <div className="flex items-center space-x-2 text-sm text-gray-700">
                      <Star className="w-4 h-4 text-blue-500" />
                      <span>Attendee management tools</span>
                    </div>
                  )}
                </>
              )}
              {business.tier === "free" && (
                <>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <span>{business.type === "event" ? "Basic event listing" : "Basic business listing"}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>Location information</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{business.type === "event" ? "Event date display" : "Opening date display"}</span>
                  </div>
                  {business.type === "event" && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span>Basic attendee info</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Tier 1 - Show what's missing with upgrade prompts */}
        {business.tier === "free" && (
          <div className="space-y-6">
            {/* Hidden Contact Information Section */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50/90 to-blue-100/90 backdrop-blur-sm rounded-lg z-10 flex items-center justify-center">
                <div className="text-center p-6">
                  <Globe className="w-8 h-8 mx-auto text-blue-600 mb-3" />
                  <h3 className="font-semibold text-blue-900 mb-2">Contact Information Hidden</h3>
                  <p className="text-sm text-blue-700 mb-4">Unlock phone, email, website, and full address</p>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                    Upgrade to Basic Listing
                  </Button>
                </div>
              </div>
              <Card className="opacity-30">
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center">
                    <MapPin className="w-5 h-5 text-gray-500 mr-3" />
                    <span>••• Main Street, {business.city}, {business.state}</span>
                  </div>
                  <div className="flex items-center">
                    <Phone className="w-5 h-5 text-gray-500 mr-3" />
                    <span>(•••) •••-••••</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="w-5 h-5 text-gray-500 mr-3" />
                    <span>••••@••••••.com</span>
                  </div>
                  <div className="flex items-center">
                    <Globe className="w-5 h-5 text-gray-500 mr-3" />
                    <span>www.••••••••.com</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Hidden Social Media Section */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50/90 to-blue-100/90 backdrop-blur-sm rounded-lg z-10 flex items-center justify-center">
                <div className="text-center p-4">
                  <Users className="w-6 h-6 mx-auto text-blue-600 mb-2" />
                  <p className="text-sm text-blue-700 font-medium">Social Media Links</p>
                  <p className="text-xs text-blue-600">Available with upgrade</p>
                </div>
              </div>
              <Card className="opacity-30">
                <CardHeader>
                  <CardTitle>Follow Us</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Button variant="outline" size="sm" className="w-full" disabled>
                      <span className="text-gray-400">Facebook</span>
                    </Button>
                    <Button variant="outline" size="sm" className="w-full" disabled>
                      <span className="text-gray-400">Instagram</span>
                    </Button>
                    <Button variant="outline" size="sm" className="w-full" disabled>
                      <span className="text-gray-400">TikTok</span>
                    </Button>
                    <Button variant="outline" size="sm" className="w-full" disabled>
                      <span className="text-gray-400">LinkedIn</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Hidden Map Section */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50/90 to-blue-100/90 backdrop-blur-sm rounded-lg z-10 flex items-center justify-center">
                <div className="text-center p-4">
                  <MapPin className="w-6 h-6 mx-auto text-blue-600 mb-2" />
                  <p className="text-sm text-blue-700 font-medium">Interactive Map</p>
                  <p className="text-xs text-blue-600">Get directions & save location</p>
                </div>
              </div>
              <Card className="opacity-30">
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-100 rounded-lg p-8 text-center">
                    <MapPin className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-400 font-medium">Map Preview</p>
                    <p className="text-sm text-gray-400 mt-2">Full address & directions</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Current Location Tag */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Current Visibility</h3>
              <div className="flex items-center text-gray-600">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{business.city}, {business.state} {business.zipCode}</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">Only city and ZIP code visible to customers</p>
            </div>
          </div>
        )}

        {/* Business Details - Only show for Tier 2 and Tier 3 */}
        {business.tier !== "free" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Information */}
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center">
                    <MapPin className="w-5 h-5 text-gray-500 mr-3" />
                    <span>{business.address}, {business.city}, {business.state} {business.zipCode}</span>
                  </div>
                  
                  {business.phone && (
                    <div className="flex items-center">
                      <Phone className="w-5 h-5 text-gray-500 mr-3" />
                      <a href={`tel:${business.phone}`} className="text-blue-600 hover:underline">
                        {business.phone}
                      </a>
                    </div>
                  )}
                  
                  {business.email && (
                    <div className="flex items-center">
                      <Mail className="w-5 h-5 text-gray-500 mr-3" />
                      <a href={`mailto:${business.email}`} className="text-blue-600 hover:underline">
                        {business.email}
                      </a>
                    </div>
                  )}
                  
                  {business.website && (
                    <div className="flex items-center">
                      <Globe className="w-5 h-5 text-gray-500 mr-3" />
                      <a 
                        href={business.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Visit Website
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Social Media Links - Tier 2 & 3 only */}
              <Card>
                <CardHeader>
                  <CardTitle>Follow Us</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Button variant="outline" size="sm" className="w-full">
                      <span className="text-blue-600">Facebook</span>
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      <span className="text-pink-600">Instagram</span>
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      <span className="text-black">TikTok</span>
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      <span className="text-blue-700">LinkedIn</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* Map Preview - Static for Tier 2, Interactive for Tier 3 */}
              <Card>
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent>
                  {business.tier === "tier3" ? (
                    /* Interactive Map for Tier 3 */
                    <div className="space-y-4">
                      <div className="rounded-lg overflow-hidden">
                        <img 
                          src={`https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(business.address + ', ' + business.city + ', ' + business.state)}&zoom=15&size=400x300&markers=color:red%7C${encodeURIComponent(business.address + ', ' + business.city + ', ' + business.state)}&key=demo`}
                          alt="Business location map"
                          className="w-full h-64 object-cover cursor-pointer"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                        <div className="hidden bg-gray-100 p-8 text-center h-64 flex items-center justify-center">
                          <div>
                            <MapPin className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                            <p className="text-gray-400 font-medium">Interactive Map</p>
                            <p className="text-sm text-gray-400 mt-2">
                              {business.address}, {business.city}, {business.state} {business.zipCode}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Button variant="outline" size="sm" className="w-full">
                          <Navigation className="w-4 h-4 mr-2" />
                          Get Directions
                        </Button>
                        <Button variant="outline" size="sm" className="w-full">
                          <Star className="w-4 h-4 mr-2" />
                          Save Location
                        </Button>
                      </div>
                    </div>
                  ) : (
                    /* Static Map for Tier 2 */
                    <div className="rounded-lg overflow-hidden">
                      <img 
                        src={`https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(business.address + ', ' + business.city + ', ' + business.state)}&zoom=15&size=400x300&markers=color:red%7C${encodeURIComponent(business.address + ', ' + business.city + ', ' + business.state)}&key=demo`}
                        alt="Business location map"
                        className="w-full h-64 object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                      <div className="hidden bg-gray-100 p-8 text-center h-64 flex items-center justify-center">
                        <div>
                          <MapPin className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                          <p className="text-gray-400 font-medium">Static Map Preview</p>
                          <p className="text-sm text-gray-400 mt-2">
                            {business.address}, {business.city}, {business.state} {business.zipCode}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Special Offers/Promotions - Tier 2 & 3 only */}
              {business.specialOffers && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <DollarSign className="w-5 h-5 mr-2" />
                      Launch Promotions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold text-green-900 mb-2">Opening Day Special</h4>
                      <p className="text-green-800 text-sm">{business.specialOffers}</p>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>Valid through opening week</span>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {/* Photo Gallery - Tier 3 only */}
              {business.tier === "tier3" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Preview Gallery</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-gray-400 text-sm">Photo 1</span>
                      </div>
                      <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-gray-400 text-sm">Photo 2</span>
                      </div>
                      <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-gray-400 text-sm">Photo 3</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-3">Upload up to 3 preview photos</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    Opening Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {business.openingDate && (
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">
                        {business.type === "event" ? "Event Date" : "Opening Date"}
                      </p>
                      <p className="text-lg font-semibold">
                        {new Date(business.openingDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  )}
                  
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Status</p>
                    <Badge 
                      variant={business.status === 'approved' ? 'secondary' : 'default'}
                      className="capitalize"
                    >
                      {business.status || 'Coming Soon'}
                    </Badge>
                </div>

                  {business.estimatedTimeframe && (
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Expected Opening</p>
                      <p className="text-gray-900">{business.estimatedTimeframe}</p>
                    </div>
                  )}
              </CardContent>
            </Card>

            {/* Opening Day Spotlight - Tier 3 only */}
            {business.tier === "tier3" && (
              <Card className="border-accent bg-gradient-to-br from-accent/5 to-accent/10">
                <CardHeader>
                  <CardTitle className="flex items-center text-accent">
                    <Star className="w-5 h-5 mr-2" />
                    Opening Day Spotlight
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-white rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Featured in {business.city} Today</h4>
                    <p className="text-sm text-gray-600 mb-3">
                      This {business.type === "event" ? "event" : "business"} gets city-wide promotion and priority placement.
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Profile Views</span>
                        <span className="font-medium text-accent">1,247</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Notify Me Signups</span>
                        <span className="font-medium text-accent">89</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Social Shares</span>
                        <span className="font-medium text-accent">23</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <Button size="sm" className="bg-accent hover:bg-accent/90 text-white">
                      View Performance Dashboard
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Upgrade CTA - Tier 1 only */}
            {business.tier === "free" && (
              <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100">
                <CardHeader>
                  <CardTitle className="text-blue-800 flex items-center">
                    <Star className="w-5 h-5 mr-2" />
                    Unlock Your Business Profile
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-white rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3">What you're missing:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center text-gray-700">
                        <Phone className="w-4 h-4 mr-2 text-blue-600" />
                        <span>Phone & email contact</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <Globe className="w-4 h-4 mr-2 text-blue-600" />
                        <span>Website & social media links</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <MapPin className="w-4 h-4 mr-2 text-blue-600" />
                        <span>Full address & interactive map</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <Users className="w-4 h-4 mr-2 text-blue-600" />
                        <span>Customer engagement tools</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <DollarSign className="w-4 h-4 mr-2 text-blue-600" />
                        <span>Launch promotions & offers</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-blue-700 text-sm mb-3 font-medium">
                      Get 3x more customer engagement
                    </p>
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Upgrade to Basic Listing - $9.99
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Featured Upgrade CTA - Tier 2 only */}
            {business.tier === "tier2" && (
              <Card className="border-accent bg-accent/5">
                <CardHeader>
                  <CardTitle className="text-accent flex items-center">
                    <Star className="w-5 h-5 mr-2" />
                    Become Featured
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 text-sm mb-4">
                    Get premium visibility with spotlight placement and performance tracking.
                  </p>
                  <div className="space-y-2 text-sm text-gray-700">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-accent" />
                      <span>Priority search placement</span>
                    </div>
                    <div className="flex items-center">
                      <Bell className="w-4 h-4 mr-2 text-accent" />
                      <span>Opening day city-wide blast</span>
                    </div>
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-2 text-accent" />
                      <span>Performance analytics</span>
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-4 bg-accent hover:bg-accent/90"
                    size="sm"
                  >
                    Upgrade to Featured
                  </Button>
                </CardContent>
              </Card>
            )}
            </div>
          </div>
        )}
      </div>
      
      <ScrollToTop />
    </div>
  );
}