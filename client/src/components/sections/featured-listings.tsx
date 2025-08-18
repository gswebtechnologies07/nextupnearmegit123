import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import CitySearch from "@/components/ui/city-search";
import { useState } from "react";
import { POPULAR_CITIES, DEFAULT_CITY, HOME_PAGE_COPY } from "@shared/home-config";

const FEATURED_BUSINESSES = [
  {
    id: 1,
    name: "Artisan Coffee Roasters",
    category: "Coffee Store",
    location: "Downtown Austin, TX",
    opening: "March 2025",
    image: "☕",
    description: "Locally sourced, small-batch coffee roasting with a focus on sustainability and community.",
    tags: ["Coffee", "Local", "Sustainable"],
    tier: "featured",
    followers: 1247
  },
  {
    id: 2,
    name: "Verde Fitness Studio",
    category: "Fitness & Wellness",
    location: "Mission District, San Francisco, CA",
    opening: "February 2025",
    image: "🧘",
    description: "Eco-friendly yoga and fitness studio with outdoor classes and sustainable equipment.",
    tags: ["Yoga", "Fitness", "Eco-Friendly"],
    tier: "enhanced",
    followers: 892
  },
  {
    id: 3,
    name: "The Noodle House",
    category: "Restaurant",
    location: "Capitol Hill, Seattle, WA",
    opening: "April 2025",
    image: "🍜",
    description: "Authentic ramen and Asian noodles with house-made broths and fresh ingredients.",
    tags: ["Ramen", "Asian", "Authentic"],
    tier: "featured",
    followers: 2104
  },
  {
    id: 4,
    name: "Bloom & Thread",
    category: "Retail",
    location: "Pearl District, Portland, OR",
    opening: "March 2025",
    image: "🌸",
    description: "Curated vintage clothing and handmade accessories from local artisans.",
    tags: ["Vintage", "Local", "Fashion"],
    tier: "basic",
    followers: 567
  }
];

export default function FeaturedListings() {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [, setLocation] = useLocation();
  const { data: businesses = FEATURED_BUSINESSES, isLoading } = useQuery<typeof FEATURED_BUSINESSES>({
    queryKey: ['/api/businesses/featured'],
    enabled: false // Using static data for now
  });

  const handleViewAll = () => {
    setLocation(`/city/${selectedCity}?filter=featured`);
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
                <CitySearch
                  onCitySelect={(city) => {
                    // Find matching city in POPULAR_CITIES or use the city name
                    const matchingCity = POPULAR_CITIES.find(p => 
                      p.label.toLowerCase().includes(city.name.toLowerCase()) ||
                      p.value.toLowerCase().includes(city.name.toLowerCase())
                    );
                    setSelectedCity(matchingCity?.value || `${city.name.toLowerCase()}-${city.state.toLowerCase()}`);
                  }}
                  placeholder="Enter city name"
                  showButton={false}
                  simpleMode={true}
                  className="w-48"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {(businesses as typeof FEATURED_BUSINESSES).slice(0, 4).map((business) => (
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
                    className="flex-1 sm:flex-none text-xs sm:text-sm"
                    data-testid="button-follow"
                  >
                    Follow
                  </Button>
                  <Button 
                    size="sm" 
                    className="bg-num-teal hover:bg-num-dark-teal text-white flex-1 sm:flex-none text-xs sm:text-sm"
                    data-testid="button-learn-more"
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