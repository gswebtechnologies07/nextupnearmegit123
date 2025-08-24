import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, Heart, Share2, Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useMemo, useEffect } from "react";
import { DEFAULT_CITY, HOME_PAGE_COPY } from "@shared/home-config";
import ShareModal from "@/components/ui/share-modal";
import NotificationModal from "@/components/ui/notification-modal";
import { FollowModal } from "@/components/ui/follow-modal";

const FEATURED_BUSINESSES = [
  {
    id: "1",
    name: "The Coffee Lab",
    category: "Food & Drink",
    subcategory: "Coffee Store",
    city: "Austin",
    state: "TX",
    location: "Downtown Austin, TX",
    opening: "March 2025",
    openingDate: "2025-03-15",
    image: "☕",
    description: "Artisanal coffee roasting with locally sourced beans. We source our beans directly from small farms and roast them in-house daily.",
    tags: ["Coffee", "Local", "Sustainable"],
    tier: "tier3",
    isFeatured: true,
    isJustOpened: false,
    followers: 1247,
    socialMedia: {
      instagram: "https://instagram.com/thecoffeelab",
      facebook: "https://facebook.com/thecoffeelab",
      twitter: "https://x.com/thecoffeelab"
    }
  },
  {
    id: "18",
    name: "Elite Country Club",
    category: "Recreation & Entertainment",
    subcategory: "Golf Course",
    city: "Austin",
    state: "TX",
    location: "West Austin, TX",
    opening: "June 2025",
    openingDate: "2025-06-01",
    image: "⛳",
    description: "Exclusive golf club and country club experience. Championship 18-hole golf course designed by renowned architects, luxury clubhouse, fine dining, and exclusive member amenities.",
    tags: ["Golf", "Luxury", "Exclusive"],
    tier: "tier3",
    isFeatured: true,
    isJustOpened: false,
    followers: 2104
  },
  {
    id: "12",
    name: "Ocean Drive Bistro",
    category: "Food & Drink",
    subcategory: "Restaurant",
    city: "Miami",
    state: "FL",
    location: "South Beach, Miami, FL",
    opening: "March 2025",
    openingDate: "2025-03-25",
    image: "🌴",
    description: "Fresh seafood with ocean views. Indulge in the finest coastal cuisine while enjoying breathtaking views of the Atlantic Ocean.",
    tags: ["Seafood", "Ocean Views", "Fine Dining"],
    tier: "tier3",
    isFeatured: true,
    isJustOpened: false,
    followers: 892,
    socialMedia: {
      instagram: "https://instagram.com/elitecountryclub",
      linkedin: "https://linkedin.com/company/elitecountryclub",
      facebook: "https://facebook.com/elitecountryclub"
    }
  },
  {
    id: "15",
    name: "Mountain Peak Luxury Resort",
    category: "Hotels & Lodging",
    subcategory: "Resort",
    city: "Denver",
    state: "CO",
    location: "Downtown Denver, CO",
    opening: "May 2025",
    openingDate: "2025-05-01",
    image: "🏔️",
    description: "5-star mountain resort with panoramic views. Experience unparalleled luxury with our world-class amenities, Michelin-starred dining, and breathtaking Rocky Mountain vistas.",
    tags: ["Luxury", "Resort", "Mountain Views"],
    tier: "tier3",
    isFeatured: true,
    isJustOpened: false,
    followers: 567
  }
];

export default function FeaturedListings() {
  const [selectedCity, setSelectedCity] = useState(''); // Will be set to first popular city
  const [, setLocation] = useLocation();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [followModalOpen, setFollowModalOpen] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<typeof FEATURED_BUSINESSES[0] | null>(null);
  const [displayCount, setDisplayCount] = useState(3);

  const handleShare = (business: typeof FEATURED_BUSINESSES[0]) => {
    setSelectedBusiness(business);
    setShareModalOpen(true);
  };

  const handleNotify = (business: typeof FEATURED_BUSINESSES[0]) => {
    setSelectedBusiness(business);
    setNotificationModalOpen(true);
  };

  const handleFollow = (business: typeof FEATURED_BUSINESSES[0]) => {
    setSelectedBusiness(business);
    setFollowModalOpen(true);
  };
  // Fetch popular cities from API with no caching
  const { data: popularCities = [], isLoading: citiesLoading } = useQuery<{value: string, label: string}[]>({
    queryKey: ['/api/popular-cities'],
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
  });

  // Set first popular city as default when data loads
  useEffect(() => {
    if (popularCities.length > 0 && !selectedCity) {
      setSelectedCity(popularCities[0].value);
    }
  }, [popularCities, selectedCity]);

  const { data: businesses = FEATURED_BUSINESSES, isLoading } = useQuery<typeof FEATURED_BUSINESSES>({
    queryKey: ['/api/businesses', 'featured'],
    queryFn: async () => {
      const response = await fetch('/api/businesses?isFeatured=true&limit=20');
      const apiBusinesses = await response.json();
      
      // Transform API data to match component interface
      return apiBusinesses.map((business: any) => ({
        id: business.id,
        name: business.name,
        category: business.category,
        city: business.city || 'Unknown',
        location: `${business.city || 'Unknown'}, ${business.state || ''}`,
        opening: business.openingDate ? new Date(business.openingDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Soon',
        openingDate: business.openingDate || new Date().toISOString(),
        image: "🏢",
        description: business.description || business.genericDescription || "New business opening soon",
        tags: [business.category, business.tier?.toUpperCase()].filter(Boolean),
        tier: business.tier,
        isFeatured: business.isFeatured,
        isJustOpened: business.isJustOpened,
        followers: Math.floor(Math.random() * 500) + 50 // Random followers for now
      }));
    }
  });

  // Rotate businesses from all cities when "all" is selected, or filter by specific city
  const filteredBusinesses = useMemo(() => {
    // Reset display count when city changes
    setDisplayCount(3);
    
    if (selectedCity === 'all') {
      // Rotate/shuffle featured businesses from all cities for variety
      const shuffled = [...businesses].sort(() => Math.random() - 0.5);
      return shuffled;
    } else {
      // Filter by specific city
      const city = popularCities.find(c => c.value === selectedCity);
      const targetCityName = city ? city.label.split(',')[0].trim() : selectedCity;
      return businesses.filter(business => 
        business.city?.toLowerCase() === targetCityName?.toLowerCase()
      );
    }
  }, [selectedCity, businesses]);

  const handleViewAll = () => {
    if (selectedCity === 'all') {
      setLocation('/city/austin?filter=featured');
    } else {
      setLocation(`/city/${selectedCity}?filter=featured`);
    }
  };

  if (isLoading) {
    return (
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">Loading featured businesses...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 sm:py-16" data-testid="featured-listings-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-num-black mb-3 sm:mb-4 leading-tight px-2" data-testid="featured-title">
            {HOME_PAGE_COPY.featured.title.replace('{city}', popularCities.find(city => city.value === selectedCity)?.label || 'Your Area')}
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-num-medium-gray max-w-3xl mx-auto mb-6 sm:mb-8 px-2" data-testid="featured-subtitle">
            {HOME_PAGE_COPY.featured.subtitle}
          </p>
          
          {/* City Selector */}
          <div className="flex justify-center mb-6 sm:mb-8">
            <div className="text-center max-w-md">
              <span className="text-sm font-medium text-gray-600 block mb-2">Show in:</span>
              <div className="bg-gray-50 rounded-xl p-3">
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger className="w-48 bg-white border-gray-200" data-testid="featured-city-select">
                    <SelectValue placeholder="Select a city" />
                  </SelectTrigger>
                  <SelectContent>
                    {popularCities.map((city) => (
                      <SelectItem key={city.value} value={city.value}>
                        {city.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto">
          {filteredBusinesses.slice(0, displayCount).map((business) => (
            <div 
              key={business.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
              data-testid={`featured-business-${business.id}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="text-3xl sm:text-4xl lg:text-5xl">{business.image}</div>
                <div className="flex items-center space-x-1 sm:space-x-2">
                  {business.tier === 'featured' && (
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/20" data-testid="featured-badge">
                      <Star size={14} className="mr-1" />
                      Featured
                    </Badge>
                  )}
                  {business.tier === 'enhanced' && (
                    <Badge className="bg-accent/10 text-accent hover:bg-accent/20" data-testid="enhanced-badge">
                      Enhanced
                    </Badge>
                  )}
                </div>
              </div>

              {/* Content - Clickable Area */}
              <Link href={`/business/${business.id}`}>
                <div className="mb-3 sm:mb-4 cursor-pointer">
                  <h3 className="text-lg sm:text-xl font-bold text-num-black mb-2" data-testid="business-name">
                    {business.name}
                  </h3>
                  <p className="text-num-medium-gray text-sm sm:text-base mb-3">{business.description}</p>
                  
                  <div className="flex items-center text-xs sm:text-sm text-num-medium-gray mb-2">
                    <MapPin size={14} className="mr-1 flex-shrink-0" />
                    <span className="truncate">{business.location}</span>
                  </div>
                  
                  <div className="flex items-center text-xs sm:text-sm text-num-medium-gray mb-3 sm:mb-4">
                    <Calendar size={14} className="mr-1 flex-shrink-0" />
                    <span>Opening {business.opening}</span>
                  </div>
                </div>
              </Link>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {(business.tags || []).map((tag: string, index: number) => (
                  <Badge 
                    key={index}
                    variant="outline" 
                    className="text-xs"
                    data-testid={`tag-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Actions and Stats */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                <div className="flex items-center text-xs sm:text-sm text-num-medium-gray">
                  <Heart size={14} className="mr-1" />
                  <span>{business.followers.toLocaleString()} following</span>
                </div>
                <div className="flex gap-2">
                  {/* Follow button - Only for Tier 2+ */}
                  {(business.tier === 'tier2' || business.tier === 'tier3' || business.tier === 'enhanced' || business.tier === 'featured') && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="flex items-center text-xs sm:text-sm px-3 py-2"
                      data-testid="button-follow"
                      onClick={() => handleFollow(business)}
                    >
                      <Heart size={14} />
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="flex items-center text-xs sm:text-sm px-3 py-2"
                    data-testid="button-notify"
                    onClick={() => handleNotify(business)}
                  >
                    <Bell size={14} />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="flex items-center text-xs sm:text-sm px-3 py-2"
                    data-testid="button-share"
                    onClick={() => handleShare(business)}
                  >
                    <Share2 size={14} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More / View All Buttons */}
        <div className="text-center mt-12 space-y-4">
          {displayCount < filteredBusinesses.length && (
            <div className="mb-4">
              <Button 
                variant="outline" 
                onClick={() => setDisplayCount(prev => prev + 3)}
                className="px-6 py-2 text-base font-medium border-2 mr-4"
                data-testid="button-load-more-featured"
              >
                Load More ({filteredBusinesses.length - displayCount} remaining)
              </Button>
            </div>
          )}
          <Button 
            onClick={handleViewAll}
            variant="outline" 
            className="px-8 py-3 text-lg font-semibold border-2"
            data-testid="button-view-all-featured"
          >
            <span className="sm:hidden">View All</span>
            <span className="hidden sm:inline">{HOME_PAGE_COPY.featured.viewAllButton} Businesses in {popularCities.find(city => city.value === selectedCity)?.label}</span>
          </Button>
        </div>

        {/* Share Modal */}
        {selectedBusiness && (
          <ShareModal
            isOpen={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            business={selectedBusiness}
          />
        )}

        {/* Notification Modal */}
        {selectedBusiness && (
          <NotificationModal
            isOpen={notificationModalOpen}
            onClose={() => setNotificationModalOpen(false)}
            business={selectedBusiness}
          />
        )}

        {/* Follow Modal */}
        {selectedBusiness && (
          <FollowModal
            isOpen={followModalOpen}
            onClose={() => setFollowModalOpen(false)}
            business={selectedBusiness}
          />
        )}
      </div>
    </section>
  );
}