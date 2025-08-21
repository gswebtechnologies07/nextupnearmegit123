import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, MapPin, Calendar, Filter, Search } from "lucide-react";
import CitySearch from "@/components/ui/city-search";

const SEARCH_RESULTS = [
  {
    id: 1,
    name: "Sunset Coffee Roasters",
    category: "Coffee Store",
    address: "1234 Main Street, Austin, TX 78701",
    opening: "March 2025",
    image: "☕",
    description: "Artisanal coffee roasting with a focus on single-origin beans and community gatherings.",
    tags: ["Coffee", "Local", "Community"],
    tier: "featured"
  },
  {
    id: 2,
    name: "Green Leaf Wellness",
    category: "Fitness Studio",
    address: "567 Oak Avenue, Austin, TX 78704",
    opening: "February 2025",
    image: "🧘",
    description: "Holistic wellness center offering yoga, meditation, and wellness workshops.",
    tags: ["Yoga", "Wellness", "Meditation"],
    tier: "enhanced"
  },
  {
    id: 3,
    name: "Austin Taco Co.",
    category: "Restaurant",
    address: "890 Congress Ave, Austin, TX 78701",
    opening: "April 2025",
    image: "🌮",
    description: "Authentic Texas tacos with locally sourced ingredients and creative flavors.",
    tags: ["Tacos", "Local", "Texas"],
    tier: "basic"
  }
];

export default function CitySearchPage() {
  const [, setLocation] = useLocation();
  const searchParams = useSearch();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState("opening-date");

  const urlParams = new URLSearchParams(searchParams);
  const cityFromUrl = urlParams.get('city') || '';
  const [selectedCity, setSelectedCity] = useState(cityFromUrl);

  const handleCitySelect = (city: { name: string; state: string; country: string }) => {
    const cityDisplay = city.state ? `${city.name}, ${city.state}` : city.name;
    setSelectedCity(cityDisplay);
    
    // Update URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set('city', cityDisplay);
    setLocation(`/search?${newParams.toString()}`);
  };

  const filteredResults = SEARCH_RESULTS.filter(business => {
    const matchesSearch = !searchTerm || 
      business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = !categoryFilter || categoryFilter === "all" || business.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-white text-slate-custom">
      <Header />
      
      {/* Back Button */}
      <div className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            className="flex items-center space-x-2 text-slate-custom hover:text-primary"
            data-testid="button-back-home"
          >
            <ArrowLeft size={20} />
            <span>Back to Home</span>
          </Button>
        </div>
      </div>

      {/* Search Header */}
      <section className="py-12 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="search-title">
            Discover What's Coming to Your City
          </h1>
          {selectedCity && (
            <p className="text-xl text-slate-custom mb-6" data-testid="search-subtitle">
              Showing results for <span className="font-semibold text-primary">{selectedCity}</span>
            </p>
          )}
          
          {/* City Search */}
          <div className="max-w-2xl mx-auto">
            <CitySearch
              onCitySelect={handleCitySelect}
              placeholder="Enter city or ZIP code (e.g., Brooklyn or 10001)"
              buttonText="Search"
              className="w-full"
            />
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <Input
                placeholder="Search businesses, categories, or keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-term"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-category-filter">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Coffee Store">Coffee Store</SelectItem>
                <SelectItem value="Restaurant">Restaurant</SelectItem>
                <SelectItem value="Fitness Studio">Fitness Studio</SelectItem>
                <SelectItem value="Retail">Retail</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-sort-by">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="opening-date">Opening Date</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="newest">Recently Added</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Active Filters */}
          {(selectedCity || categoryFilter || searchTerm) && (
            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-slate-custom">Active filters:</span>
              {selectedCity && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <MapPin size={12} />
                  {selectedCity}
                  <button 
                    onClick={() => setSelectedCity("")}
                    className="ml-1 hover:text-primary"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {categoryFilter && (
                <Badge variant="outline" className="flex items-center gap-1">
                  {categoryFilter}
                  <button 
                    onClick={() => setCategoryFilter("")}
                    className="ml-1 hover:text-primary"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {searchTerm && (
                <Badge variant="outline" className="flex items-center gap-1">
                  "{searchTerm}"
                  <button 
                    onClick={() => setSearchTerm("")}
                    className="ml-1 hover:text-primary"
                  >
                    ×
                  </button>
                </Badge>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Results */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-dark-navy mb-2" data-testid="results-title">
              {filteredResults.length} businesses found
            </h2>
            <p className="text-slate-custom">
              Upcoming businesses and events in {selectedCity || 'your area'}
            </p>
          </div>

          <div className="space-y-6">
            {filteredResults.map((business) => (
              <div 
                key={business.id}
                className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-shadow"
                data-testid={`search-result-${business.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="text-4xl flex-shrink-0">{business.image}</div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-dark-navy" data-testid="business-name">
                          {business.name}
                        </h3>
                        {business.tier === 'featured' && (
                          <Badge className="bg-primary/10 text-primary">Featured</Badge>
                        )}
                        {business.tier === 'enhanced' && (
                          <Badge className="bg-accent/10 text-accent">Enhanced</Badge>
                        )}
                      </div>
                      
                      <p className="text-slate-custom mb-3">{business.description}</p>
                      
                      <div className="flex items-center text-sm text-slate-custom mb-2">
                        <MapPin size={16} className="mr-1" />
                        <span>{business.address}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-slate-custom mb-4">
                        <Calendar size={16} className="mr-1" />
                        <span>Opening {business.opening}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {business.tags.map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button size="sm" variant="outline">
                      Follow
                    </Button>
                    <Button size="sm" className="bg-primary hover:bg-primary/90">
                      Learn More
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredResults.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-dark-navy mb-4">No businesses found</h3>
              <p className="text-slate-custom mb-6">
                Try adjusting your search terms or browse all categories
              </p>
              <Button 
                onClick={() => setLocation('/browse-categories')}
                className="bg-primary hover:bg-primary/90"
              >
                Browse All Categories
              </Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}