import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Building, 
  ExternalLink, 
  Eye, 
  Users, 
  TrendingUp, 
  MapPin,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  BarChart3,
  Globe
} from "lucide-react";

interface BusinessLandingStats {
  totalBusinesses: number;
  totalSubscribers: number;
  totalCities: number;
  use_live_data: boolean;
  static_businesses_count: number;
  static_subscribers_count: number;
  static_cities_count: number;
}

export default function BusinessLandingManagement() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState<BusinessLandingStats>({
    totalBusinesses: 0,
    totalSubscribers: 0,
    totalCities: 0,
    use_live_data: true,
    static_businesses_count: 180,
    static_subscribers_count: 800,
    static_cities_count: 150
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current business landing settings
  const { data: settings, isLoading } = useQuery<BusinessLandingStats>({
    queryKey: ['/api/admin/business-landing-settings'],
    queryFn: async () => {
      const response = await fetch('/api/admin/business-landing-settings');
      if (!response.ok) {
        throw new Error('Failed to fetch business landing settings');
      }
      return response.json();
    }
  });

  // Fetch live stats for comparison
  const { data: liveStats } = useQuery({
    queryKey: ['/api/admin/business-landing-live-stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/business-landing-live-stats');
      if (!response.ok) {
        throw new Error('Failed to fetch live stats');
      }
      return response.json();
    }
  });

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: BusinessLandingStats) => {
      setIsUpdating(true);
      const response = await apiRequest('/api/admin/business-landing-settings', 'PUT', data);
      if (!response.ok) {
        throw new Error('Failed to update settings');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Settings Updated",
        description: "Business landing page settings have been updated successfully.",
        variant: "default"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/business-landing-settings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/newsletter-stats'] });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update settings. Please try again.",
        variant: "destructive"
      });
    },
    onSettled: () => {
      setIsUpdating(false);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettingsMutation.mutate(formData);
  };

  const handleToggleLiveData = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      use_live_data: checked
    }));
  };

  const handleStaticCountChange = (field: keyof BusinessLandingStats, value: string) => {
    const numValue = parseInt(value) || 0;
    setFormData(prev => ({
      ...prev,
      [field]: numValue
    }));
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Loading business landing settings...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Building className="w-6 h-6" />
            Business Landing Page Management
          </h2>
          <p className="text-gray-600 mt-1">
            Configure stats and settings for the business-facing landing page at /business-landing
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => window.open('/business-landing', '_blank')}
          className="flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          View Landing Page
        </Button>
      </div>

      {/* Current Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Businesses</p>
                <p className="text-2xl font-bold text-teal-600">
                  {formData.use_live_data 
                    ? (liveStats?.totalBusinesses?.toLocaleString() || '0') 
                    : formData.static_businesses_count.toLocaleString()
                  }+
                </p>
              </div>
              <Building className="w-8 h-8 text-teal-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Newsletter Subscribers</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formData.use_live_data 
                    ? (liveStats?.totalSubscribers?.toLocaleString() || '0') 
                    : formData.static_subscribers_count.toLocaleString()
                  }+
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cities Served</p>
                <p className="text-2xl font-bold text-green-600">
                  {formData.use_live_data 
                    ? (liveStats?.totalCities || '0') 
                    : formData.static_cities_count
                  }+
                </p>
              </div>
              <MapPin className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Settings Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Statistics Configuration
          </CardTitle>
          <CardDescription>
            Configure how statistics are displayed on the business landing page
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Live Data Toggle */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="use-live-data" className="text-base font-medium">
                    Use Live Database Stats
                  </Label>
                  <p className="text-sm text-gray-600">
                    When enabled, displays real-time data from your database. When disabled, uses custom marketing numbers below.
                  </p>
                </div>
                <Switch
                  id="use-live-data"
                  checked={formData.use_live_data}
                  onCheckedChange={handleToggleLiveData}
                />
              </div>
              
              {formData.use_live_data ? (
                <Alert>
                  <CheckCircle className="w-4 h-4" />
                  <AlertDescription>
                    Currently displaying live statistics from your database. The landing page will update automatically as your platform grows.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>
                    Currently displaying custom marketing numbers. Update the values below to change what visitors see on the landing page.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <Separator />

            {/* Static Numbers Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Custom Marketing Numbers</h3>
              <p className="text-sm text-gray-600">
                These numbers are only used when "Use Live Database Stats" is disabled.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="static-businesses">Total Businesses Listed</Label>
                  <Input
                    id="static-businesses"
                    type="number"
                    value={formData.static_businesses_count}
                    onChange={(e) => handleStaticCountChange('static_businesses_count', e.target.value)}
                    disabled={formData.use_live_data}
                    min="0"
                  />
                  <p className="text-xs text-gray-500">Displayed as: "{formData.static_businesses_count.toLocaleString()}+ New businesses listed already"</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="static-subscribers">Newsletter Subscribers</Label>
                  <Input
                    id="static-subscribers"
                    type="number"
                    value={formData.static_subscribers_count}
                    onChange={(e) => handleStaticCountChange('static_subscribers_count', e.target.value)}
                    disabled={formData.use_live_data}
                    min="0"
                  />
                  <p className="text-xs text-gray-500">Displayed as: "{formData.static_subscribers_count.toLocaleString()}+ Customers subscribed for local updates"</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="static-cities">Cities Served</Label>
                  <Input
                    id="static-cities"
                    type="number"
                    value={formData.static_cities_count}
                    onChange={(e) => handleStaticCountChange('static_cities_count', e.target.value)}
                    disabled={formData.use_live_data}
                    min="0"
                  />
                  <p className="text-xs text-gray-500">Displayed as: "{formData.static_cities_count}+ Cities and growing fast"</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Live Stats Comparison */}
            {liveStats && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Current Live Statistics
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Businesses in Database</p>
                    <p className="text-xl font-semibold text-teal-600">
                      {liveStats.totalBusinesses?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Active Subscribers</p>
                    <p className="text-xl font-semibold text-blue-600">
                      {liveStats.totalSubscribers?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Cities with Listings</p>
                    <p className="text-xl font-semibold text-green-600">
                      {liveStats.totalCities || '0'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isUpdating}
                className="flex items-center gap-2"
              >
                {isUpdating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                {isUpdating ? 'Updating...' : 'Update Settings'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Landing Page Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Landing Page Preview
          </CardTitle>
          <CardDescription>
            How statistics appear on the business landing page
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-6 bg-gradient-to-br from-teal-50 to-blue-50">
            <h3 className="text-xl font-bold text-center mb-6">
              Join the Growing Community of Smart Business Owners
            </h3>
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-teal-600 mb-2">
                  {formData.use_live_data 
                    ? (liveStats?.totalBusinesses?.toLocaleString() || '180') 
                    : formData.static_businesses_count.toLocaleString()
                  }+
                </div>
                <div className="text-sm text-gray-600">New businesses listed already</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600 mb-2">
                  {formData.use_live_data 
                    ? (liveStats?.totalSubscribers?.toLocaleString() || '800') 
                    : formData.static_subscribers_count.toLocaleString()
                  }+
                </div>
                <div className="text-sm text-gray-600">Customers subscribed for local updates</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600 mb-2">
                  {formData.use_live_data 
                    ? (liveStats?.totalCities || '150') 
                    : formData.static_cities_count
                  }+
                </div>
                <div className="text-sm text-gray-600">Cities and growing fast</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}