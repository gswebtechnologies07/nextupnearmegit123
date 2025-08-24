import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Share2, ChevronDown, Bell, Heart } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { DEFAULT_CITY, HOME_PAGE_COPY } from "@shared/home-config";
import { useQuery } from "@tanstack/react-query";
import ShareModal from "@/components/ui/share-modal";
import NotificationModal from "@/components/ui/notification-modal";
import { FollowModal } from "@/components/ui/follow-modal";

// Mock data - using some recently opened businesses from different cities
const RECENTLY_OPENED = [
  {
    id: "2",
    name: "Verde Fitness Studio",
    category: "Fitness",
    subcategory: "Yoga Studio",
    city: "Austin",
    state: "TX",
    location: "East Austin, TX",
    openedDate: "December 2024",
    image: "🏋️",
    description: "Eco-friendly fitness studio with sustainable equipment and outdoor classes. Our mission is to provide a healthy space for both your body and the environment.",
    tags: ["Yoga", "HIIT", "Sustainable"],
    isJustOpened: true,
    tier: "tier2",
    socialMedia: {
      instagram: "https://instagram.com/verdefitnessstudio",
      facebook: "https://facebook.com/verdefitnessstudio"
    }
  },
  {
    id: "5",
    name: "Brooklyn Artisan Bakery",
    category: "Food & Drink",
    subcategory: "Bakery", 
    city: "New York",
    state: "NY",
    location: "Brooklyn, NY",
    openedDate: "January 2025",
    image: "🥖",
    description: "Fresh artisan breads and pastries daily. From sourdough to croissants, everything is made from scratch using traditional techniques.",
    tags: ["Bakery", "Artisan", "Fresh"],
    isJustOpened: true,
    tier: "tier2",
    socialMedia: {
      instagram: "https://instagram.com/brooklynartisanbakery",
      facebook: "https://facebook.com/brooklynartisanbakery",
      tiktok: "https://tiktok.com/@brooklynbakery"
    }
  },
  {
    id: "8",
    name: "Sunset Yoga Retreat",
    category: "Fitness",
    subcategory: "Yoga Studio",
    city: "Los Angeles", 
    state: "CA",
    location: "Venice Beach, Los Angeles, CA",
    openedDate: "January 2025",
    image: "🧘‍♀️",
    description: "Beachside yoga studio offering daily classes with stunning ocean views. Experience mindfulness and wellness in our serene coastal setting.",
    tags: ["Yoga", "Beach", "Wellness"],
    isJustOpened: true,
    tier: "tier2"
  },
  {
    id: "6",
    name: "Tech Hub Coworking",
    category: "Professional Services",
    subcategory: "Coworking Space",
    city: "San Francisco",
    state: "CA", 
    location: "SOMA, San Francisco, CA",
    openedDate: "December 2024",
    image: "💻",
    description: "Modern coworking space designed for tech startups and freelancers. Features high-speed internet, meeting rooms, and networking events.",
    tags: ["Coworking", "Tech", "Networking"],
    isJustOpened: true,
    tier: "tier2",
    socialMedia: {
      linkedin: "https://linkedin.com/company/techhubcoworking",
      twitter: "https://x.com/techhubsf",
      instagram: "https://instagram.com/techhubsf"
    }
  },
  {
    id: "9",
    name: "Mountain View Café",
    category: "Food & Drink",
    subcategory: "Café",
    city: "Denver",
    state: "CO",
    location: "Capitol Hill, Denver, CO", 
    openedDate: "January 2025",
    image: "☕",
    description: "Cozy neighborhood café serving locally roasted coffee, fresh pastries, and light meals with mountain views.",
    tags: ["Coffee", "Local", "Mountain Views"],
    isJustOpened: true,
    tier: "tier2"
  },
  {
    id: "7",
    name: "Green Market Grocery",
    category: "Retail",
    subcategory: "Grocery Store",
    city: "Chicago",
    state: "IL",
    location: "Lincoln Park, Chicago, IL",
    openedDate: "December 2024",
    image: "🥬",
    description: "Organic grocery store specializing in locally sourced produce, sustainable products, and eco-friendly household items.",
    tags: ["Organic", "Local", "Sustainable"],
    isJustOpened: true,
    tier: "tier2"
  }
];

export default function JustOpened() {
  const [selectedCity, setSelectedCity] = useState(''); // Will be set to first popular city
  const [, setLocation] = useLocation();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [followModalOpen, setFollowModalOpen] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);
  const [displayCount, setDisplayCount] = useState(3);

  // Fetch popular cities from API with no caching  
  const { data: popularCities = [], isLoading: citiesLoading } = useQuery<{value: string, label: string}[]>({
    queryKey: ['/api/popular-cities'],
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
  });

  // Fetch just opened businesses from API
  const { data: justOpenedBusinesses = [], isLoading: businessesLoading } = useQuery({
    queryKey: ['/api/businesses', 'just-opened', selectedCity],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('sortBy', 'just-opened');
      params.append('limit', '20');
      
      // Filter by city if not 'all'
      if (selectedCity && selectedCity !== 'all') {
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
        const actualCityName = cityNameMap[selectedCity] || selectedCity.replace(/-/g, ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        params.append('city', actualCityName);
      }
      
      const response = await fetch(`/api/businesses?${params.toString()}`);
      const businesses = await response.json();
      
      // Filter to show only businesses that have already opened (opening date in the past)
      const now = new Date();
      const openedBusinesses = businesses.filter((business: any) => {
        if (!business.openingDate) return false;
        const openingDate = new Date(business.openingDate);
        return openingDate <= now;
      });
      
      return openedBusinesses;
    },
    enabled: !!selectedCity
  });
  
  // Set first popular city as default when data loads
  useEffect(() => {
    if (popularCities.length > 0 && !selectedCity) {
      setSelectedCity(popularCities[0].value);
    }
  }, [popularCities, selectedCity]);

  const handleShare = (business: typeof RECENTLY_OPENED[0]) => {
    setSelectedBusiness(business);
    setShareModalOpen(true);
  };

  const handleNotify = (business: typeof RECENTLY_OPENED[0]) => {
    setSelectedBusiness(business);
    setNotificationModalOpen(true);
  };

  const handleFollow = (business: typeof RECENTLY_OPENED[0]) => {
    setSelectedBusiness(business);
    setFollowModalOpen(true);
  };

  // Use real API data
  const filteredBusinesses = useMemo(() => {
    return justOpenedBusinesses;
  }, [justOpenedBusinesses]);
  
  // Reset display count when city changes
  useEffect(() => {
    setDisplayCount(3);
  }, [selectedCity, justOpenedBusinesses]);



  const handleViewAll = () => {
    if (selectedCity === 'all') {
      setLocation('/city/austin?filter=just-opened');
    } else {
      setLocation(`/city/${selectedCity}?filter=just-opened`);
    }
  };

  return (
    <section className="py-16" data-testid="just-opened-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-num-black mb-4" data-testid="just-opened-title">
            {HOME_PAGE_COPY.justOpened.title.replace('{city}', popularCities.find(city => city.value === selectedCity)?.label || 'Your Area')}
          </h2>
          <p className="text-xl text-num-medium-gray max-w-3xl mx-auto mb-8" data-testid="just-opened-subtitle">
            {HOME_PAGE_COPY.justOpened.subtitle}
          </p>
          
          {/* City Selector */}
          <div className="flex justify-center mb-8">
            <div className="text-center max-w-md">
              <span className="text-sm font-medium text-gray-600 block mb-2">Show in:</span>
              <div className="bg-gray-50 rounded-xl p-3">
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger className="w-48 bg-white border-gray-200" data-testid="just-opened-city-select">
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

        {/* Loading state */}
        {businessesLoading && (
          <div className="text-center py-8">
            <p className="text-gray-500">Loading recently opened businesses...</p>
          </div>
        )}
        
        {/* Debug Info */}
        {!businessesLoading && filteredBusinesses.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No recently opened businesses found in {popularCities.find(city => city.value === selectedCity)?.label}.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto">
          {filteredBusinesses.slice(0, displayCount).map((business) => (
            <div 
              key={business.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
              data-testid={`just-opened-business-${business.id}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="text-3xl sm:text-4xl lg:text-5xl">{business.listingType === 'event' ? '🎉' : '🏢'}</div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20" data-testid="new-badge">
                  Just Opened!
                </Badge>
              </div>

              {/* Content - Clickable Area */}
              <div 
                className="mb-3 sm:mb-4 cursor-pointer"
                onClick={() => setLocation(`/business/${business.id}?context=just-opened`)}
              >
                <h3 className="text-lg sm:text-xl font-bold text-num-black mb-2" data-testid="business-name">
                  {business.name}
                </h3>
                <p className="text-sm sm:text-base text-num-medium-gray mb-3 leading-relaxed">{business.description}</p>
                
                <div className="flex items-center text-xs sm:text-sm text-num-medium-gray mb-2">
                  <MapPin size={14} className="mr-1" />
                  <span>{business.city}</span>
                </div>
                
                <div className="flex items-center text-xs sm:text-sm text-num-medium-gray mb-3 sm:mb-4">
                  <Calendar size={14} className="mr-1" />
                  <span>Opened {business.openingDate ? new Date(business.openingDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}</span>
                </div>
              </div>

              {/* Category Badge */}
              <div className="flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4">
                <Badge 
                  variant="outline" 
                  className="text-xs px-2 py-1"
                  data-testid={`category-${business.category?.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {business.category}
                </Badge>
                {business.tier && business.tier !== 'free' && (
                  <Badge 
                    variant="outline" 
                    className="text-xs px-2 py-1"
                    data-testid={`tier-${business.tier}`}
                  >
                    {business.tier === 'tier2' ? 'Basic' : business.tier === 'tier3' ? 'Featured' : business.tier}
                  </Badge>
                )}
              </div>

              {/* Actions and Stats */}
              <div className="flex items-center justify-between">
                <div className="flex items-center text-xs sm:text-sm text-num-medium-gray">
                  <Heart size={14} className="mr-1" />
                  <span>{Math.floor(Math.random() * 2000) + 500} following</span>
                </div>
                <div className="flex gap-2">
                  {/* Follow button - Only for Tier 2+ */}
                  {(business.tier === 'tier2' || business.tier === 'tier3') && (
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
                data-testid="button-load-more-opened"
              >
                Load More ({filteredBusinesses.length - displayCount} remaining)
              </Button>
            </div>
          )}
          <Button 
            variant="outline" 
            onClick={handleViewAll}
            className="px-8 py-3 text-lg font-semibold border-2"
            data-testid="button-view-all-opened"
          >
            {HOME_PAGE_COPY.justOpened.viewAllButton} in {popularCities.find(city => city.value === selectedCity)?.label}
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