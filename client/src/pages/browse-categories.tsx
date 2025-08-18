import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

const categories = [
  {
    id: 1,
    name: "Food & Drink",
    icon: "🍔",
    count: "120+ new & coming soon",
    subcategories: ["Restaurants", "Cafes", "Bars", "Food Trucks", "Bakeries"]
  },
  {
    id: 2,
    name: "Beauty & Grooming",
    icon: "💄",
    count: "85+ new & coming soon",
    subcategories: ["Salons", "Barbershops", "Spas", "Nail Studios", "Medical Spas"]
  },
  {
    id: 3,
    name: "Health & Wellness",
    icon: "🏋️",
    count: "95+ new & coming soon",
    subcategories: ["Gyms", "Yoga Studios", "Physical Therapy", "Mental Health", "Nutrition"]
  },
  {
    id: 4,
    name: "Shopping & Retail",
    icon: "🛍️",
    count: "150+ new & coming soon",
    subcategories: ["Clothing", "Electronics", "Home Decor", "Specialty Stores", "Bookstores"]
  },
  {
    id: 5,
    name: "Services",
    icon: "🔧",
    count: "65+ new & coming soon",
    subcategories: ["Auto Repair", "Home Services", "Legal", "Financial", "Consulting"]
  },
  {
    id: 6,
    name: "Entertainment",
    icon: "🎭",
    count: "45+ new & coming soon",
    subcategories: ["Theaters", "Music Venues", "Arcades", "Escape Rooms", "Art Galleries"]
  },
  {
    id: 7,
    name: "Professional Services",
    icon: "💼",
    count: "80+ new & coming soon",
    subcategories: ["Coworking", "Business Services", "Marketing", "IT Support", "Training"]
  },
  {
    id: 8,
    name: "Education",
    icon: "📚",
    count: "30+ new & coming soon",
    subcategories: ["Tutoring", "Language Schools", "Trade Schools", "Art Classes", "Music Lessons"]
  }
];

export default function BrowseCategories() {
  return (
    <div className="min-h-screen bg-white text-slate-custom">
      <Header />
      
      {/* Hero Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="browse-categories-title">
            Browse by Category
          </h1>
          <p className="text-xl text-slate-custom mb-8" data-testid="browse-categories-subtitle">
            Discover new businesses and upcoming openings by category
          </p>
          
          {/* Search Bar */}
          <div className="max-w-md mx-auto relative">
            <Input
              type="text"
              placeholder="Search Categories and Subcategories"
              className="pl-12 pr-4 py-3 rounded-xl border-gray-200 text-lg"
              data-testid="input-category-search"
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Button 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-dark-navy hover:bg-gray-800 text-white px-6 py-2 rounded-lg"
              data-testid="button-search-categories"
            >
              Search
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16" data-testid="categories-grid-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy mb-8" data-testid="all-categories-title">
            All Categories
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="categories-grid">
            {categories.map((category) => (
              <div 
                key={category.id}
                className="bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors cursor-pointer group"
                data-testid={`category-card-${category.id}`}
              >
                <div className="text-center mb-4">
                  <div className="text-4xl mb-3" data-testid={`category-icon-${category.id}`}>
                    {category.icon}
                  </div>
                  <h3 className="text-xl font-bold text-dark-navy mb-2" data-testid={`category-name-${category.id}`}>
                    {category.name}
                  </h3>
                  <p className="text-slate-custom text-sm mb-4" data-testid={`category-count-${category.id}`}>
                    {category.count}
                  </p>
                </div>
                
                <Button 
                  variant="outline"
                  className="w-full border-gray-300 text-slate-custom hover:bg-primary-blue hover:text-white hover:border-primary-blue transition-colors"
                  data-testid={`button-view-subcategories-${category.id}`}
                >
                  View All Subcategories
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}