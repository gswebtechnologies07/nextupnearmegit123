import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, Heart, Share2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { POPULAR_CITIES, DEFAULT_CITY, HOME_PAGE_COPY } from "@shared/home-config";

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
    followers: 1247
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
    followers: 892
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
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [, setLocation] = useLocation();

  const handleShare = (business: typeof FEATURED_BUSINESSES[0]) => {
    const shareData = {
      title: `${business.name} - Featured Business`,
      text: `Check out ${business.name} in ${business.location}: ${business.description}`,
      url: `${window.location.origin}/business/${business.id}`
    };

    if (navigator.share) {
      navigator.share(shareData);
    } else {
      // Fallback for browsers that don't support Web Share API
      const shareUrl = encodeURIComponent(shareData.url);
      const shareText = encodeURIComponent(shareData.text);
      
      // Create share options
      const shareOptions = [
        { name: 'Email', url: `mailto:?subject=${encodeURIComponent(shareData.title)}&body=${shareText}%20${shareUrl}` },
        { name: 'Twitter', url: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}` },
        { name: 'Facebook', url: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}` },
        { name: 'Copy Link', action: () => navigator.clipboard.writeText(shareData.url) }
      ];

      // Simple prompt for now - could be enhanced with a modal
      const choice = prompt(`Share ${business.name}:\n\n1. Email\n2. Twitter\n3. Facebook\n4. Copy Link\n\nEnter number (1-4):`);
      
      if (choice && shareOptions[parseInt(choice) - 1]) {
        const option = shareOptions[parseInt(choice) - 1];
        if (option.action) {
          option.action();
          alert('Link copied to clipboard!');
        } else {
          window.open(option.url, '_blank');
        }
      }
    }
  };
  const { data: businesses = FEATURED_BUSINESSES, isLoading } = useQuery<typeof FEATURED_BUSINESSES>({
    queryKey: ['/api/businesses/featured'],
    enabled: false // Using static data for now
  });

  // Filter businesses by selected city
  const filteredBusinesses = businesses.filter(business => 
    selectedCity === 'all' || business.city.toLowerCase() === selectedCity.toLowerCase()
  );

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
            {HOME_PAGE_COPY.featured.title.replace('{city}', POPULAR_CITIES.find(city => city.value === selectedCity)?.label || 'Your Area')}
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
                    {POPULAR_CITIES.map((city) => (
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {filteredBusinesses.slice(0, 4).map((business) => (
            <div 
              key={business.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-shadow relative"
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

              {/* Content */}
              <div className="mb-3 sm:mb-4">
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

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {business.tags.map((tag: string, index: number) => (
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
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-xs sm:text-sm"
                    data-testid="button-follow"
                  >
                    Follow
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
                  <Button 
                    size="sm" 
                    className="bg-num-teal hover:bg-num-dark-teal text-white flex-1 sm:flex-none text-xs sm:text-sm"
                    data-testid="button-learn-more"
                    onClick={() => setLocation(`/business/${business.id}`)}
                  >
                    <span className="sm:hidden">View</span>
                    <span className="hidden sm:inline">Learn More</span>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Button 
            onClick={handleViewAll}
            variant="outline" 
            className="px-8 py-3 text-lg font-semibold border-2"
            data-testid="button-view-all-featured"
          >
            <span className="sm:hidden">View All</span>
            <span className="hidden sm:inline">{HOME_PAGE_COPY.featured.viewAllButton} Businesses in {POPULAR_CITIES.find(city => city.value === selectedCity)?.label}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}