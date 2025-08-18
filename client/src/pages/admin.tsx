import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Star, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Settings,
  Mail,
  MapPin,
  Filter,
  Download,
  Edit,
  Eye,
  Flag,
  Building,
  Calendar,
  RefreshCw,
  ArrowUp,
  AlertTriangle,
  Shield
} from "lucide-react";
import SecurityDashboard from "@/components/admin/security-dashboard";
import StatsManagement from "@/components/admin/stats-management";
import ManualBusinessForm from "@/components/admin/manual-business-form";
import CityLaunchManager from "@/components/admin/city-launch-manager";
import AdminTutorial from "@/components/admin/admin-tutorial";
import { type Business } from "@shared/schema";
import ScrollToTop from "@/components/ui/scroll-to-top";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface AdminStats {
  totalListings: number;
  pendingApproval: number;
  featuredSlots: number;
  monthlyRevenue: number;
  activeUsers: number;
  tierBreakdown: {
    free: number;
    tier2: number;
    tier3: number;
  };
  listingTypeBreakdown: {
    businesses: number;
    events: number;
  };
}

export default function AdminConsole() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("overview");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedTier, setSelectedTier] = useState("all");
  const [selectedListingType, setSelectedListingType] = useState("all");

  // Fetch admin data
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: businesses } = useQuery<Business[]>({
    queryKey: ['/api/admin/businesses'],
  });

  const { data: cities } = useQuery<string[]>({
    queryKey: ['/api/admin/cities'],
  });

  const mockStats: AdminStats = {
    totalListings: 2847,
    pendingApproval: 23,
    featuredSlots: 156,
    monthlyRevenue: 18950,
    activeUsers: 43291,
    tierBreakdown: {
      free: 2435,
      tier2: 256,
      tier3: 156
    },
    listingTypeBreakdown: {
      businesses: 2103,
      events: 744
    }
  };

  const mockBusinesses: Business[] = [
    {
      id: "1",
      name: "The Coffee Lab",
      category: "Food & Dining",
      city: "Austin",
      state: "TX",
      zipCode: "78701",
      status: "pending",
      submittedAt: new Date("2025-01-15"),
      expiresAt: new Date("2025-02-15"),
      listingType: "business",
      tier: "free",
      isFeatured: false,
      isJustOpened: false,
      isSponsored: false,
      isVerified: false,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: new Date("2025-01-15"),
      openingDate: new Date("2025-02-01"),
      email: "owner@coffeelab.com",
      phone: "(512) 555-0123",
      address: "123 Main St",
      description: "Artisanal coffee roastery and cafe coming to downtown Austin",
      website: null,
      socialMediaLinks: null,
      ownerName: "John Doe",
      ownerEmail: "owner@coffeelab.com",
      specialOffers: null,
      images: []
    }
  ];

  const mockCities = ["Austin", "Dallas", "Houston", "San Antonio", "Portland", "Seattle"];

  const currentStats = stats || mockStats;
  const currentBusinesses = businesses || mockBusinesses;
  const currentCities = cities || mockCities;

  // Filter businesses based on selected criteria
  const filteredBusinesses = currentBusinesses.filter(business => {
    if (selectedCity !== "all" && business.city !== selectedCity) return false;
    if (selectedStatus !== "all" && business.status !== selectedStatus) return false;
    if (selectedTier !== "all" && business.tier !== selectedTier) return false;
    if (selectedListingType !== "all" && business.listingType !== selectedListingType) return false;
    return true;
  });

  const handleApprove = async (businessId: string) => {
    try {
      const response = await fetch(`/api/admin/businesses/${businessId}/approve`, {
        method: 'PATCH',
      });
      if (response.ok) {
        // Refresh the businesses list
        window.location.reload();
      }
    } catch (error) {
      console.error('Failed to approve business:', error);
    }
  };

  const handleReject = async (businessId: string) => {
    try {
      const response = await fetch(`/api/admin/businesses/${businessId}/reject`, {
        method: 'PATCH',
      });
      if (response.ok) {
        // Refresh the businesses list
        window.location.reload();
      }
    } catch (error) {
      console.error('Failed to reject business:', error);
    }
  };

  const handleToggleFeatured = async (businessId: string, currentFeaturedStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/businesses/${businessId}/featured`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        // Refresh the businesses list
        window.location.reload();
        toast({
          title: "Success",
          description: "Featured status updated successfully.",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to update featured status.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to toggle featured status:', error);
      toast({
        title: "Error",
        description: "Failed to update featured status.",
        variant: "destructive",
      });
    }
  };

  const handleNotifyFeaturedSpot = async (category: string) => {
    try {
      const response = await fetch(`/api/featured-alerts/${category}/notify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Notifications Sent",
          description: result.message,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to send notifications.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to send notifications:', error);
      toast({
        title: "Error",
        description: "Failed to send notifications.",
        variant: "destructive",
      });
    }
  };

  const handleStatusChange = async (businessId: string, newStatus: string, reason?: string) => {
    try {
      const response = await fetch(`/api/businesses/${businessId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          status: newStatus, 
          reason: reason || `Status changed to ${newStatus}`,
          triggeredBy: 'admin'
        }),
      });

      if (response.ok) {
        window.location.reload();
        toast({
          title: "Status Updated",
          description: `Business status changed to ${getStatusDisplayName(newStatus)}.`,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to update status.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    }
  };

  const handleFlagBusiness = async (businessId: string, reason: string) => {
    try {
      const response = await fetch(`/api/businesses/${businessId}/flag`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      });

      if (response.ok) {
        window.location.reload();
        toast({
          title: "Business Flagged",
          description: "Business has been flagged for review.",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to flag business.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to flag business:', error);
      toast({
        title: "Error",
        description: "Failed to flag business.",
        variant: "destructive",
      });
    }
  };

  // Lifecycle management functions
  const processLifecycleUpdates = async () => {
    try {
      const response = await apiRequest("/api/admin/lifecycle/process", {
        method: "POST"
      });
      toast({
        title: "Lifecycle Updates Processed",
        description: response.message,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process lifecycle updates",
        variant: "destructive",
      });
    }
  };

  const extendVisibility = async (businessId: string, days: number) => {
    try {
      const response = await apiRequest(`/api/admin/businesses/${businessId}/extend-visibility`, {
        method: "PATCH",
        body: { additionalDays: days }
      });
      toast({
        title: "Visibility Extended",
        description: response.message,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to extend visibility",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-gray-100 text-gray-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "under_review": return "bg-orange-100 text-orange-800";
      case "approved": return "bg-green-100 text-green-800";
      case "upcoming": return "bg-blue-100 text-blue-800";
      case "open_today": return "bg-lime-100 text-lime-800";
      case "recently_opened": return "bg-emerald-100 text-emerald-800";
      case "active": return "bg-green-100 text-green-800";
      case "archived": return "bg-gray-100 text-gray-800";
      case "extended_visibility": return "bg-purple-100 text-purple-800";
      case "sponsored": return "bg-orange-100 text-orange-800";
      case "flagged": return "bg-red-100 text-red-800";
      case "rejected": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const getStatusDisplayName = (status: string) => {
    switch (status) {
      case "draft": return "Draft";
      case "pending": return "Pending Approval";
      case "under_review": return "Under Review";
      case "approved": return "Approved";
      case "upcoming": return "Opening Soon";
      case "open_today": return "Opening Today";
      case "recently_opened": return "Recently Opened";
      case "active": return "Active";
      case "archived": return "Archived";
      case "extended_visibility": return "Extended Visibility";
      case "sponsored": return "Sponsored";
      case "flagged": return "Flagged";
      case "rejected": return "Rejected";
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Admin Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900" data-testid="admin-title">
                Admin Console
              </h1>
              <p className="text-gray-600 mt-2">
                Manage listings, revenue, and platform operations
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                Power Admin
              </Badge>
              <Button variant="outline" data-testid="button-export-data">
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Building className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Listings</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.totalListings.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Approval</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.pendingApproval}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Featured Slots</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.featuredSlots}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">${currentStats.monthlyRevenue.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-indigo-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.activeUsers.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tier Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Free Listings</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.tierBreakdown.free.toLocaleString()}</p>
                </div>
                <Badge variant="outline" className="bg-gray-50 text-gray-700">Free</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tier 2 ($9.99)</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.tierBreakdown.tier2.toLocaleString()}</p>
                </div>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">Enhanced</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tier 3 ($29.99)</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.tierBreakdown.tier3.toLocaleString()}</p>
                </div>
                <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">Featured</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Listing Type Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Business Listings</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.listingTypeBreakdown.businesses.toLocaleString()}</p>
                </div>
                <Building className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Events & Promotions</p>
                  <p className="text-2xl font-bold text-gray-900">{currentStats.listingTypeBreakdown.events.toLocaleString()}</p>
                </div>
                <Star className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-11">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="moderation">Moderation</TabsTrigger>
            <TabsTrigger value="featured">Featured</TabsTrigger>
            <TabsTrigger value="lifecycle">Lifecycle</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="help">Help</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest platform activity and alerts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex items-center">
                      <Clock className="h-5 w-5 text-yellow-600 mr-3" />
                      <div>
                        <p className="font-medium text-yellow-900">23 listings awaiting approval</p>
                        <p className="text-sm text-yellow-700">Review queue has increased by 5 since yesterday</p>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => setSelectedTab("moderation")}>
                      Review
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center">
                      <TrendingUp className="h-5 w-5 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium text-green-900">Featured slots performing well</p>
                        <p className="text-sm text-green-700">Austin has 95% occupancy rate this month</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <StatsManagement />
            <ManualBusinessForm />
            <CityLaunchManager />
          </TabsContent>

          <TabsContent value="moderation" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Listing Moderation</CardTitle>
                <CardDescription>Review and manage business listing submissions</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Enhanced Filters */}
                <div className="flex flex-wrap gap-4 mb-6">
                  <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cities</SelectItem>
                      {currentCities.map(city => (
                        <SelectItem key={city} value={city}>{city}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="pending">Pending Approval</SelectItem>
                      <SelectItem value="active_free">Active (Free)</SelectItem>
                      <SelectItem value="active_featured">Featured</SelectItem>
                      <SelectItem value="active_basic">Basic Upgrade</SelectItem>
                      <SelectItem value="active_sponsored">Sponsored</SelectItem>
                      <SelectItem value="under_review">Under Review</SelectItem>
                      <SelectItem value="flagged">Flagged</SelectItem>
                      <SelectItem value="recently_opened">Recently Opened</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={selectedTier} onValueChange={setSelectedTier}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select tier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tiers</SelectItem>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="tier2">Tier 2 ($9.99)</SelectItem>
                      <SelectItem value="tier3">Tier 3 ($29.99)</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={selectedListingType} onValueChange={setSelectedListingType}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="business">Businesses</SelectItem>
                      <SelectItem value="event">Events/Promotions</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    More Filters
                  </Button>
                </div>

                {/* Listings Table */}
                <div className="space-y-4">
                  {currentBusinesses.map((business) => (
                    <div key={business.id} className="border rounded-lg p-6 bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {business.name}
                            </h3>
                            <Badge className={getStatusColor(business.status)}>
                              {getStatusDisplayName(business.status)}
                            </Badge>
                            {business.flagCount > 0 && (
                              <Badge className="bg-red-100 text-red-800">
                                🚩 {business.flagCount} flags
                              </Badge>
                            )}
                            {business.isVerified && (
                              <Badge className="bg-blue-100 text-blue-800">
                                ✓ Verified
                              </Badge>
                            )}
                            <Badge variant="outline">
                              {business.tier === "free" ? "Free" : 
                               business.tier === "tier2" ? "Tier 2" : 
                               business.tier === "tier3" ? "Featured" : business.tier}
                            </Badge>
                            {(business.tier === "tier3" || business.isFeatured) && (
                              <Badge className="bg-gradient-to-r from-accent to-accent/80 text-white text-xs font-medium">
                                ⭐ Featured
                              </Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                            <div>
                              <span className="font-medium">Category:</span> {business.category}
                            </div>
                            <div>
                              <span className="font-medium">City:</span> {business.city}
                            </div>
                            <div>
                              <span className="font-medium">Opening:</span> {business.openingDate ? new Date(business.openingDate).toLocaleDateString() : 'TBD'}
                            </div>
                            <div>
                              <span className="font-medium">Submitted:</span> {business.submittedAt ? new Date(business.submittedAt).toLocaleDateString() : 'Unknown'}
                            </div>
                          </div>
                          
                          <p className="text-gray-700 mb-4">{business.description}</p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>📧 {business.email}</span>
                            <span>📞 {business.phone}</span>
                            <span>📍 {business.address}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col space-y-2 ml-6">
                          {/* Status Actions */}
                          <div className="grid grid-cols-2 gap-2">
                            <Select onValueChange={(value) => handleStatusChange(business.id, value)}>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Change Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active_free">Approve (Free)</SelectItem>
                                <SelectItem value="active_featured">Make Featured</SelectItem>
                                <SelectItem value="active_basic">Basic Upgrade</SelectItem>
                                <SelectItem value="under_review">Under Review</SelectItem>
                                <SelectItem value="rejected">Reject</SelectItem>
                                <SelectItem value="archived">Archive</SelectItem>
                              </SelectContent>
                            </Select>
                            
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleFlagBusiness(business.id, "Flagged for admin review")}
                              data-testid={`button-flag-${business.id}`}
                            >
                              <Flag className="w-4 h-4 mr-1" />
                              Flag
                            </Button>
                          </div>

                          {/* Additional Actions */}
                          <div className="grid grid-cols-2 gap-2">
                            <Button size="sm" variant="outline" data-testid={`button-edit-${business.id}`}>
                              <Edit className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                            <Button size="sm" variant="outline" data-testid={`button-view-${business.id}`}>
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </div>

                          {/* Featured Management */}
                          {business.status === "active_featured" && (
                            <Button 
                              size="sm" 
                              variant="default"
                              onClick={() => handleNotifyFeaturedSpot(business.category)}
                              data-testid={`button-notify-featured-${business.id}`}
                            >
                              <Star className="w-4 h-4 mr-1" />
                              Notify Waitlist
                            </Button>
                          )}

                          {/* Status Info */}
                          {business.flagReasons && business.flagReasons.length > 0 && (
                            <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                              Flags: {business.flagReasons.join(", ")}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="featured" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Featured Slot Management</CardTitle>
                <CardDescription>Manage featured listings and slot availability</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Featured slot management interface coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lifecycle" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <RefreshCw className="h-5 w-5 mr-2" />
                  Lifecycle Management
                </CardTitle>
                <CardDescription>
                  Manage business lifecycle events, status transitions, and visibility extensions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Automated Processing */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-blue-900">Process Lifecycle Updates</h3>
                      <p className="text-sm text-blue-700 mt-1">
                        Check all businesses for status changes based on opening dates and event dates
                      </p>
                    </div>
                    <Button 
                      onClick={processLifecycleUpdates}
                      className="bg-blue-600 hover:bg-blue-700"
                      data-testid="button-process-lifecycle"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Process Updates
                    </Button>
                  </div>
                </div>

                {/* Status Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <Calendar className="h-6 w-6 text-lime-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Opening Today</p>
                          <p className="text-xl font-bold text-gray-900">
                            {filteredBusinesses?.filter(b => b.status === "open_today").length || 0}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <Clock className="h-6 w-6 text-emerald-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Recently Opened</p>
                          <p className="text-xl font-bold text-gray-900">
                            {filteredBusinesses?.filter(b => b.status === "recently_opened").length || 0}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <ArrowUp className="h-6 w-6 text-purple-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Extended Visibility</p>
                          <p className="text-xl font-bold text-gray-900">
                            {filteredBusinesses?.filter(b => b.status === "extended_visibility").length || 0}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Businesses needing attention */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Businesses Needing Attention</h3>
                  
                  {/* Businesses ready for archival */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
                        <h4 className="font-medium text-yellow-900">Ready for Archival</h4>
                      </div>
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                        {filteredBusinesses?.filter(b => {
                          if (!b.openingDate) return false;
                          const daysSinceOpening = Math.floor((new Date().getTime() - new Date(b.openingDate).getTime()) / (24 * 60 * 60 * 1000));
                          return daysSinceOpening > 30 && b.status === "recently_opened";
                        }).length || 0} businesses
                      </Badge>
                    </div>
                    <p className="text-sm text-yellow-700">
                      Businesses that have been open for more than 30 days and should be archived
                    </p>
                  </div>

                  {/* Upcoming openings */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-green-600 mr-2" />
                        <h4 className="font-medium text-green-900">Upcoming Openings</h4>
                      </div>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {filteredBusinesses?.filter(b => b.status === "upcoming").length || 0} businesses
                      </Badge>
                    </div>
                    <p className="text-sm text-green-700">
                      Businesses with opening dates in the future
                    </p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="border-t pt-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button 
                      variant="outline"
                      onClick={() => {
                        // Example: Extend visibility for all recently opened businesses
                        filteredBusinesses?.filter(b => b.status === "recently_opened").forEach(business => {
                          extendVisibility(business.id, 30);
                        });
                      }}
                      data-testid="button-extend-all-recent"
                    >
                      <ArrowUp className="h-4 w-4 mr-2" />
                      Extend All Recent (30d)
                    </Button>
                    
                    <Button 
                      variant="outline"
                      onClick={() => {
                        // Auto-archive businesses that should be archived
                        filteredBusinesses?.filter(b => {
                          if (!b.openingDate) return false;
                          const daysSinceOpening = Math.floor((new Date().getTime() - new Date(b.openingDate).getTime()) / (24 * 60 * 60 * 1000));
                          return daysSinceOpening > 30 && b.status === "recently_opened";
                        }).forEach(business => {
                          handleStatusChange(business.id, "archived", "Auto-archived after 30+ days");
                        });
                      }}
                      data-testid="button-auto-archive"
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Auto Archive Expired
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Monitoring</CardTitle>
                <CardDescription>Track payments, upgrades, and financial performance</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Revenue monitoring dashboard coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email" className="space-y-6">
            {/* Email Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Businesses</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{businesses?.length || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Eligible for Emails</CardTitle>
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {businesses?.filter(b => 
                      (b.tier === 'tier2' || b.tier === 'tier3') && 
                      (b.email || b.ownerEmail) &&
                      b.status === 'approved'
                    ).length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Enhanced + Featured tiers</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Enhanced Tier</CardTitle>
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {businesses?.filter(b => b.tier === 'tier2' && (b.email || b.ownerEmail)).length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Weekly performance emails</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Featured Tier</CardTitle>
                  <TrendingUp className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-accent">
                    {businesses?.filter(b => b.tier === 'tier3' && (b.email || b.ownerEmail)).length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Dashboard + emails</p>
                </CardContent>
              </Card>
            </div>

            {/* Send Weekly Emails */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Mail className="mr-2" size={20} />
                  Send Weekly Performance Emails
                </CardTitle>
                <CardDescription>
                  Send performance emails to all Enhanced and Featured tier businesses
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <div className="flex items-start">
                    <AlertTriangle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-1">Email Recipients</h4>
                      <p className="text-sm text-blue-700">
                        {businesses?.filter(b => 
                          (b.tier === 'tier2' || b.tier === 'tier3') && 
                          (b.email || b.ownerEmail) &&
                          b.status === 'approved'
                        ).length || 0} businesses will receive weekly performance emails including view counts, 
                        clicks, follows, and weekly growth percentages.
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => {
                    fetch('/api/admin/send-weekly-emails', { method: 'POST' })
                      .then(res => res.json())
                      .then(data => {
                        toast({
                          title: "Weekly emails sent!",
                          description: `Successfully sent ${data.successful} emails to eligible businesses.`,
                        });
                      })
                      .catch(() => {
                        toast({
                          title: "Failed to send emails",
                          description: "An error occurred while sending emails.",
                          variant: "destructive",
                        });
                      });
                  }}
                  className="w-full"
                  data-testid="button-send-weekly-emails"
                >
                  Send Weekly Emails to All Eligible Businesses
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Controls</CardTitle>
                <CardDescription>Manage homepage content and campaigns</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Content management interface coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Reporting & Analytics</CardTitle>
                <CardDescription>Performance metrics and insights</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Analytics dashboard coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Dashboard Tab */}
          <TabsContent value="security" className="space-y-6">
            <SecurityDashboard />
          </TabsContent>

          <TabsContent value="help" className="space-y-6">
            <AdminTutorial />
          </TabsContent>
        </Tabs>
      </div>
      <ScrollToTop />
    </div>
  );
}