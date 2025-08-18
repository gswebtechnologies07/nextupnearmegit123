import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useState } from "react";

const FEATURED_BUSINESSES = [
  {
    id: 1,
    name: "Artisan Coffee Roasters",
    category: "Coffee Shop",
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

const POPULAR_CITIES = [
  { value: "austin", label: "Austin, TX" },
  { value: "denver", label: "Denver, CO" },
  { value: "portland", label: "Portland, OR" },
  { value: "seattle", label: "Seattle, WA" },
  { value: "san-francisco", label: "San Francisco, CA" },
  { value: "new-york", label: "New York, NY" },
];

export default function FeaturedListings() {
  const [selectedCity, setSelectedCity] = useState("austin");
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
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">Loading featured businesses...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white" data-testid="featured-listings-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="featured-title">
            Featured Upcoming Businesses in {POPULAR_CITIES.find(city => city.value === selectedCity)?.label || 'Your Area'}
          </h2>
          <p className="text-xl text-slate-custom max-w-3xl mx-auto mb-8" data-testid="featured-subtitle">
            Don't miss these exciting new businesses opening in cities across the country
          </p>
          
          {/* City Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-2">
              <span className="text-sm font-medium text-gray-600 pl-2">Show in:</span>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="w-48 border-0 bg-white shadow-sm" data-testid="select-city-featured">
                  <SelectValue />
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

        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {(businesses as typeof FEATURED_BUSINESSES).slice(0, 4).map((business) => (
            <div 
              key={business.id}
              className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-shadow relative"
              data-testid={`featured-business-${business.id}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="text-5xl">{business.image}</div>
                <div className="flex items-center space-x-2">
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
              <div className="mb-4">
                <h3 className="text-xl font-bold text-dark-navy mb-2" data-testid="business-name">
                  {business.name}
                </h3>
                <p className="text-slate-custom mb-3">{business.description}</p>
                
                <div className="flex items-center text-sm text-slate-custom mb-2">
                  <MapPin size={16} className="mr-1" />
                  <span>{business.location}</span>
                </div>
                
                <div className="flex items-center text-sm text-slate-custom mb-4">
                  <Calendar size={16} className="mr-1" />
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
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-slate-custom">
                  <Heart size={16} className="mr-1" />
                  <span>{business.followers.toLocaleString()} following</span>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    data-testid="button-follow"
                  >
                    Follow
                  </Button>
                  <Button 
                    size="sm" 
                    className="bg-primary hover:bg-primary/90"
                    data-testid="button-learn-more"
                  >
                    Learn More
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
            View All Featured Businesses in {POPULAR_CITIES.find(city => city.value === selectedCity)?.label}
          </Button>
        </div>
      </div>
    </section>
  );
}