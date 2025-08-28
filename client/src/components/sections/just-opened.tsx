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

export default function JustOpened() {
  const [selectedCity, setSelectedCity] = useState(''); // Will be set to first popular city
  const [, setLocation] = useLocation();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [followModalOpen, setFollowModalOpen] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);
  const [displayCount, setDisplayCount] = useState(3);
  const [rotationIndex, setRotationIndex] = useState(0);

  // Fetch popular cities from API with no caching  
  const { data: popularCities = [], isLoading: citiesLoading } = useQuery<{value: string, label: string}[]>({
    queryKey: ['/api/popular-cities'],
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
  });

  // Fetch just opened Featured businesses from API (only tier3)
  const { data: justOpenedBusinesses = [], isLoading: businessesLoading } = useQuery({
    queryKey: ['/api/businesses', 'just-opened-featured', selectedCity],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('sortBy', 'just-opened');
      params.append('isFeatured', 'true'); // Only get featured businesses
      params.append('limit', '50');
      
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
      
      console.log('Just opened featured businesses from API:', businesses.length);
      
      return businesses;
    },
    enabled: !!selectedCity
  });
  
  // Set first popular city as default when data loads
  useEffect(() => {
    if (popularCities.length > 0 && !selectedCity) {
      setSelectedCity(popularCities[0].value);
    }
  }, [popularCities, selectedCity]);

  // Auto-rotation effect - rotate every 60 seconds (same as Featured Listings)
  useEffect(() => {
    if (justOpenedBusinesses.length > 3) {
      const interval = setInterval(() => {
        setRotationIndex(prev => (prev + 3) % justOpenedBusinesses.length);
      }, 60000);
      
      return () => clearInterval(interval);
    }
  }, [justOpenedBusinesses.length]);

  const handleShare = (business: any) => {
    setSelectedBusiness(business);
    setShareModalOpen(true);
  };

  const handleNotify = (business: any) => {
    setSelectedBusiness(business);
    setNotificationModalOpen(true);
  };

  const handleFollow = (business: any) => {
    setSelectedBusiness(business);
    setFollowModalOpen(true);
  };

  // Filter out future dates for just-opened and apply rotation
  const filteredBusinesses = useMemo(() => {
    const actuallyOpened = justOpenedBusinesses.filter((business: any) => {
      // For just-opened filter, only show businesses that have actually opened
      if (business.openingDate) {
        const openingDate = new Date(business.openingDate);
        const today = new Date();
        today.setHours(23, 59, 59, 999); // End of today
        return openingDate <= today; // Only show if opened today or earlier
      }
      return true;
    });

    // Apply rotation logic (same as Featured Listings)
    if (actuallyOpened.length === 0) return [];
    
    const rotated = [];
    for (let i = 0; i < Math.min(3, actuallyOpened.length); i++) {
      const index = (rotationIndex + i) % actuallyOpened.length;
      rotated.push(actuallyOpened[index]);
    }
    return rotated;
  }, [justOpenedBusinesses, rotationIndex]);
  
  // Reset rotation when city changes
  useEffect(() => {
    setRotationIndex(0);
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
            Featured Just Opened in {popularCities.find(city => city.value === selectedCity)?.label || 'Your Area'}
          </h2>
          <p className="text-xl text-num-medium-gray max-w-3xl mx-auto mb-8" data-testid="just-opened-subtitle">
            Discover premium businesses that just opened their doors - featured listings only
          </p>
          
          {/* City selector */}
          <div className="max-w-sm mx-auto mb-8">
            <Select value={selectedCity} onValueChange={setSelectedCity} disabled={citiesLoading}>
              <SelectTrigger className="w-full" data-testid="select-city-just-opened">
                <SelectValue placeholder={citiesLoading ? "Loading cities..." : "Select a city"} />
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

        {businessesLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-2xl shadow-lg p-6">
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
                </div>
              </div>
            ))}
          </div>
        ) : filteredBusinesses.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏢</div>
            <h3 className="text-xl font-semibold text-num-black mb-2">No recently opened businesses yet</h3>
            <p className="text-num-medium-gray mb-6">Check back soon! New businesses are opening all the time.</p>
            <Button
              onClick={() => setLocation('/list-business')}
              className="bg-num-teal hover:bg-num-dark-teal text-white"
              data-testid="button-list-business"
            >
              List Your Business
            </Button>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {filteredBusinesses.map((business: any) => (
                <div 
                  key={business.id} 
                  className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer" 
                  data-testid={`business-card-${business.id}`}
                  onClick={() => setLocation(`/business/${business.id}`)}
                >
                  {/* Gallery Icon Section */}
                  <div className="relative bg-gray-50 h-40 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-5xl mb-2">{business.listingType === 'event' ? '🎫' : '🏢'}</div>
                      <div className="text-xs text-gray-600 font-medium">📷 Gallery Available</div>
                    </div>
                    {(business.tier === "tier3" || business.isFeatured) && (
                      <Badge className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-medium">
                        Featured
                      </Badge>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-dark-navy mb-2 line-clamp-2">
                      {business.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">{business.subcategory || business.category}</p>
                    
                    {/* Location */}
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <MapPin size={14} />
                      <span className="truncate">
                        {business.city}{business.state ? `, ${business.state}` : ''}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                      <Calendar size={14} />
                      <span>
                        {business.openingDate 
                          ? `Opened ${new Date(business.openingDate).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })}`
                          : 'Coming Soon'
                        }
                      </span>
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

            {/* View All */}
            <div className="text-center">
              <Button
                onClick={handleViewAll}
                className="bg-num-teal hover:bg-num-dark-teal text-white"
                data-testid="button-view-all"
              >
                View All Featured Just Opened{selectedCity ? ` in ${popularCities.find(city => city.value === selectedCity)?.label?.split(',')[0] || 'Your Area'}` : ''}
              </Button>
            </div>
          </>
        )}

        {/* Modals */}
        {selectedBusiness && (
          <>
            <ShareModal
              isOpen={shareModalOpen}
              onClose={() => setShareModalOpen(false)}
              business={selectedBusiness}
            />
            <NotificationModal
              isOpen={notificationModalOpen}
              onClose={() => setNotificationModalOpen(false)}
              business={selectedBusiness}
            />
            <FollowModal
              isOpen={followModalOpen}
              onClose={() => setFollowModalOpen(false)}
              business={selectedBusiness}
            />
          </>
        )}
      </div>
    </section>
  );
}