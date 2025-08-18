import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Building
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import CitySearch from "@/components/ui/city-search";
import ScrollToTop from "@/components/ui/scroll-to-top";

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

const CATEGORIES = [
  "All Categories",
  "Food & Drink",
  "Retail & Shopping", 
  "Health & Wellness",
  "Entertainment",
  "Services",
  "Events",
  "Arts & Culture",
  "Fitness",
  "Beauty",
  "Professional Services",
  "Technology",
  "Other"
];

const MOCK_LISTINGS: Listing[] = [
  {
    id: "1",
    name: "The Coffee Lab",
    category: "Food & Drink",
    subcategory: "Coffee Shop",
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
    openingDate: "2025-04-01",
    image: "🏋️",
    description: "Eco-friendly fitness studio with sustainable equipment",
    tier: "tier2",
    status: "upcoming",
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
  }
];

export default function CityListings() {
  const [match, params] = useRoute("/city/:cityName");
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState(params?.cityName || "");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("soonest");
  const { toast } = useToast();

  const cityName = params?.cityName || searchQuery;

  // Mock query for listings
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['/api/listings', cityName, selectedCategory, sortBy],
    queryFn: () => {
      // Simulate API call
      return new Promise<Listing[]>((resolve) => {
        setTimeout(() => {
          let filtered = MOCK_LISTINGS.filter(listing => 
            listing.city.toLowerCase() === cityName.toLowerCase()
          );
          
          if (selectedCategory !== "All Categories") {
            filtered = filtered.filter(listing => listing.category === selectedCategory);
          }
          
          // Sort listings
          filtered.sort((a, b) => {
            if (sortBy === "soonest") {
              const dateA = a.openingDate ? new Date(a.openingDate) : new Date("2025-12-31");
              const dateB = b.openingDate ? new Date(b.openingDate) : new Date("2025-12-31");
              return dateA.getTime() - dateB.getTime();
            } else if (sortBy === "featured") {
              const tierOrder = { tier3: 0, tier2: 1, free: 2 };
              return tierOrder[a.tier] - tierOrder[b.tier];
            }
            return 0;
          });
          
          resolve(filtered);
        }, 500);
      });
    },
    enabled: !!cityName,
  });

  const handleCitySearch = (city: string | { name: string; state: string; country: string }) => {
    const cityName = typeof city === 'string' ? city : city.name;
    setSearchQuery(cityName);
    setLocation(`/city/${cityName.toLowerCase()}`);
  };

  const handleNotifyMe = (listingId: string) => {
    toast({
      title: "Notification set!",
      description: "We'll notify you when this opens.",
    });
  };

  const handleShare = (listing: Listing) => {
    if (navigator.share) {
      navigator.share({
        title: `${listing.name} - Opening Soon`,
        text: `Check out ${listing.name} opening soon in ${listing.city}!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied!",
        description: "Share link copied to clipboard.",
      });
    }
  };

  const recentlyOpened = MOCK_LISTINGS.filter(listing => 
    listing.status === "recently-opened" && listing.city.toLowerCase() === cityName.toLowerCase()
  );

  const upcomingEvents = listings.filter(listing => listing.type === "event");

  return (
    <div className="min-h-screen bg-gray-50 text-slate-custom">
      <Header />
      
      {/* Hero Section with Sticky Search */}
      <section className="sticky top-16 z-40 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 max-w-lg">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <CitySearch 
                  value={searchQuery}
                  onCitySelect={handleCitySearch}
                  placeholder="Enter city or ZIP to discover upcoming businesses & events"
                  className="pl-10"
                />
              </div>
            </div>
            
            {/* Filters */}
            <div className="flex gap-3 items-center">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48" data-testid="select-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40" data-testid="select-sort">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="soonest">Soonest Opening</SelectItem>
                  <SelectItem value="featured">Featured First</SelectItem>
                  <SelectItem value="recent">Recently Added</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {cityName && (
            <div className="mt-2">
              <p className="text-slate-custom">
                See what's opening soon in <strong>{cityName}</strong> — restaurants, shops, events, and more
              </p>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Recently Opened Section */}
            {recentlyOpened.length > 0 && (
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-dark-navy mb-4 flex items-center gap-2">
                  <Star className="text-accent" size={24} />
                  Just Opened in {cityName}
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {recentlyOpened.slice(0, 4).map((listing) => (
                    <Card key={listing.id} className="border-l-4 border-l-accent">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{listing.image}</div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-dark-navy">{listing.name}</h3>
                            <p className="text-sm text-gray-600">{listing.subcategory}</p>
                            <Badge className="mt-1 bg-accent text-white">Recently Opened</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming Events Section */}
            {upcomingEvents.length > 0 && (
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-dark-navy mb-4 flex items-center gap-2">
                  <Calendar className="text-primary" size={24} />
                  Upcoming Events in {cityName}
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {upcomingEvents.map((listing) => (
                    <Card key={listing.id} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{listing.image}</div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-dark-navy">{listing.name}</h3>
                            <p className="text-sm text-gray-600">{listing.subcategory}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <Calendar size={14} className="text-gray-500" />
                              <span className="text-sm text-gray-600">
                                {listing.openingDate ? new Date(listing.openingDate).toLocaleDateString() : listing.estimatedTimeframe}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Main Listings Grid */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-dark-navy">
                  {selectedCategory === "All Categories" ? "All Listings" : selectedCategory} in {cityName}
                </h2>
                <div className="text-sm text-gray-600">
                  {listings.length} listings found
                </div>
              </div>

              {isLoading ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded mb-4"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : listings.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold text-dark-navy mb-2">
                    Be the first to know!
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Get notified when businesses & events launch in {cityName}
                  </p>
                  <div className="flex justify-center gap-4">
                    <Button 
                      onClick={() => {
                        toast({
                          title: "Notifications enabled!",
                          description: `We'll notify you about new listings in ${cityName}.`,
                        });
                      }}
                      className="bg-primary hover:bg-primary/90"
                      data-testid="button-get-notified"
                    >
                      <Bell className="mr-2" size={16} />
                      Get Notified
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setLocation('/list-business')}
                      data-testid="button-suggest-business"
                    >
                      <Plus className="mr-2" size={16} />
                      Suggest a Business
                    </Button>
                  </div>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {listings.map((listing) => (
                    <Card key={listing.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="text-3xl">{listing.image}</div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-bold text-lg text-dark-navy leading-tight">
                                {listing.name}
                              </h3>
                              {listing.tier === "tier3" && (
                                <Badge className="bg-accent text-white ml-2">
                                  Featured
                                </Badge>
                              )}
                            </div>
                            
                            <div className="space-y-1 mb-3">
                              <Badge variant="secondary" className="text-xs">
                                {listing.subcategory}
                              </Badge>
                              
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <MapPin size={14} />
                                <span>{listing.neighborhood || listing.city}</span>
                              </div>
                              
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Clock size={14} />
                                <span>
                                  {listing.openingDate 
                                    ? new Date(listing.openingDate).toLocaleDateString()
                                    : listing.estimatedTimeframe
                                  }
                                </span>
                              </div>
                            </div>

                            {listing.description && (
                              <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                                {listing.description}
                              </p>
                            )}

                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleNotifyMe(listing.id)}
                                className="flex-1 bg-primary hover:bg-primary/90"
                                data-testid={`button-notify-${listing.id}`}
                              >
                                <Bell size={14} className="mr-1" />
                                Notify Me
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleShare(listing)}
                                data-testid={`button-share-${listing.id}`}
                              >
                                <Share2 size={14} />
                              </Button>
                            </div>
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
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp size={20} className="text-primary" />
                    Trending in {cityName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {listings.slice(0, 3).map((listing) => (
                    <div key={listing.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                      <div className="text-lg">{listing.image}</div>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm text-dark-navy">{listing.name}</h4>
                        <p className="text-xs text-gray-600">{listing.subcategory}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Spotlight Story */}
              <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
                <CardContent className="p-6">
                  <h3 className="font-bold text-dark-navy mb-2">Success Story</h3>
                  <p className="text-sm text-gray-700 mb-3">
                    "NextUpNearMe helped us connect with 500+ local customers before we even opened our doors!"
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="text-lg">☕</div>
                    <div>
                      <p className="text-xs font-medium">The Coffee Lab</p>
                      <p className="text-xs text-gray-600">Downtown {cityName}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Floating CTA */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setLocation('/list-business')}
          size="lg"
          className="bg-accent hover:bg-accent/90 text-white shadow-lg rounded-full px-6 py-3"
          data-testid="button-floating-list"
        >
          <Plus className="mr-2" size={20} />
          List Your Business or Event for Free
        </Button>
      </div>

      <Footer />
      <ScrollToTop />
    </div>
  );
}