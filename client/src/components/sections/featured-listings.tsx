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
  const [rotationIndex, setRotationIndex] = useState(0);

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

  const { data: businesses = [], isLoading } = useQuery({
    queryKey: ['/api/businesses', 'featured-only'],
    queryFn: async () => {
      const response = await fetch('/api/businesses?isFeatured=true&limit=50'); // Get only featured businesses from all cities
      const apiBusinesses = await response.json();
      
      // Transform API data to match component interface  
      return apiBusinesses.map((business: any) => ({
        id: business.id,
        name: business.name,
        category: business.category,
        city: business.city || 'Unknown',
        state: business.state || business.stateAbbreviation || '',
        location: `${business.city || 'Unknown'}${business.state || business.stateAbbreviation ? `, ${business.state || business.stateAbbreviation}` : ''}`,
        opening: business.openingDate ? new Date(business.openingDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Soon',
        openingDate: business.openingDate || new Date().toISOString(),
        image: business.image || "🏢",
        description: business.description || business.genericDescription || "New business opening soon",
        tags: [business.category, business.tier?.toUpperCase()].filter(Boolean),
        tier: business.tier,
        isFeatured: business.isFeatured,
        isJustOpened: business.isJustOpened,
        followers: Math.floor(Math.random() * 500) + 50
      }));
    }
  });

  // Auto-rotation effect - rotate every 60 seconds
  useEffect(() => {
    if (businesses.length > 3) {
      const interval = setInterval(() => {
        setRotationIndex(prev => (prev + 3) % businesses.length);
      }, 60000);
      
      return () => clearInterval(interval);
    }
  }, [businesses.length]);

  // Get current 3 businesses from rotation
  const displayedBusinesses = useMemo(() => {
    if (businesses.length === 0) return [];
    
    // Always show from all cities with rotation
    const rotated = [];
    for (let i = 0; i < 3; i++) {
      const index = (rotationIndex + i) % businesses.length;
      rotated.push(businesses[index]);
    }
    return rotated;
  }, [businesses, rotationIndex]);

  const handleViewAll = () => {
    setLocation('/featured-listings');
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
            Featured Listings ({businesses.length})
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-num-medium-gray max-w-3xl mx-auto mb-6 sm:mb-8 px-2" data-testid="featured-subtitle">
            {HOME_PAGE_COPY.featured.subtitle}
          </p>
          
        </div>

        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto px-4">
          {displayedBusinesses.map((business) => (
            <div 
              key={business.id}
              className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
              data-testid={`featured-business-${business.id}`}
              onClick={() => setLocation(`/business/${business.id}?source=featured`)}
            >
              {/* Gallery Icon Section */}
              <div className="relative bg-gray-50 h-40 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-2">{business.listingType === 'event' ? '🎫' : '🏢'}</div>
                  <div className="text-xs text-gray-600 font-medium">📷 Gallery Available</div>
                </div>
                {(business.tier === 'tier3' || business.isFeatured) && (
                  <Badge className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-medium">
                    Featured
                  </Badge>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-bold text-lg text-dark-navy mb-2 line-clamp-2" data-testid="business-name">
                  {business.name}
                </h3>
                <p className="text-sm text-gray-600 mb-1">{business.category}</p>
                <p className="text-sm text-gray-500 mb-3">{business.city}{business.state ? `, ${business.state}` : ''}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                  <Calendar size={14} />
                  <span>{business.openingDate ? new Date(business.openingDate).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' }) : 'Coming Soon'}</span>
                </div>

                {/* Action Icons */}
                <div className="flex items-center justify-center gap-4 pt-3 border-t border-gray-100">
                  <Heart 
                    size={16} 
                    className="text-gray-400 hover:text-red-500 cursor-pointer transition-colors" 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFollow(business);
                    }}
                  />
                  <Share2 
                    size={16} 
                    className="text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(business);
                    }}
                  />
                  <Bell 
                    size={16} 
                    className="text-gray-400 hover:text-green-500 cursor-pointer transition-colors" 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNotify(business);
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          </div>
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Button 
            onClick={handleViewAll}
            variant="outline" 
            className="px-8 py-3 text-lg font-semibold border-2"
            data-testid="button-view-all-featured"
          >
            View All Featured Listings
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