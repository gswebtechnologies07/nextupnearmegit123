import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Calendar, Filter, Heart, Share2, Bell } from "lucide-react";
import { trackBusinessFollow, trackSearch } from "@/lib/analytics";
import CitySearch from "@/components/ui/city-search";
import ScrollToTop from "@/components/ui/scroll-to-top";

// Mock search results
const MOCK_RESULTS = [
  {
    id: "1",
    name: "The Coffee Lab",
    category: "Coffee Store",
    location: "Downtown Austin, TX",
    opening: "March 2025",
    image: "☕",
    description: "Artisanal coffee roasting with locally sourced beans and cozy workspace.",
    tags: ["Coffee", "Wi-Fi", "Local Roasting"],
    tier: "featured"
  },
  {
    id: "2",
    name: "Verde Fitness Studio",
    category: "Fitness",
    location: "East Austin, TX",
    opening: "April 2025",
    image: "🏋️",
    description: "Eco-friendly fitness studio with sustainable equipment and outdoor classes.",
    tags: ["Yoga", "HIIT", "Sustainable"],
    tier: "enhanced"
  },
  {
    id: "3",
    name: "Sakura Ramen Bar",
    category: "Restaurant",
    location: "South Austin, TX",
    opening: "May 2025",
    image: "🍜",
    description: "Authentic Japanese ramen with house-made noodles and broths.",
    tags: ["Ramen", "Japanese", "Authentic"],
    tier: "basic"
  }
];

export default function SearchPage() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/search");
  const [selectedCity, setSelectedCity] = useState("");
  const [results, setResults] = useState(MOCK_RESULTS);

  const handleCitySelect = (city: { name: string; state: string; country: string }) => {
    setSelectedCity(`${city.name}, ${city.state}`);
    // In a real app, this would trigger a search
    console.log("Searching in:", city);
  };

  const handleBackToHome = () => {
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Arrow Only - positioned at top on mobile */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="relative flex items-center justify-center">
            <Button
              variant="ghost"
              onClick={handleBackToHome}
              className="absolute left-0 p-2 text-gray-600 hover:text-gray-800"
              data-testid="button-back-home"
            >
              <ArrowLeft size={20} />
            </Button>
            <h1 className="text-xl font-semibold text-gray-900">Search Results</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <CitySearch
            onCitySelect={handleCitySelect}
            placeholder="Search for businesses in your city..."
            className="max-w-2xl mx-auto"
          />
          {selectedCity && (
            <p className="text-center text-gray-600 mt-2">
              Showing results for: <span className="font-medium">{selectedCity}</span>
            </p>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Filter size={16} />
            Filters
          </Button>
          <div className="flex gap-2">
            <Badge variant="outline">All Categories</Badge>
            <Badge variant="outline">Opening Soon</Badge>
            <Badge variant="outline">Featured</Badge>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto px-4">
          {results.map((business) => (
            <div
              key={business.id}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-200"
              data-testid={`search-result-${business.id}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="text-4xl">{business.image}</div>
                <div className="flex gap-1">
                  {business.tier === "featured" && (
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                      Featured
                    </Badge>
                  )}
                  {business.tier === "enhanced" && (
                    <Badge className="bg-accent/10 text-accent hover:bg-accent/20">
                      Enhanced
                    </Badge>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="mb-4">
                <h3 className="text-xl font-bold text-dark-navy mb-2">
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
                {business.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="text-xs"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Action Icons */}
              <div className="flex items-center justify-center gap-4 pt-3 border-t border-gray-100">
                <Heart 
                  size={16} 
                  className="text-gray-400 hover:text-red-500 cursor-pointer transition-colors" 
                  onClick={() => trackBusinessFollow(business.id, business.name)}
                />
                <Share2 
                  size={16} 
                  className="text-gray-400 hover:text-blue-500 cursor-pointer transition-colors" 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    console.log('Share clicked for', business.name);
                  }}
                />
                <Bell 
                  size={16} 
                  className="text-gray-400 hover:text-green-500 cursor-pointer transition-colors" 
                  onClick={() => console.log('Notify clicked for', business.name)}
                />
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {results.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-600 mb-6">
              Try searching for a different city or category
            </p>
            <Button onClick={handleBackToHome}>
              Back to Home
            </Button>
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-12 text-center bg-white rounded-2xl p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-dark-navy mb-4">
            Don't see your business listed?
          </h3>
          <p className="text-slate-custom mb-6">
            Join thousands of businesses getting discovered before they launch
          </p>
          <Button
            onClick={() => setLocation('/list-business')}
            className="bg-primary hover:bg-primary/90 text-white px-8 py-3 text-lg font-semibold"
            data-testid="button-list-your-business"
          >
            <span className="sm:hidden">List Free</span>
            <span className="hidden sm:inline">List Your Business for Free</span>
          </Button>
        </div>
      </div>
      <ScrollToTop />
    </div>
  );
}