import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import SEOHead from "@/components/layout/seo-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, ArrowLeft, ChevronDown, ChevronUp, Bell, Share2, Clock, Search, TrendingUp, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { SEOTemplates } from "@/lib/seo";
import NotificationModal from "@/components/ui/notification-modal";
import ShareModal from "@/components/ui/share-modal";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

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

export default function JustOpenedPage() {
  const [location, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("recent");
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedBusinessForShare, setSelectedBusinessForShare] = useState<Listing | null>(null);
  const { toast } = useToast();

  // SEO data for just opened page
  const seoData = SEOTemplates.categoryPage('Just Opened', 'Discover businesses that just opened near you. Be the first to experience the newest restaurants, shops, and services.');

  // Fetch categories with live counts from API
  const { data: apiCategories = [], isLoading: categoriesLoading } = useQuery<any[]>({
    queryKey: ['/api/categories'],
    staleTime: 0,
    gcTime: 30000,
    refetchOnMount: true,
    refetchOnWindowFocus: true
  });

  // Fetch just opened businesses from API (filter out events)
  const { data: businessesData = [], isLoading } = useQuery({
    queryKey: ["/api/businesses", "just-opened"],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('sortBy', 'just-opened');
      params.append('limit', '50');
      
      const response = await fetch(`/api/businesses?${params.toString()}`);
      const businesses = await response.json();
      
      // Filter out events - only show businesses
      const businessesOnly = businesses.filter((business: any) => 
        business.listingType !== 'event' && business.type !== 'event'
      );
      
      console.log('Just opened businesses from API:', businessesOnly.length);
      return businessesOnly;
    },
    enabled: true,
  });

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
    setSelectedBusinessForShare(listing);
    setShareModalOpen(true);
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
      description: business.description || "New business recently opened",
      openingDate: business.openingDate,
      estimatedTimeframe: business.estimatedTimeframe,
      image: "🏢", // Default business icon
      tier: business.tier || "free",
      status: business.status === 'approved' ? 'recently-opened' : business.status || 'recently-opened',
      type: 'business' // Force to business type since we filtered out events
    }));

    // Filter by category
    if (selectedCategory !== "All Categories") {
      converted = converted.filter(listing => listing.category === selectedCategory);
    }
    
    // Apply sorting - Featured businesses always come first
    converted.sort((a, b) => {
      if (a.tier === "tier3" && b.tier !== "tier3") return -1;
      if (a.tier !== "tier3" && b.tier === "tier3") return 1;
      
      // Then sort by opening date (most recent first)
      return new Date(b.openingDate || "2025-01-01").getTime() - new Date(a.openingDate || "2025-01-01").getTime();
    });
    
    return converted;
  }, [businessesData, selectedCategory, sortBy]);

  const categories = apiCategories.map(cat => ({
    ...cat,
    name: cat.name
  }));

  const handleSearchSubmit = () => {
    if (searchTerm.trim()) {
      // Check if search term matches a category
      const matchedCategory = categories.find((cat: any) => 
        cat.name.toLowerCase() === searchTerm.toLowerCase()
      );
      if (matchedCategory) {
        setSelectedCategory(matchedCategory.name);
        setSearchTerm("");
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
                Just Opened in All Cities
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
                  {/* Unified search bar */}
                  <div className="flex border-2 border-gray-300 rounded-2xl focus-within:border-num-teal focus-within:ring-1 focus-within:ring-num-teal transition-colors overflow-hidden bg-white shadow-sm">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                      <Input
                        placeholder="Search categories or business types..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                        className="pl-12 pr-4 py-4 text-lg border-0 rounded-none focus:ring-0 focus:border-0"
                        data-testid="input-search"
                      />
                    </div>
                    <Button 
                      onClick={handleSearchSubmit}
                      className="px-8 py-4 bg-num-teal hover:bg-num-teal/90 text-white rounded-none rounded-r-2xl border-0"
                      data-testid="button-search"
                    >
                      Search
                    </Button>
                  </div>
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
                          {categories.map((category: any) => (
                            <SelectItem key={category.id} value={category.name}>
                              {category.name} ({category.count})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-full sm:w-48 rounded-lg border-2 border-gray-300 focus:border-num-teal" data-testid="select-sort">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="recent">Most Recent</SelectItem>
                          <SelectItem value="opening-date">Opening Date</SelectItem>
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
            <section className="lg:col-span-3">
              {/* Featured Listings Horizontal Scroll Section */}
              {listings.filter(listing => listing.tier === 'tier3').length > 0 && (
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

                  {/* Horizontal Scrolling Container */}
                  <div className="relative rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 p-4 md:p-6">
                    <div className="flex overflow-x-auto gap-4 md:gap-6 pb-4">
                      <div className="flex gap-4 md:gap-6 min-w-max">
                        {listings.filter(listing => listing.tier === 'tier3').slice(0, 8).map((listing) => (
                          <Card 
                            key={listing.id} 
                            className="group hover:shadow-lg transition-all duration-300 bg-white rounded-xl border border-gray-100 min-w-[240px] md:min-w-[280px] flex-shrink-0 cursor-pointer"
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
                                      {listing.openingDate ? new Date(listing.openingDate).toLocaleDateString() : 'Recently Opened'}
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
                                    // Like functionality (placeholder)
                                    toast({
                                      title: "Liked!",
                                      description: `You liked ${listing.name}`,
                                    });
                                  }}
                                  className="px-2 md:px-3 rounded-xl border-red-300 hover:border-red-500 hover:bg-red-50 transition-all duration-300 flex-1 text-xs"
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
                                  className="px-2 md:px-3 rounded-xl border-gray-300 hover:border-gray-500 hover:bg-gray-50 transition-all duration-300 flex-1 text-xs"
                                  data-testid={`button-share-${listing.id}`}
                                >
                                  <Share2 size={12} />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleNotifyMe(listing.id);
                                  }}
                                  className="px-2 md:px-3 rounded-xl border-orange-300 hover:border-orange-500 hover:bg-orange-50 transition-all duration-300 flex-1 text-xs"
                                  data-testid={`button-notify-${listing.id}`}
                                >
                                  <Bell size={12} className="text-orange-500" />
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

              {/* Results Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-semibold text-dark-navy mb-1">
                    Recently Opened Businesses
                  </h2>
                  <p className="text-sm text-gray-600">
                    Showing {listings.filter(listing => listing.tier !== 'tier3').length} business{listings.filter(listing => listing.tier !== 'tier3').length !== 1 ? 'es' : ''} that recently opened
                  </p>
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
                    <div className="text-4xl">🏢</div>
                  </div>
                  <h3 className="text-2xl font-bold text-dark-navy mb-3">
                    No recently opened businesses found
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                    Check back soon! New businesses are opening all the time and we'll feature them here as soon as they launch.
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {listings.filter(listing => listing.tier !== 'tier3').map((listing: Listing) => (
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
                                  <Badge className="bg-gradient-to-r from-num-teal to-num-teal/80 text-white text-xs font-medium shrink-0 shadow-sm">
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
                                  : 'Recently Opened'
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
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex-1 text-xs"
                              data-testid="button-follow"
                              onClick={() => handleNotifyMe(listing.id)}
                            >
                              <Heart size={14} className="mr-1" />
                              Follow
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="px-3 text-xs border-gray-300 hover:border-primary hover:text-primary transition-all duration-300"
                              data-testid="button-share"
                              onClick={() => handleShare(listing)}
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
                        onClick={() => setSelectedCategory(category.name)}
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
                      <div className="w-8 h-8 bg-gradient-to-r from-num-teal to-num-teal/80 rounded-lg flex items-center justify-center">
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
                        className="bg-gradient-to-r from-num-teal to-num-teal/90 hover:from-num-teal/90 hover:to-num-teal/80 text-white font-medium rounded-xl"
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

      {/* Modals */}
      {selectedListing && (
        <NotificationModal
          open={notificationModalOpen}
          onOpenChange={setNotificationModalOpen}
          businessName={selectedListing.name}
          businessId={selectedListing.id}
        />
      )}

      {selectedBusinessForShare && (
        <ShareModal
          open={shareModalOpen}
          onOpenChange={setShareModalOpen}
          business={selectedBusinessForShare}
        />
      )}
    </div>
  );
}