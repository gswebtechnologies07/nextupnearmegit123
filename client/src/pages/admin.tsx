import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ManualBusinessCreation from "@/components/admin/manual-business-creation";
import NewsletterManagement from "@/components/admin/newsletter-management";
import NewsletterStatsManagement from "@/components/admin/newsletter-stats-management";
import MonthlyDigestManagement from "@/components/admin/monthly-digest-management";
import BusinessSpotlightManagement from "@/components/admin/business-spotlight-management";
import { AboutPageStats } from "@/components/admin/about-page-stats";
import { BingSetup } from "@/components/admin/bing-setup";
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

interface BusinessListing {
  id: string;
  name: string;
  city: string;
  state: string;
  category: string;
  status: string;
  tier: string;
  submittedAt: string;
  ownerEmail: string;
  phone?: string;
  adminNotes?: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Prevent indexing of admin dashboard
  useEffect(() => {
    document.title = "Admin Dashboard - NextUpNearMe";
    
    // Set noindex meta tag
    const metaRobots = document.querySelector('meta[name="robots"]') || document.createElement('meta');
    metaRobots.setAttribute('name', 'robots');
    metaRobots.setAttribute('content', 'noindex, nofollow, noarchive, nosnippet');
    if (!document.querySelector('meta[name="robots"]')) {
      document.head.appendChild(metaRobots);
    }

    // Also set via meta property for extra safety
    const metaProperty = document.querySelector('meta[property="robots"]') || document.createElement('meta');
    metaProperty.setAttribute('property', 'robots');
    metaProperty.setAttribute('content', 'noindex, nofollow, noarchive, nosnippet');
    if (!document.querySelector('meta[property="robots"]')) {
      document.head.appendChild(metaProperty);
    }
  }, []);

  // Fetch admin statistics from API
  const { data: adminStats, isLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    staleTime: 30000, // Refresh every 30 seconds
  });

  // Fetch businesses for management
  const { data: businesses = [], isLoading: businessesLoading } = useQuery<BusinessListing[]>({
    queryKey: ['/api/admin/businesses', statusFilter, searchTerm],
    queryFn: () => apiRequest('GET', `/api/admin/businesses?status=${statusFilter}&search=${searchTerm}`).then(r => r.json()),
    staleTime: 10000,
  });

  // Status update mutation
  const statusMutation = useMutation({
    mutationFn: async ({ businessId, newStatus, reason }: { businessId: string; newStatus: string; reason?: string }) => {
      await apiRequest("POST", "/api/admin/update-status", {
        businessId,
        newStatus,
        reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Status Updated",
        description: "Business status has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update business status.",
        variant: "destructive",
      });
    },
  });

  const handleStatusUpdate = (businessId: string, newStatus: string, reason?: string) => {
    statusMutation.mutate({ businessId, newStatus, reason });
  };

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
          <div className="space-y-2">
            {/* First row of tabs */}
            <TabsList className="grid grid-cols-8 w-full h-auto p-2 gap-1">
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
            <TabsTrigger value="monthly-digest" data-testid="tab-monthly-digest">
              <Mail className="w-4 h-4 mr-2" />
              Monthly Digest
            </TabsTrigger>
            </TabsList>
            
            {/* Second row of tabs */}
            <TabsList className="grid grid-cols-7 w-full h-auto p-2 gap-1">
            <TabsTrigger value="newsletter-stats" data-testid="tab-newsletter-stats">
              <BarChart3 className="w-4 h-4 mr-2" />
              Newsletter Stats
            </TabsTrigger>
            <TabsTrigger value="payments" data-testid="tab-payments">
              <CreditCard className="w-4 h-4 mr-2" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <Activity className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="about-stats" data-testid="tab-about-stats">
              <Database className="w-4 h-4 mr-2" />
              About Stats
            </TabsTrigger>
            <TabsTrigger value="bing" data-testid="tab-bing">
              <Settings className="w-4 h-4 mr-2" />
              Bing Setup
            </TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="spotlight" data-testid="tab-spotlight">
              <Star className="w-4 h-4 mr-2" />
              Spotlight
            </TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">
              <Building2 className="w-4 h-4 mr-2" />
              Content
            </TabsTrigger>
            </TabsList>
          </div>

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

              <Card data-testid="card-business-management">
                <CardHeader>
                  <CardTitle>Business Management</CardTitle>
                  <CardDescription>Manage all business listings and their status</CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Filters */}
                  <div className="flex gap-4 mb-6 max-w-2xl">
                    <div className="flex-1">
                      <Input
                        placeholder="Search businesses..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        data-testid="search-businesses"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-48" data-testid="filter-status">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="pending">Pending Review</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="featured">Featured</SelectItem>
                        <SelectItem value="coming_soon">Coming Soon</SelectItem>
                        <SelectItem value="recently_opened">Recently Opened</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                        <SelectItem value="flagged">Flagged</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Business List */}
                  {businessesLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                    </div>
                  ) : businesses && businesses.length > 0 ? (
                    <div className="border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Business Name</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Tier</TableHead>
                            <TableHead>Submitted</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {businesses.map((business: any) => (
                            <TableRow key={business.id}>
                              <TableCell className="font-medium">
                                {business.name}
                              </TableCell>
                              <TableCell>
                                {business.city}{business.state ? `, ${business.state}` : ''}
                              </TableCell>
                              <TableCell>{business.category}</TableCell>
                              <TableCell>
                                <Badge 
                                  className={
                                    business.status === 'approved' ? 'bg-green-100 text-green-800' :
                                    business.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    business.status === 'featured' ? 'bg-purple-100 text-purple-800' :
                                    business.status === 'flagged' ? 'bg-red-100 text-red-800' :
                                    'bg-gray-100 text-gray-800'
                                  }
                                >
                                  {business.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">
                                  {business.tier === 'free' ? 'Free' :
                                   business.tier === 'tier2' ? 'Enhanced' :
                                   business.tier === 'tier3' ? 'Featured' : 'Free'}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {new Date(business.submittedAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button size="sm" variant="outline" data-testid={`edit-business-${business.id}`}>
                                        Edit
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-[90vw] sm:max-w-lg">
                                      <DialogHeader>
                                        <DialogTitle>Edit Business: {business.name}</DialogTitle>
                                        <DialogDescription>
                                          Update business status and details
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4 py-4">
                                        <div>
                                          <label className="text-sm font-medium">Status</label>
                                          <Select
                                            value={selectedBusiness?.status || business.status}
                                            onValueChange={(value) => setSelectedBusiness({...business, status: value})}
                                          >
                                            <SelectTrigger>
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="pending">Pending</SelectItem>
                                              <SelectItem value="approved">Approved</SelectItem>
                                              <SelectItem value="featured">Featured</SelectItem>
                                              <SelectItem value="flagged">Flagged</SelectItem>
                                              <SelectItem value="expired">Expired</SelectItem>
                                              <SelectItem value="coming_soon">Coming Soon</SelectItem>
                                              <SelectItem value="recently_opened">Recently Opened</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium">Admin Notes</label>
                                          <Textarea
                                            placeholder="Add notes about this business..."
                                            value={selectedBusiness?.adminNotes || business.adminNotes || ''}
                                            onChange={(e) => setSelectedBusiness({...business, adminNotes: e.target.value})}
                                          />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <label className="text-sm font-medium">Contact Email</label>
                                            <Input value={business.ownerEmail} readOnly />
                                          </div>
                                          <div>
                                            <label className="text-sm font-medium">Phone</label>
                                            <Input value={business.phone || 'Not provided'} readOnly />
                                          </div>
                                        </div>
                                      </div>
                                      <DialogFooter>
                                        <Button
                                          onClick={() => handleStatusUpdate(
                                            business.id,
                                            selectedBusiness?.status || business.status,
                                            selectedBusiness?.adminNotes
                                          )}
                                          disabled={statusMutation.isPending}
                                          data-testid="save-business-changes"
                                        >
                                          {statusMutation.isPending ? 'Saving...' : 'Save Changes'}
                                        </Button>
                                      </DialogFooter>
                                    </DialogContent>
                                  </Dialog>
                                  
                                  {business.status === 'pending' && (
                                    <Button
                                      size="sm"
                                      onClick={() => handleStatusUpdate(business.id, 'approved', 'Approved by admin')}
                                      disabled={statusMutation.isPending}
                                      data-testid={`approve-business-${business.id}`}
                                    >
                                      Approve
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Shield size={48} className="mx-auto mb-4 text-gray-400" />
                      <p>No businesses found</p>
                      <p className="text-sm mt-2">
                        {statusFilter !== 'all' 
                          ? `No businesses with status "${statusFilter}"`
                          : 'Use the Manual Business Creation form above to add businesses'
                        }
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Featured Slots & Waitlist Tab */}
          <TabsContent value="featured" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-featured-slots">
                <CardHeader>
                  <CardTitle>Featured Business Manager</CardTitle>
                  <CardDescription>Manage featured businesses and tier 3 promotions</CardDescription>
                </CardHeader>
                <CardContent>
                  {businesses && businesses.filter((b: any) => b.tier === 'tier3' || b.status === 'featured').length > 0 ? (
                    <div className="space-y-4">
                      {businesses.filter((b: any) => b.tier === 'tier3' || b.status === 'featured').map((business: any) => (
                        <div key={business.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <h4 className="font-medium">{business.name}</h4>
                            <p className="text-sm text-gray-600">{business.category} • {business.city}{business.state ? `, ${business.state}` : ''}</p>
                            <div className="flex gap-2 mt-2">
                              <Badge className="bg-purple-100 text-purple-800">Featured</Badge>
                              {/* Tier 3 badge removed */}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleStatusUpdate(business.id, 'approved', 'Removed from featured')}
                              data-testid={`remove-featured-${business.id}`}
                            >
                              Remove Featured
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Star size={48} className="mx-auto mb-4 text-gray-400" />
                      <p>No featured businesses yet</p>
                      <p className="text-sm mt-2">Promote businesses to Tier 3 or Featured status to see them here</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="card-tier-promotion">
                <CardHeader>
                  <CardTitle>Tier Promotion</CardTitle>
                  <CardDescription>Promote businesses to higher tiers manually</CardDescription>
                </CardHeader>
                <CardContent>
                  {businesses && businesses.filter((b: any) => b.tier !== 'tier3').length > 0 ? (
                    <div className="space-y-2">
                      {businesses.filter((b: any) => b.tier !== 'tier3').slice(0, 5).map((business: any) => (
                        <div key={business.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <span className="font-medium">{business.name}</span>
                            <span className="text-sm text-gray-600 ml-2">({business.tier === 'free' ? 'Free' : 'Enhanced'})</span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={async () => {
                                try {
                                  await apiRequest('POST', `/api/businesses/${business.id}/upgrade`, { tier: 'tier3' });
                                  toast({
                                    title: "Success",
                                    description: `${business.name} upgraded to Featured tier`,
                                  });
                                  queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
                                  queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
                                } catch (error: any) {
                                  toast({
                                    variant: "destructive",
                                    title: "Upgrade Failed", 
                                    description: error.message || 'Featured slot may be full for this city/category'
                                  });
                                }
                              }}
                              data-testid={`promote-featured-${business.id}`}
                            >
                              Make Featured
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">All businesses are already at maximum tier</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cities & Launch Control Tab */}
          <TabsContent value="cities" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-city-overview">
                <CardHeader>
                  <CardTitle>City Overview</CardTitle>
                  <CardDescription>View businesses by city and manage city launches</CardDescription>
                </CardHeader>
                <CardContent>
                  {businesses ? (
                    <div className="space-y-4">
                      {/* Group businesses by city */}
                      {Array.from(new Set(businesses.map((b: any) => b.city))).map((city) => {
                        const cityBusinesses = businesses.filter((b: any) => b.city === city);
                        const liveCount = cityBusinesses.filter((b: any) => b.status === 'approved' || b.status === 'featured').length;
                        const pendingCount = cityBusinesses.filter((b: any) => b.status === 'pending').length;
                        
                        return (
                          <div key={city} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="font-semibold text-lg">{city}</h3>
                              <div className="flex gap-2">
                                <Badge className="bg-green-100 text-green-800">
                                  {liveCount} Live
                                </Badge>
                                <Badge className="bg-yellow-100 text-yellow-800">
                                  {pendingCount} Pending
                                </Badge>
                                <Badge variant="outline">
                                  {cityBusinesses.length} Total
                                </Badge>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {cityBusinesses.slice(0, 6).map((business: any) => (
                                <div key={business.id} className="p-3 border rounded text-sm">
                                  <div className="font-medium truncate">{business.name}</div>
                                  <div className="text-gray-600 text-xs">{business.category}</div>
                                  <Badge 
                                    className={`mt-1 text-xs ${
                                      business.status === 'approved' || business.status === 'featured' 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-yellow-100 text-yellow-800'
                                    }`}
                                  >
                                    {business.status}
                                  </Badge>
                                </div>
                              ))}
                              {cityBusinesses.length > 6 && (
                                <div className="p-3 border rounded text-sm text-center text-gray-500">
                                  +{cityBusinesses.length - 6} more businesses
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <MapPin size={48} className="mx-auto mb-4 text-gray-400" />
                      <p>No cities with businesses yet</p>
                      <p className="text-sm mt-2">Add businesses to see city analytics</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="card-city-launch-ready">
                <CardHeader>
                  <CardTitle>Launch Readiness</CardTitle>
                  <CardDescription>Cities ready for public launch</CardDescription>
                </CardHeader>
                <CardContent>
                  {businesses ? (
                    <div className="space-y-3">
                      {Array.from(new Set(businesses.map((b: any) => b.city))).map((city) => {
                        const cityBusinesses = businesses.filter((b: any) => b.city === city);
                        const liveCount = cityBusinesses.filter((b: any) => b.status === 'approved' || b.status === 'featured').length;
                        const isReady = liveCount >= 5; // Need at least 5 live businesses to launch
                        
                        return (
                          <div key={city} className="flex items-center justify-between p-3 border rounded">
                            <div>
                              <span className="font-medium">{city}</span>
                              <span className="text-sm text-gray-600 ml-2">
                                {liveCount} live businesses
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={isReady ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                                {isReady ? 'Ready to Launch' : `Need ${5 - liveCount} more`}
                              </Badge>
                              {isReady && (
                                <Button size="sm" data-testid={`launch-city-${city.toLowerCase()}`}>
                                  Launch City
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-500">Add businesses to see launch readiness</p>
                  )}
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

          {/* Emails & Newsletter Management Tab */}
          <TabsContent value="emails" className="mt-8">
            <NewsletterManagement />
          </TabsContent>

          {/* Monthly Digest Management Tab */}
          <TabsContent value="monthly-digest" className="mt-8">
            <MonthlyDigestManagement />
          </TabsContent>

          {/* Newsletter Stats Management Tab */}
          <TabsContent value="newsletter-stats" className="mt-8">
            <NewsletterStatsManagement />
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
                        <p>• Monthly stats email</p>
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
              <Card data-testid="card-submission-analytics">
                <CardHeader>
                  <CardTitle>Submission Analytics</CardTitle>
                  <CardDescription>Track business submissions and conversion rates</CardDescription>
                </CardHeader>
                <CardContent>
                  {businesses && businesses.length > 0 ? (
                    <div className="space-y-6">
                      {/* Status Distribution */}
                      <div>
                        <h4 className="font-medium mb-3">Status Distribution</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {['pending', 'approved', 'featured', 'flagged'].map(status => {
                            const count = businesses.filter((b: any) => b.status === status).length;
                            const percentage = businesses.length > 0 ? Math.round((count / businesses.length) * 100) : 0;
                            return (
                              <div key={status} className="text-center p-3 border rounded">
                                <div className="text-2xl font-bold text-teal-600">{count}</div>
                                <div className="text-sm text-gray-600 capitalize">{status}</div>
                                <div className="text-xs text-gray-500">{percentage}%</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Tier Distribution */}
                      <div>
                        <h4 className="font-medium mb-3">Tier Distribution</h4>
                        <div className="grid grid-cols-3 gap-4">
                          {[
                            { tier: 'free', label: 'Free Tier', price: '$0' },
                            { tier: 'tier2', label: 'Enhanced', price: '$9.99' },
                            { tier: 'tier3', label: 'Featured', price: '$29.99' }
                          ].map(({ tier, label, price }) => {
                            const count = businesses.filter((b: any) => b.tier === tier).length;
                            const revenue = tier === 'tier2' ? count * 9.99 : tier === 'tier3' ? count * 29.99 : 0;
                            return (
                              <div key={tier} className="p-4 border rounded">
                                <div className="text-lg font-bold">{count}</div>
                                <div className="text-sm font-medium">{label}</div>
                                <div className="text-xs text-gray-500">{price}</div>
                                {revenue > 0 && (
                                  <div className="text-sm font-medium text-green-600 mt-1">
                                    ${revenue.toFixed(2)} revenue
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Recent Activity */}
                      <div>
                        <h4 className="font-medium mb-3">Recent Submissions</h4>
                        <div className="space-y-2">
                          {businesses
                            .sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
                            .slice(0, 5)
                            .map((business: any) => (
                              <div key={business.id} className="flex items-center justify-between p-3 border rounded">
                                <div>
                                  <span className="font-medium">{business.name}</span>
                                  <span className="text-sm text-gray-600 ml-2">
                                    {new Date(business.submittedAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex gap-2">
                                  <Badge className={
                                    business.status === 'approved' ? 'bg-green-100 text-green-800' :
                                    business.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    business.status === 'featured' ? 'bg-purple-100 text-purple-800' :
                                    'bg-gray-100 text-gray-800'
                                  }>
                                    {business.status}
                                  </Badge>
                                  <Badge variant="outline">
                                    {business.tier === 'free' ? 'Free' :
                                     business.tier === 'tier2' ? 'Enhanced' :
                                     business.tier === 'tier3' ? 'Featured' : 'Free'}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Activity size={48} className="mx-auto mb-4 text-gray-400" />
                      <p>No analytics data yet</p>
                      <p className="text-sm mt-2">Analytics will appear as businesses are added</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="card-performance-metrics">
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Key platform performance indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 border rounded">
                      <div className="text-2xl font-bold text-blue-600">
                        {stats.weeklySubscribers}
                      </div>
                      <div className="text-sm font-medium">Weekly Subscribers</div>
                      <div className="text-xs text-gray-500">Newsletter signups</div>
                    </div>
                    <div className="p-4 border rounded">
                      <div className="text-2xl font-bold text-green-600">
                        ${stats.totalRevenue.toLocaleString()}
                      </div>
                      <div className="text-sm font-medium">Total Revenue</div>
                      <div className="text-xs text-gray-500">From paid tiers</div>
                    </div>
                    <div className="p-4 border rounded">
                      <div className="text-2xl font-bold text-purple-600">
                        {businesses ? Math.round((businesses.filter((b: any) => b.status === 'approved' || b.status === 'featured').length / businesses.length) * 100) || 0 : 0}%
                      </div>
                      <div className="text-sm font-medium">Approval Rate</div>
                      <div className="text-xs text-gray-500">Pending → Approved</div>
                    </div>
                    <div className="p-4 border rounded">
                      <div className="text-2xl font-bold text-teal-600">
                        {stats.totalCities}
                      </div>
                      <div className="text-sm font-medium">Active Cities</div>
                      <div className="text-xs text-gray-500">With businesses</div>
                    </div>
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

          {/* About Page Statistics Tab */}
          <TabsContent value="about-stats" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-about-stats-management">
                <CardHeader>
                  <CardTitle>About Page Statistics Management</CardTitle>
                  <CardDescription>Configure the statistics displayed on the About page</CardDescription>
                </CardHeader>
                <CardContent>
                  <AboutPageStats />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Bing Webmaster Tools Setup Tab */}
          <TabsContent value="bing" className="mt-8">
            <div className="space-y-6">
              <Card data-testid="card-bing-setup">
                <CardHeader>
                  <CardTitle>Bing Webmaster Tools Integration</CardTitle>
                  <CardDescription>Set up Bing search engine integration and URL submission</CardDescription>
                </CardHeader>
                <CardContent>
                  <BingSetup />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Home Page Management Tab */}
          {/* Business Spotlight Management Tab */}
          <TabsContent value="spotlight" className="mt-8">
            <BusinessSpotlightManagement />
          </TabsContent>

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