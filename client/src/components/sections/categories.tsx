import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

const CATEGORIES = [
  { id: 'restaurants', name: 'Restaurants', icon: '🍕', count: 245, color: 'bg-red-50 hover:bg-red-100' },
  { id: 'retail', name: 'Retail & Shopping', icon: '🛍️', count: 189, color: 'bg-purple-50 hover:bg-purple-100' },
  { id: 'services', name: 'Services', icon: '✂️', count: 134, color: 'bg-blue-50 hover:bg-blue-100' },
  { id: 'fitness', name: 'Fitness & Wellness', icon: '💪', count: 98, color: 'bg-green-50 hover:bg-green-100' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', count: 76, color: 'bg-yellow-50 hover:bg-yellow-100' },
  { id: 'automotive', name: 'Automotive', icon: '🚗', count: 45, color: 'bg-gray-50 hover:bg-gray-100' },
  { id: 'health', name: 'Healthcare', icon: '🏥', count: 67, color: 'bg-teal-50 hover:bg-teal-100' },
  { id: 'professional', name: 'Professional Services', icon: '💼', count: 112, color: 'bg-indigo-50 hover:bg-indigo-100' },
];

export default function Categories() {
  const [, setLocation] = useLocation();

  const handleCategoryClick = (categoryId: string) => {
    setLocation(`/browse-categories?category=${categoryId}`);
  };

  return (
    <section className="py-16 bg-gray-50" data-testid="categories-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="categories-title">
            Explore by Category
          </h2>
          <p className="text-xl text-slate-custom max-w-3xl mx-auto" data-testid="categories-subtitle">
            Find exactly what you're looking for in your city
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`${category.color} rounded-2xl p-6 text-center hover:shadow-md transition-all group border border-gray-100`}
              data-testid={`category-${category.id}`}
            >
              <div className="text-4xl mb-4">{category.icon}</div>
              <h3 className="text-lg font-bold text-dark-navy mb-2 group-hover:text-primary transition-colors">
                {category.name}
              </h3>
              <p className="text-slate-custom text-sm mb-3">
                {category.count} upcoming
              </p>
              <div className="flex items-center justify-center text-primary text-sm font-medium">
                <span>Explore</span>
                <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>

        {/* View All Categories */}
        <div className="text-center mt-12">
          <Button 
            onClick={() => setLocation('/browse-categories')}
            className="bg-primary hover:bg-primary/90 text-white px-8 py-3 text-lg font-semibold"
            data-testid="button-view-all-categories"
          >
            View All Categories
          </Button>
        </div>
      </div>
    </section>
  );
}