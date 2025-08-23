import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { HOME_PAGE_COPY, validateHomeConfig } from "@shared/home-config";

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  color: string;
}

export default function Categories() {
  const [, setLocation] = useLocation();

  // Validate configuration on component load
  if (process.env.NODE_ENV === 'development') {
    validateHomeConfig();
  }

  // Fetch categories with live counts from API
  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories']
  });

  const handleCategoryClick = (categoryId: string) => {
    setLocation(`/categories?category=${categoryId}`);
  };

  return (
    <section className="py-12 sm:py-16" data-testid="categories-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-num-black mb-3 sm:mb-4 px-2" data-testid="categories-title">
            {HOME_PAGE_COPY.categories.title}
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-num-medium-gray max-w-3xl mx-auto px-2" data-testid="categories-subtitle">
            {HOME_PAGE_COPY.categories.subtitle}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gray-100 animate-pulse rounded-2xl p-4 sm:p-6 h-32"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.slice(0, 4).map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className={`${category.color} rounded-2xl p-4 sm:p-6 text-center hover:shadow-md transition-all group border border-gray-100`}
                data-testid={`category-${category.id}`}
              >
                <div className="text-2xl sm:text-3xl lg:text-4xl mb-2 sm:mb-4">{category.icon}</div>
                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-num-black mb-1 sm:mb-2 group-hover:text-num-teal transition-colors leading-tight">
                  {category.name}
                </h3>
                <p className="text-num-medium-gray text-xs sm:text-sm mb-2 sm:mb-3">
                  {category.count} upcoming
                </p>
                <div className="flex items-center justify-center text-num-teal text-xs sm:text-sm font-medium">
                  <span>Explore</span>
                  <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* View All Categories */}
        <div className="text-center mt-12">
          <Button 
            onClick={() => setLocation('/categories')}
            className="bg-primary hover:bg-primary/90 text-white px-8 py-3 text-lg font-semibold"
            data-testid="button-view-all-categories"
          >
            {HOME_PAGE_COPY.categories.viewAllButton}
          </Button>
        </div>
      </div>
    </section>
  );
}