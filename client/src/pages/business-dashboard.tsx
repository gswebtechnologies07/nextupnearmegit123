import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building, 
  Crown, 
  Edit, 
  Eye, 
  Calendar, 
  MapPin, 
  Mail, 
  Phone, 
  Globe, 
  Star,
  TrendingUp,
  Users,
  Bell,
  Settings,
  LogOut,
  AlertCircle,
  CheckCircle,
  Camera,
  Upload,
  Trash2
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { type Business } from "@shared/schema";
import ScrollToTop from "@/components/ui/scroll-to-top";
import { ImageUpload } from "@/components/ui/image-upload";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface BusinessDashboardData {
  business: Business;
  analytics: {
    views: number;
    clicks: number;
    follows: number;
    weeklyGrowth: number;
  };
  notifications: Array<{
    id: string;
    type: "info" | "warning" | "success";
    message: string;
    date: string;
  }>;
}

export default function BusinessDashboard() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem("business_token");
    if (!token) {
      setLocation("/business/login");
    }
  }, [setLocation]);

  const { data: dashboardData, isLoading } = useQuery<BusinessDashboardData>({
    queryKey: ['/api/business/dashboard'],
    queryFn: async () => {
      const token = localStorage.getItem("business_token");
      if (!token) {
        throw new Error("No auth token found");
      }
      
      const response = await fetch("/api/business/dashboard", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      
      return response.json();
    },
    retry: false,
  });

  // Mock data for development
  const mockData: BusinessDashboardData = {
    business: {
      id: "featured-1",
      name: "Austin Coffee Roasters",
      category: "Food & Dining",
      city: "Austin",
      state: "TX",
      zipCode: "78701",
      status: "approved",
      submittedAt: new Date("2025-01-15"),
      expiresAt: new Date("2025-03-15"),
      listingType: "business",
      tier: "tier3",
      isFeatured: true,
      isJustOpened: false,
      isSponsored: false,
      isVerified: true,
      flagCount: 0,
      flagReasons: null,
      lastStatusChange: new Date("2025-01-16"),
      openingDate: new Date("2025-02-01"),
      eventDate: null,
      eventEndDate: null,
      extendedVisibilityDays: 30,
      email: "hello@austincoffeeroasters.com",
      phone: "(512) 555-0123",
      address: "123 Coffee Street",
      description: "Artisanal coffee roastery bringing premium, locally-sourced beans to downtown Austin",
      website: "https://austincoffeeroasters.com",
      socialMedia: null,
      ownerName: "Sarah Johnson",
      ownerEmail: "sarah@austincoffeeroasters.com",
      specialOffers: "20% off grand opening week + free coffee tastings",
      images: [],
      statusHistory: null,
      categoryFlagged: false,
      adminNotes: null,
      duplicateReportId: null,
      automaticTransitions: true
    },
    analytics: {
      views: 2847,
      clicks: 342,
      follows: 156,
      weeklyGrowth: 23
    },
    notifications: [
      {
        id: "1",
        type: "success",
        message: "Your listing has been approved and is now live!",
        date: "2025-01-16"
      },
      {
        id: "2",
        type: "info",
        message: "Your opening date is approaching. Don't forget to update your status.",
        date: "2025-01-18"
      }
    ]
  };

  const currentData = dashboardData || mockData;

  const handleLogout = () => {
    localStorage.removeItem("business_token");
    setLocation("/business/login");
  };

  // Photo upload mutation for Featured tier businesses
  const uploadPhotosMutation = useMutation({
    mutationFn: async (images: File[]) => {
      const token = localStorage.getItem("business_token");
      if (!token) {
        throw new Error("No auth token found");
      }

      const formData = new FormData();
      images.forEach((image, index) => {
        formData.append(`image${index}`, image);
      });

      const response = await fetch("/api/business/upload-photos", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload photos");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Photos uploaded successfully!",
      });
      setUploadedImages([]);
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard'] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePhotoUpload = () => {
    if (uploadedImages.length === 0) {
      toast({
        title: "No Images Selected",
        description: "Please select at least one image to upload.",
        variant: "destructive",
      });
      return;
    }
    uploadPhotosMutation.mutate(uploadedImages);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Building className="w-12 h-12 text-primary-blue mx-auto mb-4" />
          <p className="text-slate-custom">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Dashboard Header */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-primary-blue p-3 rounded-full">
                <Building className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-dark-navy" data-testid="business-name">
                  {currentData.business.name}
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-yellow-100 text-yellow-800">
                    <Crown className="w-3 h-3 mr-1" />
                    Featured Listing
                  </Badge>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                </div>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="text-red-600 border-red-600 hover:bg-red-50"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </section>

      {/* Dashboard Content */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="listing" data-testid="tab-listing">My Listing</TabsTrigger>
              <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
              <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Eye className="h-8 w-8 text-blue-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Total Views</p>
                        <p className="text-2xl font-bold text-gray-900">{currentData.analytics.views.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Users className="h-8 w-8 text-green-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Followers</p>
                        <p className="text-2xl font-bold text-gray-900">{currentData.analytics.follows}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <TrendingUp className="h-8 w-8 text-purple-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Weekly Growth</p>
                        <p className="text-2xl font-bold text-gray-900">+{currentData.analytics.weeklyGrowth}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Calendar className="h-8 w-8 text-orange-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Days Until Opening</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {currentData.business.openingDate 
                            ? Math.ceil((new Date(currentData.business.openingDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                            : "TBD"
                          }
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Notifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Bell className="w-5 h-5 mr-2" />
                    Recent Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentData.notifications.map((notification) => (
                    <div key={notification.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      {notification.type === "success" && <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />}
                      {notification.type === "warning" && <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />}
                      {notification.type === "info" && <Bell className="w-5 h-5 text-blue-600 mt-0.5" />}
                      <div className="flex-1">
                        <p className="text-sm text-dark-navy">{notification.message}</p>
                        <p className="text-xs text-slate-custom mt-1">{notification.date}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="listing" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Listing Details</CardTitle>
                    <Button variant="outline" data-testid="button-edit-listing">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Listing
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-dark-navy mb-3">Basic Information</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>Name:</strong> {currentData.business.name}</div>
                        <div><strong>Category:</strong> {currentData.business.category}</div>
                        <div><strong>Opening Date:</strong> {currentData.business.openingDate 
                          ? new Date(currentData.business.openingDate).toLocaleDateString()
                          : "To be determined"
                        }</div>
                        <div><strong>Status:</strong> <Badge variant="outline">{currentData.business.status}</Badge></div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-dark-navy mb-3">Contact Details</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center"><Mail className="w-4 h-4 mr-2" />{currentData.business.email}</div>
                        <div className="flex items-center"><Phone className="w-4 h-4 mr-2" />{currentData.business.phone}</div>
                        <div className="flex items-center"><MapPin className="w-4 h-4 mr-2" />{currentData.business.address}, {currentData.business.city}</div>
                        {currentData.business.website && (
                          <div className="flex items-center"><Globe className="w-4 h-4 mr-2" />{currentData.business.website}</div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-dark-navy mb-3">Description</h3>
                    <p className="text-slate-custom">{currentData.business.description}</p>
                  </div>

                  {currentData.business.specialOffers && (
                    <div>
                      <h3 className="font-semibold text-dark-navy mb-3">Special Offers</h3>
                      <p className="text-slate-custom">{currentData.business.specialOffers}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Photo Management Section - Featured Tier Only */}
              {currentData.business.tier === "tier3" && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Camera className="w-5 h-5 text-primary" />
                        <div>
                          <CardTitle>Photo Gallery Management</CardTitle>
                          <CardDescription>Add up to 2 additional photos to showcase your business</CardDescription>
                        </div>
                      </div>
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                        <Crown className="w-3 h-3 mr-1" />
                        Featured Tier
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Current Images Display */}
                    <div>
                      <h3 className="font-semibold text-dark-navy mb-3">Current Photos</h3>
                      {currentData.business.images && currentData.business.images.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                          {currentData.business.images.map((image, index) => (
                            <div key={index} className="relative group">
                              <img 
                                src={image} 
                                alt={`${currentData.business.name} photo ${index + 1}`}
                                className="w-full h-32 object-cover rounded-lg border border-gray-200"
                              />
                              <Button
                                size="sm"
                                variant="destructive"
                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-8 w-8"
                                onClick={() => {
                                  toast({
                                    title: "Contact Support",
                                    description: "Please contact support to remove photos from your listing.",
                                  });
                                }}
                                data-testid={`button-remove-photo-${index}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
                          <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-slate-custom">No photos uploaded yet</p>
                        </div>
                      )}
                    </div>

                    {/* Photo Upload Section */}
                    <div>
                      <h3 className="font-semibold text-dark-navy mb-3">Add New Photos</h3>
                      <div className="space-y-4">
                        <ImageUpload
                          value={uploadedImages}
                          onChange={setUploadedImages}
                          maxFiles={2}
                          maxSizeMB={5}
                          className="border-2 border-dashed border-gray-200 rounded-lg p-6"
                        />
                        
                        {uploadedImages.length > 0 && (
                          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <Upload className="w-4 h-4 text-blue-600" />
                              <span className="text-sm text-blue-800">
                                {uploadedImages.length} photo{uploadedImages.length > 1 ? 's' : ''} ready to upload
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setUploadedImages([])}
                                disabled={uploadPhotosMutation.isPending}
                                data-testid="button-clear-photos"
                              >
                                Clear
                              </Button>
                              <Button
                                onClick={handlePhotoUpload}
                                disabled={uploadPhotosMutation.isPending}
                                size="sm"
                                className="bg-primary hover:bg-primary/90"
                                data-testid="button-upload-photos"
                              >
                                {uploadPhotosMutation.isPending ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                    Uploading...
                                  </>
                                ) : (
                                  <>
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload Photos
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 text-xs text-slate-400 space-y-1">
                        <p>• Upload up to 2 additional high-quality photos (JPEG, PNG, WebP)</p>
                        <p>• Maximum file size: 5MB per photo</p>
                        <p>• Photos will be displayed in your business listing</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Analytics</CardTitle>
                  <CardDescription>Track how your listing is performing</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-dark-navy mb-2">Detailed Analytics Coming Soon</h3>
                    <p className="text-slate-custom mb-4">We're building comprehensive analytics to help you track your listing performance.</p>
                    <p className="text-sm text-slate-400">Current stats are shown in the overview section.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                  <CardDescription>Manage your account preferences and notifications</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-dark-navy mb-2">Settings Panel Coming Soon</h3>
                    <p className="text-slate-custom mb-4">Advanced account management features are being developed.</p>
                    <Link href="/admin">
                      <Button variant="outline" data-testid="button-contact-support-settings">
                        Contact Support for Changes
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
}