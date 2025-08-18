import { useQuery } from "@tanstack/react-query";
import BusinessCard from "@/components/ui/business-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Business } from "@shared/schema";

export default function RecentOpenings() {
  const { data: recentBusinesses, isLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses", { isJustOpened: true, limit: 3 }],
  });

  if (isLoading) {
    return (
      <section className="py-16 bg-gray-50" data-testid="recent-openings-loading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-6 w-48" />
            </div>
            <Skeleton className="h-6 w-16" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50" data-testid="recent-openings-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-dark-navy mb-2" data-testid="recent-openings-title">
              Recently opened in Atlanta
            </h2>
            <p className="text-xl text-slate-custom" data-testid="recent-openings-description">
              New businesses and events that opened this month
            </p>
          </div>
          <a 
            href="#" 
            className="text-primary-blue hover:text-blue-600 font-semibold transition-colors"
            data-testid="link-view-all-recent"
          >
            View all
          </a>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="recent-openings-grid">
          {recentBusinesses && recentBusinesses.length > 0 ? (
            recentBusinesses.map((business) => (
              <BusinessCard key={business.id} business={business} isRecent />
            ))
          ) : (
            <div className="col-span-full text-center py-12" data-testid="no-recent-message">
              <p className="text-slate-custom text-lg">No recently opened businesses at the moment.</p>
              <p className="text-slate-400">Check back soon for exciting new openings!</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
