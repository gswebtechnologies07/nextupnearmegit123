import React, { useState } from "react";
import { useLocation } from "wouter";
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
import { 
  AlertTriangle, 
  Shield, 
  Settings,
  Activity,
  Star,
  MapPin,
  Building2,
  BarChart3,
  Users,
  Mail,
  CreditCard,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  Plus,
  Filter,
  Tag,
  Database,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import ManualBusinessCreation from "@/components/admin/manual-business-creation";
import PopularCitiesManagement from "@/components/admin/popular-cities-management";
import BusinessDetailPanel from "@/components/admin/business-detail-panel";
import CategoryManagement from "@/components/admin/category-management";
import FeaturedSlotManagement from "@/components/admin/featured-slot-management";
import ContentManagement from "@/components/admin/content-management";
import StatisticsManagement from "@/components/admin/statistics-management";
import UserManagement from "@/components/admin/user-management";
import PaymentManagement from "@/components/admin/payment-management";
import StaticContentManagement from "@/components/admin/static-content-management";
import CitiesManagement from "@/components/admin/cities-management";
import EmailAlertsManagement from "@/components/admin/email-alerts-management";

interface BusinessListing {
  id: string;
  name: string;
  city: string;
  state: string;
  category: string;
  subcategory: string;
  status: string;
  tier: string;
  submittedAt: string;
  ownerEmail: string;
  phone?: string;
  adminNotes?: string;
  openingDate?: string;
  address: string;
  description: string;
}

interface AdminStats {
  totalListings: number;
  liveListings: number;
  featuredListings: number;
  pendingReview: number;
  totalCities: number;
  totalRevenue: number;
  weeklySubscribers: number;
}

export default function AdminConsole() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("submissions");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessListing | null>(null);
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check admin authentication
  const checkAuth = () => {
    const token = localStorage.getItem('admin_token');
    const username = localStorage.getItem('admin_user');
    
    if (!token || !username) {
      setLocation('/admin/login');
      return false;
    }
    return true;
  };

  // Run auth check on component mount
  React.useEffect(() => {
    checkAuth();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    toast({
      title: 'Logged Out',
      description: 'You have been logged out successfully.',
    });
    setLocation('/admin/login');
  };

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    staleTime: 30000,
  });

  // Fetch businesses for management
  const { data: businessesData, isLoading: businessesLoading } = useQuery({
    queryKey: ['/api/admin/businesses', statusFilter, searchTerm, currentPage],
    queryFn: async (): Promise<{ businesses: BusinessListing[], total: number }> => {
      const response = await apiRequest('GET', `/api/admin/businesses?status=${statusFilter}&search=${searchTerm}&page=${currentPage}&limit=${itemsPerPage}`);
      return response.json();
    },
    staleTime: 10000,
  });

  const businesses = businessesData?.businesses || [];
  const totalBusinesses = businessesData?.total || 0;
  const totalPages = Math.ceil(totalBusinesses / itemsPerPage);

  // Status update mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: string; reason?: string }) => {
      return apiRequest("PATCH", `/api/admin/businesses/${id}/status`, { status, reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Status Updated",
        description: "Business status has been updated successfully.",
      });
    },
  });

  // Bulk actions mutation
  const bulkActionMutation = useMutation({
    mutationFn: async ({ ids, action, reason }: { ids: string[]; action: string; reason?: string }) => {
      // For bulk actions, we'll call individual status updates for now
      const promises = ids.map(id => 
        apiRequest("PATCH", `/api/admin/businesses/${id}/status`, { status: action, reason })
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Bulk Action Complete",
        description: "Selected businesses have been updated.",
      });
    },
  });

  // Delete business mutation
  const deleteBusiness = useMutation({
    mutationFn: async (businessId: string) => {
      return apiRequest("DELETE", `/api/admin/businesses/${businessId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Business Deleted",
        description: "Business listing has been permanently deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Could not delete business listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Get detailed business view
  const { data: businessDetail, isLoading: detailLoading } = useQuery({
    queryKey: ['/api/admin/businesses', selectedBusiness?.id, 'detail'],
    queryFn: async () => {
      if (!selectedBusiness?.id) return null;
      const response = await apiRequest('GET', `/api/admin/businesses/${selectedBusiness.id}/detail`);
      return response.json();
    },
    enabled: !!selectedBusiness?.id,
  });

  // Handle delete with confirmation
  const handleDeleteBusiness = (business: BusinessListing) => {
    if (confirm(`Are you sure you want to permanently delete "${business.name}"? This action cannot be undone.`)) {
      deleteBusiness.mutate(business.id);
    }
  };

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchTerm]);

  // Open business detail panel
  const openBusinessDetail = (business: any) => {
    setSelectedBusiness(business);
    setIsDetailPanelOpen(true);
  };

  const closeBusinessDetail = () => {
    setSelectedBusiness(null);
    setIsDetailPanelOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'featured': return 'bg-purple-100 text-purple-800';
      case 'flagged': return 'bg-red-100 text-red-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'recently_opened': return 'bg-teal-100 text-teal-800';
      case 'coming_soon': return 'bg-indigo-100 text-indigo-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending', label: 'Pending Review' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'approved', label: 'Approved/Live' },
    { value: 'featured', label: 'Featured' },
    { value: 'flagged', label: 'Flagged/Reported' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'recently_opened', label: 'Recently Opened' },
    { value: 'coming_soon', label: 'Coming Soon' },
    { value: 'expired', label: 'Expired' },
  ];

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="container mx-auto py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Console</h1>
              <p className="text-gray-600 mt-2">Manage listings, moderation, and platform operations</p>
            </div>
            <div className="flex gap-2">

              <Button
                variant="outline"
                onClick={() => setLocation('/admin/settings')}
                className="text-gray-600 hover:text-gray-700"
                data-testid="admin-settings-btn"
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                data-testid="admin-logout-btn"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-11 mb-8">
            <TabsTrigger value="submissions" data-testid="tab-submissions">
              <Clock className="w-4 h-4 mr-2" />
              Submissions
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
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="payments" data-testid="tab-payments">
              <CreditCard className="w-4 h-4 mr-2" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="categories" data-testid="tab-categories">
              <Tag className="w-4 h-4 mr-2" />
              Categories
            </TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">
              <FileText className="w-4 h-4 mr-2" />
              Content
            </TabsTrigger>
            <TabsTrigger value="emails" data-testid="tab-emails">
              <Mail className="w-4 h-4 mr-2" />
              Email & Alerts
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics & Stats
            </TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* A) LISTINGS & MODERATION - Submission Queues */}
          <TabsContent value="submissions">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Submission Queues
                  </CardTitle>
                  <CardDescription>
                    Review and manage business submissions by status
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Queue Overview Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-yellow-600">
                          {businesses.filter((b: any) => b.status === 'pending').length}
                        </div>
                        <div className="text-sm text-gray-600">Pending Review</div>
                        <div className="text-xs text-yellow-600 mt-1">Free submissions</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {businesses.filter((b: any) => b.status === 'under_review').length}
                        </div>
                        <div className="text-sm text-gray-600">Under Review</div>
                        <div className="text-xs text-blue-600 mt-1">Paid auto-published</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {businesses.filter((b: any) => b.status === 'flagged').length}
                        </div>
                        <div className="text-sm text-gray-600">Flagged/Reported</div>
                        <div className="text-xs text-red-600 mt-1">Needs attention</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {businesses.filter((b: any) => b.status === 'duplicate_suspected').length}
                        </div>
                        <div className="text-sm text-gray-600">Duplicate Suspected</div>
                        <div className="text-xs text-purple-600 mt-1">Needs merge/review</div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Filters and Search */}
                  <div className="flex gap-4 mb-6">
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
                        {statusOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Business Submissions Table */}
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">
                            <input type="checkbox" />
                          </TableHead>
                          <TableHead>Business</TableHead>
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
                            <TableCell>
                              <input type="checkbox" />
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{business.name}</div>
                                <div className="text-sm text-gray-600 truncate max-w-xs">
                                  {business.description}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <div>{business.city}, {business.state}</div>
                                <div className="text-sm text-gray-600">{business.address}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{business.category}</div>
                                <div className="text-sm text-gray-600">{business.subcategory}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(business.status)}>
                                {business.status.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {business.tier === 'free' ? 'Free' :
                                 business.tier === 'tier2' ? 'Enhanced ($9.99)' :
                                 business.tier === 'tier3' ? 'Featured ($29.99)' : 'Free'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {new Date(business.submittedAt).toLocaleDateString()}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Dialog onOpenChange={(open) => {
                                  if (!open) {
                                    setSelectedBusiness(null);
                                    setIsDetailPanelOpen(false);
                                  }
                                }}>
                                  <DialogTrigger asChild>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      onClick={() => {
                                        setSelectedBusiness(business);
                                        setIsDetailPanelOpen(true);
                                      }}
                                      data-testid={`view-detail-${business.id}`}
                                    >
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                    <DialogHeader>
                                      <DialogTitle>Complete Business Details: {business.name}</DialogTitle>
                                      <DialogDescription>
                                        Full submission details for approval and review
                                      </DialogDescription>
                                    </DialogHeader>
                                    {businessDetail ? (
                                      <div className="space-y-6 py-4">
                                        <div className="grid grid-cols-2 gap-6">
                                          <div>
                                            <h3 className="font-semibold mb-3">Basic Information</h3>
                                            <div className="space-y-2 text-sm">
                                              <div><strong>Business Name:</strong> {businessDetail.name}</div>
                                              <div><strong>Category:</strong> {businessDetail.category}</div>
                                              <div><strong>Subcategory:</strong> {businessDetail.subcategory}</div>
                                              <div><strong>Address:</strong> {businessDetail.address}</div>
                                              <div><strong>City, State:</strong> {businessDetail.city}, {businessDetail.state}</div>
                                              <div><strong>Phone:</strong> {businessDetail.phone || 'Not provided'}</div>
                                              <div><strong>Owner Email:</strong> {businessDetail.ownerEmail}</div>
                                              <div><strong>Website:</strong> {businessDetail.website || 'Not provided'}</div>
                                            </div>
                                          </div>
                                          <div>
                                            <h3 className="font-semibold mb-3">Status & Tier</h3>
                                            <div className="space-y-2 text-sm">
                                              <div><strong>Current Status:</strong> 
                                                <Badge className={`ml-2 ${getStatusColor(businessDetail.status)}`}>
                                                  {businessDetail.status.replace('_', ' ')}
                                                </Badge>
                                              </div>
                                              <div><strong>Tier:</strong>
                                                <Badge variant="outline" className="ml-2">
                                                  {businessDetail.tier === 'free' ? 'Free' :
                                                   businessDetail.tier === 'tier2' ? 'Enhanced ($9.99)' :
                                                   businessDetail.tier === 'tier3' ? 'Featured ($29.99)' : 'Free'}
                                                </Badge>
                                              </div>
                                              <div><strong>Opening Date:</strong> {businessDetail.openingDate ? new Date(businessDetail.openingDate).toLocaleDateString() : 'Not specified'}</div>
                                              <div><strong>Submitted:</strong> {new Date(businessDetail.submittedAt).toLocaleDateString()}</div>
                                              <div><strong>Last Updated:</strong> {new Date(businessDetail.updatedAt).toLocaleDateString()}</div>
                                            </div>
                                          </div>
                                        </div>
                                        
                                        <div>
                                          <h3 className="font-semibold mb-3">Business Description</h3>
                                          <p className="text-sm bg-gray-50 p-3 rounded">
                                            {businessDetail.description || 'No description provided'}
                                          </p>
                                        </div>

                                        {businessDetail.socialMedia && (
                                          <div>
                                            <h3 className="font-semibold mb-3">Social Media Links</h3>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                              {businessDetail.socialMedia.facebook && <div><strong>Facebook:</strong> {businessDetail.socialMedia.facebook}</div>}
                                              {businessDetail.socialMedia.instagram && <div><strong>Instagram:</strong> {businessDetail.socialMedia.instagram}</div>}
                                              {businessDetail.socialMedia.twitter && <div><strong>Twitter:</strong> {businessDetail.socialMedia.twitter}</div>}
                                              {businessDetail.socialMedia.linkedin && <div><strong>LinkedIn:</strong> {businessDetail.socialMedia.linkedin}</div>}
                                            </div>
                                          </div>
                                        )}

                                        {businessDetail.adminNotes && (
                                          <div>
                                            <h3 className="font-semibold mb-3">Admin Notes</h3>
                                            <p className="text-sm bg-yellow-50 p-3 rounded border-l-4 border-yellow-400">
                                              {businessDetail.adminNotes}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <div className="py-8 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                                        <p className="mt-2 text-sm text-gray-600">Loading business details...</p>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant="outline" data-testid={`edit-${business.id}`}>
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                      <DialogTitle>Review: {business.name}</DialogTitle>
                                      <DialogDescription>
                                        Update status and add admin notes
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4 py-4">
                                      <div className="grid grid-cols-2 gap-4">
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
                                              <SelectItem value="rejected">Rejected</SelectItem>
                                              <SelectItem value="under_review">Under Review</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium">Tier</label>
                                          <Select
                                            value={selectedBusiness?.tier || business.tier}
                                            onValueChange={(value) => setSelectedBusiness({...business, tier: value})}
                                          >
                                            <SelectTrigger>
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="free">Free</SelectItem>
                                              <SelectItem value="tier2">Enhanced ($9.99)</SelectItem>
                                              <SelectItem value="tier3">Featured ($29.99)</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">Admin Notes</label>
                                        <Textarea
                                          placeholder="Add review notes..."
                                          value={selectedBusiness?.adminNotes || business.adminNotes || ''}
                                          onChange={(e) => setSelectedBusiness({...business, adminNotes: e.target.value})}
                                        />
                                      </div>
                                    </div>
                                    <DialogFooter>
                                      <Button
                                        onClick={() => {
                                          if (selectedBusiness) {
                                            updateStatusMutation.mutate({
                                              id: business.id,
                                              status: selectedBusiness.status,
                                              reason: selectedBusiness.adminNotes
                                            });
                                          }
                                        }}
                                        disabled={updateStatusMutation.isPending}
                                      >
                                        {updateStatusMutation.isPending ? 'Saving...' : 'Save Changes'}
                                      </Button>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                                
                                {/* Quick Actions for Pending */}
                                {business.status === 'pending' && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => updateStatusMutation.mutate({
                                        id: business.id,
                                        status: 'approved',
                                        reason: 'Quick approved'
                                      })}
                                      data-testid={`approve-${business.id}`}
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => updateStatusMutation.mutate({
                                        id: business.id,
                                        status: 'rejected',
                                        reason: 'Quick rejected'
                                      })}
                                      data-testid={`reject-${business.id}`}
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDeleteBusiness(business)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  data-testid={`delete-${business.id}`}
                                  disabled={deleteBusiness.isPending}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {businesses.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <AlertTriangle size={48} className="mx-auto mb-4 text-gray-400" />
                      <p>No submissions found</p>
                      <p className="text-sm mt-2">
                        {statusFilter !== 'all' 
                          ? `No businesses with status "${statusFilter}"`
                          : 'All submissions will appear here for review'
                        }
                      </p>
                    </div>
                  )}
                </CardContent>
                
                {/* Pagination Controls */}
                {totalBusinesses > 0 && (
                  <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalBusinesses)} of {totalBusinesses} listings
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage <= 1}
                        data-testid="pagination-prev"
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Previous
                      </Button>
                      
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const pageNum = i + 1;
                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              data-testid={`pagination-${pageNum}`}
                            >
                              {pageNum}
                            </Button>
                          );
                        })}
                        {totalPages > 5 && <span className="px-2 text-gray-500">...</span>}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage >= totalPages}
                        data-testid="pagination-next"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </TabsContent>

          {/* Manual Business Creation Tab */}
          <TabsContent value="moderation">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Manual Business Creation</CardTitle>
                  <CardDescription>Create business listings directly for Atlanta launch</CardDescription>
                </CardHeader>
                <CardContent>
                  <ManualBusinessCreation />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Duplicate Detection & Merge</CardTitle>
                  <CardDescription>Review potential duplicates and manage merges</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <Building2 size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>No duplicates detected</p>
                    <p className="text-sm mt-2">Potential duplicates will appear here for review</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Add remaining tabs based on the comprehensive feature list */}
          <TabsContent value="featured">
            <FeaturedSlotManagement />
          </TabsContent>

          <TabsContent value="cities">
            <CitiesManagement />
          </TabsContent>

          <TabsContent value="users">
            <UserManagement />
          </TabsContent>

          <TabsContent value="payments">
            <PaymentManagement />
          </TabsContent>

          <TabsContent value="categories">
            <CategoryManagement />
          </TabsContent>

          <TabsContent value="content">
            <StaticContentManagement />
          </TabsContent>

          <TabsContent value="emails">
            <EmailAlertsManagement />
          </TabsContent>

          <TabsContent value="analytics">
            <StatisticsManagement />
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Platform Settings</CardTitle>
                  <CardDescription>Configure pricing, policies, and system settings</CardDescription>
                </CardHeader>
                <CardContent>
                  <p>Platform settings - coming soon</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Business Detail Panel */}
        {selectedBusiness && (
          <BusinessDetailPanel
            business={selectedBusiness}
            isOpen={isDetailPanelOpen}
            onClose={closeBusinessDetail}
          />
        )}
      </div>
    </div>
  );
}