import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Search, Filter } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import CitySearch from "@/components/ui/city-search";

const CATEGORIES = [
  { id: 'restaurants', name: 'Restaurants', icon: '🍕', count: 245 },
  { id: 'retail', name: 'Retail & Shopping', icon: '🛍️', count: 189 },
  { id: 'services', name: 'Services', icon: '✂️', count: 134 },
  { id: 'fitness', name: 'Fitness & Wellness', icon: '💪', count: 98 },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', count: 76 },
  { id: 'automotive', name: 'Automotive', icon: '🚗', count: 45 },
  { id: 'health', name: 'Healthcare', icon: '🏥', count: 67 },
  { id: 'professional', name: 'Professional Services', icon: '💼', count: 112 },
];

const FEATURED_BUSINESSES = [
  {
    id: 1,
    name: "Artisan Coffee Roasters",
    category: "Restaurants",
    city: "Austin, TX",
    opening: "March 2025",
    image: "☕",
    description: "Locally sourced, small-batch coffee roasting with a community focus."
  },
  {
    id: 2,
    name: "Vintage Threads Boutique",
    category: "Retail & Shopping", 
    city: "Portland, OR",
    opening: "February 2025",
    image: "👗",
    description: "Curated vintage and sustainable fashion for the modern wardrobe."
  },
  {
    id: 3,
    name: "TechFit Gym",
    category: "Fitness & Wellness",
    city: "San Francisco, CA", 
    opening: "April 2025",
    image: "🏋️",
    description: "High-tech fitness experience with AI-powered personal training."
  }
];

export default function BrowseCategories() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const handleCategoryClick = (categoryId: string) => {
    // TODO: Navigate to category-specific page
    console.log(`Navigate to category: ${categoryId}`);
  };

  const handleCitySelect = (city: { name: string; state: string; country: string }) => {
    const cityDisplay = city.state ? `${city.name}, ${city.state}` : city.name;
    setSelectedCity(cityDisplay);
  };

  const filteredCategories = CATEGORIES.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-dark-navy mb-6" data-testid="browse-title">
            Browse by Category
          </h1>
          <p className="text-xl text-slate-custom mb-8" data-testid="browse-subtitle">
            Discover upcoming businesses and events organized by what matters to you.
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <Input
                placeholder="Search categories or business types..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-category-search"
              />
            </div>
            <div className="flex-1 max-w-md">
              <CitySearch
                onCitySelect={handleCitySelect}
                placeholder="Filter by city"
                showButton={false}
                className="w-full"
              />
            </div>
            <Button variant="outline" className="flex items-center space-x-2">
              <Filter size={20} />
              <span>More Filters</span>
            </Button>
          </div>
          {selectedCity && (
            <div className="mt-4 text-sm text-slate-custom">
              Showing results for <span className="font-semibold">{selectedCity}</span>
              <button 
                onClick={() => setSelectedCity("")}
                className="ml-2 text-primary hover:underline"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy mb-8" data-testid="categories-title">
            All Categories
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className="bg-white border border-gray-200 rounded-xl p-6 hover:border-primary/50 hover:shadow-md transition-all group"
                data-testid={`category-${category.id}`}
              >
                <div className="text-4xl mb-4">{category.icon}</div>
                <h3 className="text-lg font-bold text-dark-navy mb-2 group-hover:text-primary">
                  {category.name}
                </h3>
                <p className="text-slate-custom">
                  {category.count} upcoming
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy mb-8" data-testid="featured-title">
            Featured Upcoming Businesses
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {FEATURED_BUSINESSES.map((business) => (
              <div 
                key={business.id}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
                data-testid={`featured-business-${business.id}`}
              >
                <div className="text-6xl mb-4 text-center">{business.image}</div>
                <h3 className="text-xl font-bold text-dark-navy mb-2">{business.name}</h3>
                <div className="flex items-center space-x-2 text-sm text-slate-custom mb-2">
                  <span>{business.category}</span>
                  <span>•</span>
                  <span>{business.city}</span>
                </div>
                <p className="text-slate-custom mb-4">{business.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-primary">
                    Opening {business.opening}
                  </span>
                  <Button size="sm" variant="outline">
                    Follow
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-dark-navy mb-6">
            Don't See Your Category?
          </h2>
          <p className="text-xl text-slate-custom mb-8">
            We're always adding new categories and businesses. Suggest a category or list your business with us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-primary hover:bg-primary/90">
              Suggest Category
            </Button>
            <Button 
              variant="outline"
              onClick={() => setLocation('/list-business')}
            >
              List Your Business
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}