import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ManualBusinessCreation from "@/components/admin/manual-business-creation";
import { 
  BarChart3, 
  Users, 
  MapPin, 
  TrendingUp, 
  AlertTriangle, 
  Shield, 
  Settings, 
  Database,
  Activity,
  DollarSign,
  Mail,
  CreditCard,
  Star,
  Building2,
  FolderTree
} from "lucide-react";

// Admin statistics type
interface AdminStats {
  totalListings: number;
  liveListings: number;
  featuredListings: number;
  comingSoonListings: number;
  recentlyOpenedListings: number;
  pendingListings: number;
  expiredListings: number;
  flaggedListings: number;
  underReviewListings: number;
  totalUsers: number;
  totalCities: number;
  totalRevenue: number;
  weeklySubscribers: number;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch admin statistics from API
  const { data: adminStats, isLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    staleTime: 30000, // Refresh every 30 seconds
  });

  const stats = adminStats || {
    totalListings: 0,
    liveListings: 0,
    featuredListings: 0,
    comingSoonListings: 0,
    recentlyOpenedListings: 0,
    pendingListings: 0,
    expiredListings: 0,
    flaggedListings: 0,
    underReviewListings: 0,
    totalUsers: 0,
    totalCities: 0,
    totalRevenue: 0,
    weeklySubscribers: 0,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">NextUpNearMe Platform Management</p>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          <Card data-testid="stat-total-listings">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <Database className="h-8 w-8 text-blue-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalListings}</p>
                  <p className="text-sm text-gray-600 mt-1">Total Listings</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card data-testid="stat-pending-review">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <AlertTriangle className="h-8 w-8 text-yellow-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{stats.pendingListings}</p>
                  <p className="text-sm text-gray-600 mt-1">Pending Review</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card data-testid="stat-featured">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <Star className="h-8 w-8 text-purple-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{stats.featuredListings}</p>
                  <p className="text-sm text-gray-600 mt-1">Featured</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-cities">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <MapPin className="h-8 w-8 text-green-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalCities}</p>
                  <p className="text-sm text-gray-600 mt-1">Active Cities</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-subscribers">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <Users className="h-8 w-8 text-teal-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{stats.weeklySubscribers}</p>
                  <p className="text-sm text-gray-600 mt-1">Subscribers</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-revenue">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <DollarSign className="h-8 w-8 text-emerald-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">${stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-sm text-gray-600 mt-1">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-5 lg:grid-cols-10 w-full">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="moderation" data-testid="tab-moderation">
              <Shield className="w-4 h-4 mr-2" />
              Moderation
            </TabsTrigger>
            <TabsTrigger value="featured" data-testid="tab-featured">
              <Star className="w-4 h-4 mr-2" />
              Featured
            </TabsTrigger>
            <TabsTrigger value="cities" data-testid="tab-cities">
              <MapPin className="w-4 h-4 mr-2" />
              Cities
            </TabsTrigger>
            <TabsTrigger value="categories" data-testid="tab-categories">
              <FolderTree className="w-4 h-4 mr-2" />
              Categories
            </TabsTrigger>
            <TabsTrigger value="emails" data-testid="tab-emails">
              <Mail className="w-4 h-4 mr-2" />
              Emails
            </TabsTrigger>
            <TabsTrigger value="payments" data-testid="tab-payments">
              <CreditCard className="w-4 h-4 mr-2" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <Activity className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">
              <Building2 className="w-4 h-4 mr-2" />
              Content
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-overview">
                <CardHeader>
                  <CardTitle>Platform Overview</CardTitle>
                  <CardDescription>Key metrics and recent activity</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                    <div className="text-center p-3 bg-teal-50 rounded">
                      <div className="text-2xl font-bold text-teal-600">{stats.totalListings}</div>
                      <div className="text-sm text-gray-600">Total Listings</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded">
                      <div className="text-2xl font-bold text-green-600">{stats.liveListings}</div>
                      <div className="text-sm text-gray-600">Live</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded">
                      <div className="text-2xl font-bold text-purple-600">{stats.featuredListings}</div>
                      <div className="text-sm text-gray-600">Featured</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <div className="text-2xl font-bold text-blue-600">{stats.comingSoonListings}</div>
                      <div className="text-sm text-gray-600">Coming Soon</div>
                    </div>
                    <div className="text-center p-3 bg-emerald-50 rounded">
                      <div className="text-2xl font-bold text-emerald-600">{stats.recentlyOpenedListings}</div>
                      <div className="text-sm text-gray-600">Recently Opened</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded">
                      <div className="text-2xl font-bold text-yellow-600">{stats.pendingListings}</div>
                      <div className="text-sm text-gray-600">Pending</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded">
                      <div className="text-2xl font-bold text-gray-600">{stats.expiredListings}</div>
                      <div className="text-sm text-gray-600">Expired</div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded">
                      <div className="text-2xl font-bold text-red-600">{stats.flaggedListings}</div>
                      <div className="text-sm text-gray-600">Flagged</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Moderation & Listings Tab */}
          <TabsContent value="moderation" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-manual-creation">
                <CardHeader>
                  <CardTitle>Manual Business Creation</CardTitle>
                  <CardDescription>Create business listings directly for Atlanta launch</CardDescription>
                </CardHeader>
                <CardContent>
                  <ManualBusinessCreation />
                </CardContent>
              </Card>

              <Card data-testid="card-submission-queues">
                <CardHeader>
                  <CardTitle>Submission Queues</CardTitle>
                  <CardDescription>Review and manage business submissions by status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <AlertTriangle size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>No pending submissions to review</p>
                    <p className="text-sm mt-2">All submissions will appear here for approval</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Featured Slots & Waitlist Tab */}
          <TabsContent value="featured" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-featured-slots">
                <CardHeader>
                  <CardTitle>Featured Slot Manager</CardTitle>
                  <CardDescription>One slot per subcategory per city (Phase 1 rule)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <Star size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>No featured slots configured yet</p>
                    <p className="text-sm mt-2">Featured businesses will be managed here</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cities & Launch Control Tab */}
          <TabsContent value="cities" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-city-management">
                <CardHeader>
                  <CardTitle>City Launch Dashboard</CardTitle>
                  <CardDescription>Manage city status and launch campaigns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <MapPin size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>Ready for Atlanta launch</p>
                    <p className="text-sm mt-2">Add real businesses to activate city management</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Categories & Type Mapping Tab */}
          <TabsContent value="categories" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-category-management">
                <CardHeader>
                  <CardTitle>Category & Subcategory Management</CardTitle>
                  <CardDescription>Manage the controlled taxonomy (12 categories, ~110 subcategories)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <FolderTree size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>Category system ready</p>
                    <p className="text-sm mt-2">Categories will be managed as businesses are added</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Emails & Templates Tab */}
          <TabsContent value="emails" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-email-templates">
                <CardHeader>
                  <CardTitle>Email Template Library</CardTitle>
                  <CardDescription>Manage all email templates (MailerSend)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <Mail size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>Email templates ready</p>
                    <p className="text-sm mt-2">Templates will be activated as the platform grows</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Payments & Policies Tab */}
          <TabsContent value="payments" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-pricing-tiers">
                <CardHeader>
                  <CardTitle>Tiers & Pricing (Phase 1)</CardTitle>
                  <CardDescription>Configure pricing structure</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg bg-gray-50">
                      <h4 className="font-bold text-lg">Tier 1 - Free</h4>
                      <p className="text-2xl font-bold text-green-600 my-2">$0.00</p>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>• Basic listing</p>
                        <p>• Generic descriptions</p>
                        <p>• No contact info display</p>
                        <p>• Photos hidden until upgrade</p>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg bg-blue-50">
                      <h4 className="font-bold text-lg">Tier 2 - Enhanced</h4>
                      <p className="text-2xl font-bold text-blue-600 my-2">$9.99</p>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>• Custom descriptions</p>
                        <p>• Contact info display</p>
                        <p>• Social media links</p>
                        <p>• Weekly stats email</p>
                        <p>• Photos displayed publicly</p>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg bg-teal-50">
                      <h4 className="font-bold text-lg">Tier 3 - Featured</h4>
                      <p className="text-2xl font-bold text-teal-600 my-2">$29.99</p>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>• Full dashboard access</p>
                        <p>• Up to 5 photos total</p>
                        <p>• Homepage spotlight</p>
                        <p>• Featured placement</p>
                        <p>• Priority in all searches</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics & Reporting Tab */}
          <TabsContent value="analytics" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-analytics">
                <CardHeader>
                  <CardTitle>Analytics Dashboard</CardTitle>
                  <CardDescription>Platform performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <Activity size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>Analytics ready to track</p>
                    <p className="text-sm mt-2">Metrics will appear as platform activity increases</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Settings & Access Control Tab */}
          <TabsContent value="settings" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-system-settings">
                <CardHeader>
                  <CardTitle>System Configuration</CardTitle>
                  <CardDescription>Platform-wide settings and configurations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Auto-Lifecycle Rules</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span>Business expires 30 days after opening</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span>Events expire day after end date</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span>Recently Opened tag (30 days)</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Home Page Management Tab */}
          <TabsContent value="content" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-homepage-management">
                <CardHeader>
                  <CardTitle>Homepage Management</CardTitle>
                  <CardDescription>Configure home page content and settings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <Building2 size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>Homepage configuration ready</p>
                    <p className="text-sm mt-2">Content management tools available</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}