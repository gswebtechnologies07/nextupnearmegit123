import { useQuery } from "@tanstack/react-query";
import GoogleMap, { MapFallback } from "@/components/GoogleMap";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Business } from "@shared/schema";

export default function RecentOpenings() {
  const { data: recentBusinesses, isLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses", "recent-openings"],
    queryFn: async () => {
      const response = await fetch('/api/businesses?isJustOpened=true&limit=3');
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <section className="py-16 bg-white" data-testid="recent-openings-loading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <Skeleton className="h-10 w-80 mx-auto mb-2" />
            <Skeleton className="h-6 w-48 mx-auto mb-6" />
            <Skeleton className="h-10 w-48 mx-auto" />
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-96 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white" data-testid="recent-openings-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-dark-navy mb-2" data-testid="recent-openings-title">
            Recently Opened <span className="text-primary-blue">in Atlanta</span>
          </h2>
          <p className="text-slate-custom mb-6" data-testid="recent-openings-subtitle">
            New in Atlanta This Month
          </p>
          
          <div className="flex justify-center mb-8">
            <div className="text-center max-w-md">
              <span className="text-sm font-medium text-gray-600 block mb-2">Show in:</span>
              <div className="bg-gray-50 rounded-xl p-3">
                <Select defaultValue="atlanta">
                  <SelectTrigger className="w-48 bg-white border border-gray-200">
                    <SelectValue placeholder="Browse City" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="atlanta">Atlanta</SelectItem>
                    <SelectItem value="new-york">New York</SelectItem>
                    <SelectItem value="chicago">Chicago</SelectItem>
                    <SelectItem value="los-angeles">Los Angeles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
        
        {/* Horizontal Scrolling Container */}
        <div className="relative rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 p-6">
          <div className="flex overflow-x-auto gap-6 pb-4 scrollbar-hide" data-testid="recent-openings-grid">
            <div className="flex gap-6 min-w-max">
              {recentBusinesses && recentBusinesses.length > 0 ? (
                recentBusinesses.map((business) => (
                  <div key={business.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow min-w-[320px] flex-shrink-0" data-testid={`recent-business-card-${business.id}`}>
                {/* Map Preview for Recently Opened Businesses - Only Tier 2+ */}
                <div className="h-48 relative">
                  {(business.tier === 'tier2' || business.tier === 'tier3') && business.address && import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
                    <GoogleMap
                      address={business.address}
                      city={business.city}
                      state={business.state}
                      zipCode={business.zipCode}
                      businessName={business.name}
                      className="h-full"
                    />
                  ) : (
                    <div className="h-full bg-gray-100 flex items-center justify-center">
                      <div className="w-12 h-12 bg-gray-300 rounded flex items-center justify-center">
                        <span className="text-gray-500 text-sm">📷</span>
                      </div>
                    </div>
                  )}
                  <Badge 
                    className="absolute top-3 left-3 bg-primary-blue text-white px-3 py-1 text-sm font-semibold z-10" 
                    data-testid={`recent-badge-${business.id}`}
                  >
                    Recently Opened
                  </Badge>
                </div>
                
                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-dark-navy mb-1" data-testid={`recent-business-name-${business.id}`}>
                    {business.name}
                  </h3>
                  <p className="text-slate-custom mb-4" data-testid={`recent-business-category-${business.id}`}>
                    {business.category}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-slate-custom">
                    <div className="flex items-center" data-testid={`recent-business-location-${business.id}`}>
                      <MapPin size={16} className="mr-1" />
                      <span>{business.city}</span>
                    </div>
                    <div className="flex items-center" data-testid={`recent-business-date-${business.id}`}>
                      <Calendar size={16} className="mr-1" />
                      <span>
                        {business.openingDate ? 
                          new Date(business.openingDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) :
                          'Recently Opened'
                        }
                      </span>
                    </div>
                  </div>
                </div>
              </div>
                ))
              ) : (
                <div className="text-center py-12 min-w-[320px]" data-testid="no-recent-message">
                  <p className="text-slate-custom text-lg">No recently opened businesses at the moment.</p>
                  <p className="text-slate-400">Check back soon for exciting new openings!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
