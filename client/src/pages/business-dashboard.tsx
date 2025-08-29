import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  Eye, 
  MousePointer, 
  Users, 
  TrendingUp, 
  LogOut, 
  Bell,
  ArrowLeft,
  Star,
  Camera
} from "lucide-react";

interface Business {
  id: string;
  name: string;
  email: string;
  tier: string;
  category?: string;
  city?: string;
  state?: string;
}

interface DashboardData {
  business: Business;
  analytics: {
    views: number;
    clicks: number;
    follows: number;
    weeklyGrowth: number;
  };
  notifications: Array<{
    id: string;
    type: string;
    message: string;
    date: string;
  }>;
}

export default function BusinessDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [businessData, setBusinessData] = useState<Business | null>(null);

  // Get business data from localStorage
  useEffect(() => {
    const storedBusinessData = localStorage.getItem("businessData");
    if (storedBusinessData) {
      setBusinessData(JSON.parse(storedBusinessData));
    } else {
      // Redirect to login if no business data
      setLocation("/business-login");
    }
  }, [setLocation]);

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['/api/business/dashboard'],
    enabled: !!businessData,
    queryFn: async () => {
      const token = localStorage.getItem("businessToken");
      if (!token) throw new Error("No auth token");

      const response = await fetch("/api/business/dashboard", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, redirect to login
          localStorage.removeItem("businessToken");
          localStorage.removeItem("businessData");
          setLocation("/business-login");
          throw new Error("Session expired");
        }
        throw new Error("Failed to fetch dashboard data");
      }

      return response.json() as Promise<DashboardData>;
    },
  });

  const handleLogout = () => {
    localStorage.removeItem("businessToken");
    localStorage.removeItem("businessData");
    setLocation("/business-login");
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
  };

  if (!businessData) {
    return null; // Will redirect to login
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
            <CardDescription>
              Failed to load dashboard data. Please try logging in again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/business-login")} className="w-full">
              Back to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const analytics = dashboardData?.analytics || {
    views: 0,
    clicks: 0,
    follows: 0,
    weeklyGrowth: 0
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Link 
                href="/"
                className="flex items-center text-gray-600 hover:text-gray-800"
                data-testid="link-home"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                NextUpNearMe
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-2xl font-bold text-gray-900">Business Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                <Star className="h-3 w-3 mr-1" />
                Featured
              </Badge>
              <Button 
                variant="outline" 
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {businessData.name}!
          </h2>
          <p className="text-gray-600">
            Here's how your Featured listing is performing
          </p>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-views">{analytics.views.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +{analytics.weeklyGrowth}% from last week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks</CardTitle>
              <MousePointer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-clicks">{analytics.clicks.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Contact & website clicks
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Followers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-follows">{analytics.follows.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                People following your business
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Growth</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="text-growth">
                +{analytics.weeklyGrowth}%
              </div>
              <p className="text-xs text-muted-foreground">
                Weekly growth rate
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Recent Updates
              </CardTitle>
              <CardDescription>
                Important notifications about your listing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData?.notifications.map((notification) => (
                  <div key={notification.id} className="flex items-start space-x-3">
                    <div className={`mt-1 w-2 h-2 rounded-full ${
                      notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{notification.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Manage your Featured listing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full justify-start" data-testid="button-upload-photos">
                <Camera className="h-4 w-4 mr-2" />
                Upload Business Photos
              </Button>
              
              <Button variant="outline" className="w-full justify-start" data-testid="button-edit-listing">
                <span className="h-4 w-4 mr-2">✏️</span>
                Edit Business Details
              </Button>
              
              <Button variant="outline" className="w-full justify-start" data-testid="button-view-listing">
                <Eye className="h-4 w-4 mr-2" />
                View Public Listing
              </Button>

              <Separator />
              
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">Featured Benefits:</p>
                <ul className="space-y-1 text-xs">
                  <li>• Priority placement in search results</li>
                  <li>• Enhanced listing with photos</li>
                  <li>• Direct contact information display</li>
                  <li>• Advanced analytics dashboard</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}