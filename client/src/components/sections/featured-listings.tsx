import { useQuery } from "@tanstack/react-query";
import BusinessCard from "@/components/ui/business-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Business } from "@shared/schema";

export default function FeaturedListings() {
  const { data: featuredBusinesses, isLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses", { isFeatured: true, limit: 3 }],
  });

  if (isLoading) {
    return (
      <section className="py-16 bg-gray-50" data-testid="featured-listings-loading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Skeleton className="h-10 w-96 mx-auto mb-4" />
            <Skeleton className="h-6 w-64 mx-auto" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-96 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50" data-testid="featured-listings-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-dark-navy mb-4" data-testid="featured-title">
            Featured in Atlanta: Top openings and events this month
          </h2>
          <p className="text-xl text-slate-custom" data-testid="featured-description">
            Premium visibility for businesses ready to make an impact
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="featured-grid">
          {featuredBusinesses && featuredBusinesses.length > 0 ? (
            featuredBusinesses.map((business) => (
              <BusinessCard key={business.id} business={business} isFeatured />
            ))
          ) : (
            <div className="col-span-full text-center py-12" data-testid="no-featured-message">
              <p className="text-slate-custom text-lg">No featured businesses available at the moment.</p>
              <p className="text-slate-400">Check back soon for exciting new openings!</p>
            </div>
          )}
        </div>
        
        <div className="text-center mt-8">
          <Button 
            className="bg-primary-blue hover:bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
            data-testid="button-feature-business"
          >
            Feature Your Business or Event
          </Button>
        </div>
      </div>
    </section>
  );
}
