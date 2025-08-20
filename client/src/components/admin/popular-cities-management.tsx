import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Star, ChevronUp, ChevronDown, Eye, EyeOff, Building2 } from 'lucide-react';
import type { City } from '@shared/schema';

export default function CitiesManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch popular cities
  const { data: popularCities = [], isLoading: popularLoading } = useQuery<City[]>({
    queryKey: ['/api/admin/popular-cities'],
  });

  // Fetch all cities
  const { data: allCities = [], isLoading: allLoading } = useQuery<City[]>({
    queryKey: ['/api/admin/all-cities'],
  });

  // Toggle popular status mutation
  const togglePopularMutation = useMutation({
    mutationFn: async ({ cityId, isPopular }: { cityId: string; isPopular: boolean }) => {
      return await apiRequest('POST', '/api/admin/popular-cities/toggle', { cityId, isPopular });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/popular-cities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-cities'] });
      toast({
        title: "Success",
        description: "City popular status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update city status",
        variant: "destructive",
      });
    },
  });

  // Reorder popular cities mutation
  const reorderMutation = useMutation({
    mutationFn: async (cityIds: string[]) => {
      return await apiRequest('POST', '/api/admin/popular-cities/reorder', { cityIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/popular-cities'] });
      toast({
        title: "Success",
        description: "Popular cities reordered successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reorder cities",
        variant: "destructive",
      });
    },
  });

  // Seed cities mutation
  const seedCitiesMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/admin/seed-cities', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-cities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/popular-cities'] });
      toast({
        title: "Cities Added",
        description: "Initial cities have been added to your system",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",  
        description: error.message || "Failed to add cities",
        variant: "destructive",
      });
    },
  });

  const handleTogglePopular = (cityId: string, isCurrentlyPopular: boolean) => {
    togglePopularMutation.mutate({ cityId, isPopular: !isCurrentlyPopular });
  };

  const moveCity = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...popularCities];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    
    [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
    
    const cityIds = newOrder.map((city) => city.id);
    reorderMutation.mutate(cityIds);
  };

  if (popularLoading || allLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
      </div>
    );
  }

  // Separate popular and non-popular cities
  const nonPopularCities = allCities.filter((city) => !city.isPopular);

  return (
    <div className="space-y-6" data-testid="popular-cities-management">
      {/* Current Popular Cities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Popular Cities ({popularCities.length})
          </CardTitle>
          <CardDescription>
            These cities appear on your home page. You currently have {popularCities.length} popular cities.
            For your Atlanta launch, you should have only 1 popular city.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {popularCities.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No popular cities selected. Choose cities from the list below.
            </p>
          ) : (
            <div className="space-y-3">
              {popularCities.map((city: City, index: number) => (
                <div
                  key={city.id}
                  className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
                  data-testid={`popular-city-${city.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{index + 1}</Badge>
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <div>
                      <h4 className="font-medium">{city.name}</h4>
                      {city.state && <p className="text-sm text-gray-500">{city.state}</p>}
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">Popular</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => moveCity(index, 'up')}
                      disabled={index === 0 || reorderMutation.isPending}
                      data-testid={`move-up-${city.id}`}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => moveCity(index, 'down')}
                      disabled={index === popularCities.length - 1 || reorderMutation.isPending}
                      data-testid={`move-down-${city.id}`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTogglePopular(city.id, true)}
                      disabled={togglePopularMutation.isPending}
                      data-testid={`remove-popular-${city.id}`}
                    >
                      <EyeOff className="w-4 h-4" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Cities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-gray-500" />
            Available Cities ({nonPopularCities.length})
          </CardTitle>
          <CardDescription>
            All cities in your system. Click "Make Popular" to add them to your home page.
          </CardDescription>
          {allCities.length === 0 && (
            <div className="mt-4">
              <Button
                onClick={() => seedCitiesMutation.mutate()}
                disabled={seedCitiesMutation.isPending}
                data-testid="seed-cities-button"
                className="bg-teal-600 hover:bg-teal-700"
              >
                {seedCitiesMutation.isPending ? 'Adding Cities...' : 'Add Initial Cities'}
              </Button>
              <p className="text-sm text-gray-600 mt-2">
                This will add Atlanta, Austin, Denver, Portland, Seattle, San Francisco, and New York to get you started.
              </p>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {nonPopularCities.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              All cities are currently marked as popular.
            </p>
          ) : (
            <div className="grid gap-3">
              {nonPopularCities.map((city: City) => (
                <div
                  key={city.id}
                  className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg"
                  data-testid={`available-city-${city.id}`}
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <div>
                      <h4 className="font-medium">{city.name}</h4>
                      {city.state && <p className="text-sm text-gray-500">{city.state}</p>}
                    </div>
                    {city.isLaunched && (
                      <Badge className="bg-green-100 text-green-800">Launched</Badge>
                    )}
                    {city.isActive && (
                      <Badge className="bg-blue-100 text-blue-800">Active</Badge>
                    )}
                    {city.businessCount && city.businessCount > 0 && (
                      <Badge variant="outline">{city.businessCount} businesses</Badge>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTogglePopular(city.id, false)}
                    disabled={togglePopularMutation.isPending}
                    data-testid={`make-popular-${city.id}`}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Make Popular
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending City Approvals - Organic Onboarding */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Building2 className="w-5 h-5" />
            Organic City Launch Pipeline
          </CardTitle>
          <CardDescription className="text-blue-700">
            Cities are automatically added when businesses submit from new locations. Approve cities here to launch them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="text-sm text-blue-700">
              <p><strong>How It Works:</strong></p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Business owners submit listings from new cities</li>
                <li>Cities are automatically created and appear here for approval</li>
                <li>Once approved, you can make them "popular" to feature on homepage</li>
                <li>This creates organic growth based on real business demand</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Atlanta Launch Tip */}
      {popularCities.length > 1 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">🚀 Atlanta Launch Tip</CardTitle>
            <CardDescription className="text-orange-700">
              For your Atlanta launch strategy, you should have only 1 popular city selected. 
              You currently have {popularCities.length} popular cities. Consider removing 
              {popularCities.length - 1} cities temporarily for your focused launch.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}