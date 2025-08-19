import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Share2, ChevronDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useLocation } from "wouter";
import { POPULAR_CITIES, DEFAULT_CITY, HOME_PAGE_COPY } from "@shared/home-config";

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
    tier: "tier2"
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
    tier: "tier2"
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
    tier: "tier2"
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
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [, setLocation] = useLocation();

  const handleShare = (business: typeof RECENTLY_OPENED[0]) => {
    const shareData = {
      title: `${business.name} - Recently Opened`,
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

  // Filter businesses by selected city
  const filteredBusinesses = RECENTLY_OPENED.filter(business => 
    selectedCity === 'all' || business.city.toLowerCase() === selectedCity.toLowerCase()
  );

  // Debug logging
  console.log('Just Opened Debug:');
  console.log('Selected city:', selectedCity);
  console.log('Available businesses:', RECENTLY_OPENED.map(b => ({ name: b.name, city: b.city })));
  console.log('Filtered businesses:', filteredBusinesses.map(b => ({ name: b.name, city: b.city })));
  console.log('Filtered count:', filteredBusinesses.length);
  console.log('First filtered business:', filteredBusinesses[0]);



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
            {HOME_PAGE_COPY.justOpened.title.replace('{city}', POPULAR_CITIES.find(city => city.value === selectedCity)?.label || 'Your Area')}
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

        {/* Debug Info */}
        {filteredBusinesses.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No recently opened businesses found in {POPULAR_CITIES.find(city => city.value === selectedCity)?.label}.</p>
            <p className="text-sm text-gray-400 mt-2">Selected: {selectedCity} | Available cities: {RECENTLY_OPENED.map(b => b.city).join(', ')}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {filteredBusinesses.length > 0 && filteredBusinesses.slice(0, 4).map((business) => (
            <div 
              key={business.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
              data-testid={`just-opened-business-${business.id}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="text-3xl sm:text-4xl lg:text-5xl">{business.image}</div>
                {business.isJustOpened && (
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
                  onClick={() => setLocation(`/business/${business.id}`)}
                >
                  Learn More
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
{HOME_PAGE_COPY.justOpened.viewAllButton} in {POPULAR_CITIES.find(city => city.value === selectedCity)?.label}
          </Button>
        </div>
      </div>
    </section>
  );
}