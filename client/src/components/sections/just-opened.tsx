import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, ExternalLink, ChevronDown } from "lucide-react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useState } from "react";
import { useLocation } from "wouter";

const RECENTLY_OPENED = [
  {
    id: 1,
    name: "The Coffee Lab",
    category: "Coffee Shop",
    location: "Downtown Portland, OR",
    openedDate: "January 2025",
    image: "☕",
    description: "Artisanal coffee roasting with locally sourced beans and cozy workspace.",
    tags: ["Coffee", "Wi-Fi", "Local Roasting"],
    isNew: true
  },
  {
    id: 2,
    name: "Verde Fitness Studio",
    category: "Fitness",
    location: "Austin, TX",
    openedDate: "December 2024",
    image: "🏋️",
    description: "Eco-friendly fitness studio with sustainable equipment and outdoor classes.",
    tags: ["Yoga", "HIIT", "Sustainable"],
    isNew: false
  },
  {
    id: 3,
    name: "Craft & Co. Brewing",
    category: "Brewery",
    location: "Denver, CO", 
    openedDate: "January 2025",
    image: "🍺",
    description: "Community-focused craft brewery with rotating taps and food trucks.",
    tags: ["Craft Beer", "Food Trucks", "Live Music"],
    isNew: true
  },
  {
    id: 4,
    name: "Luna's Bookshop Café",
    category: "Bookstore & Café",
    location: "Seattle, WA",
    openedDate: "December 2024",
    image: "📚",
    description: "Independent bookstore with specialty coffee and reading nooks.",
    tags: ["Books", "Coffee", "Events"],
    isNew: false
  },
  {
    id: 5,
    name: "Sakura Ramen Bar",
    category: "Restaurant",
    location: "San Francisco, CA",
    openedDate: "January 2025",
    image: "🍜",
    description: "Authentic Japanese ramen with house-made noodles and broths.",
    tags: ["Ramen", "Japanese", "Authentic"],
    isNew: true
  },
  {
    id: 6,
    name: "Threads Vintage Market",
    category: "Retail",
    location: "Brooklyn, NY",
    openedDate: "December 2024",
    image: "👕",
    description: "Curated vintage clothing and accessories from local collectors.",
    tags: ["Vintage", "Sustainable", "Local"],
    isNew: false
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

export default function JustOpened() {
  const [selectedCity, setSelectedCity] = useState("austin");
  const [, setLocation] = useLocation();

  const handleViewAll = () => {
    setLocation(`/city/${selectedCity}?filter=just-opened`);
  };

  return (
    <section className="py-16" data-testid="just-opened-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="just-opened-title">
            Just Opened This Month in {POPULAR_CITIES.find(city => city.value === selectedCity)?.label || 'Your Area'}
          </h2>
          <p className="text-xl text-slate-custom max-w-3xl mx-auto mb-8" data-testid="just-opened-subtitle">
            Check out these exciting new businesses that recently opened their doors
          </p>
          
          {/* City Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-2">
              <span className="text-sm font-medium text-gray-600 pl-2">Show in:</span>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="w-48 border-0 bg-white shadow-sm" data-testid="select-city-just-opened">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {RECENTLY_OPENED.slice(0, 4).map((business) => (
            <div 
              key={business.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
              data-testid={`just-opened-business-${business.id}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="text-3xl sm:text-4xl lg:text-5xl">{business.image}</div>
                {business.isNew && (
                  <Badge className="bg-primary/10 text-primary hover:bg-primary/20" data-testid="new-badge">
                    New!
                  </Badge>
                )}
              </div>

              {/* Content */}
              <div className="mb-3 sm:mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-num-black mb-2" data-testid="business-name">
                  {business.name}
                </h3>
                <p className="text-sm sm:text-base text-num-medium-gray mb-3 leading-relaxed">{business.description}</p>
                
                <div className="flex items-center text-xs sm:text-sm text-num-medium-gray mb-2">
                  <MapPin size={14} className="mr-1" />
                  <span>{business.location}</span>
                </div>
                
                <div className="flex items-center text-xs sm:text-sm text-num-medium-gray mb-3 sm:mb-4">
                  <Calendar size={14} className="mr-1" />
                  <span>Opened {business.openedDate}</span>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4">
                {business.tags.map((tag, index) => (
                  <Badge 
                    key={index}
                    variant="outline" 
                    className="text-xs px-2 py-1"
                    data-testid={`tag-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  className="flex-1 bg-num-teal hover:bg-num-dark-teal text-white text-xs sm:text-sm px-3 py-2"
                  data-testid="button-learn-more"
                >
                  Learn More
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="flex items-center text-xs sm:text-sm px-3 py-2"
                  data-testid="button-visit-website"
                >
                  <ExternalLink size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Button 
            variant="outline" 
            onClick={handleViewAll}
            className="px-8 py-3 text-lg font-semibold border-2"
            data-testid="button-view-all-opened"
          >
            View All Recently Opened in {POPULAR_CITIES.find(city => city.value === selectedCity)?.label}
          </Button>
        </div>
      </div>
    </section>
  );
}