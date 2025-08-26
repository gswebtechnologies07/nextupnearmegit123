import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  Trash2,
  Lock,
  Key,
  Shield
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
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showFirstLoginPrompt, setShowFirstLoginPrompt] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if user is authenticated and detect first login
  useEffect(() => {
    const token = localStorage.getItem("business_token");
    if (!token) {
      setLocation("/business/login");
      return;
    }
    
    // Check if this is their first login
    const hasChangedPassword = localStorage.getItem("business_password_changed");
    if (!hasChangedPassword) {
      setShowFirstLoginPrompt(true);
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
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      
      return response.json();
    },
    retry: false,
  });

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

  // Password change mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const token = localStorage.getItem("business_token");
      if (!token) {
        throw new Error("No auth token found");
      }

      const response = await apiRequest("POST", "/api/business/change-password", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });

      return response;
    },
    onSuccess: () => {
      toast({
        title: "Password Changed",
        description: "Your password has been updated successfully!",
      });
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowPasswordChange(false);
      setShowFirstLoginPrompt(false);
      localStorage.setItem("business_password_changed", "true");
    },
    onError: (error: any) => {
      toast({
        title: "Password Change Failed",
        description: error.message || "Failed to change password",
        variant: "destructive",
      });
    },
  });

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast({
        title: "Missing Information",
        description: "Please fill in all password fields",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Passwords Don't Match",
        description: "New password and confirmation password must match",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword.length < 8 || 
        !/[A-Z]/.test(passwordData.newPassword) || 
        !/[a-z]/.test(passwordData.newPassword) || 
        !/\d/.test(passwordData.newPassword)) {
      toast({
        title: "Password Too Weak",
        description: "Password must be at least 8 characters with uppercase, lowercase, and number",
        variant: "destructive",
      });
      return;
    }

    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    });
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
    <div className="min-h-screen bg-gray-50">{/* No header for business dashboard */}
      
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
                  {dashboardData?.business.name || "Your Business"}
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
                        <p className="text-2xl font-bold text-gray-900">{dashboardData?.analytics.views.toLocaleString() || "0"}</p>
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
                        <p className="text-2xl font-bold text-gray-900">{dashboardData?.analytics.follows || "0"}</p>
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
                        <p className="text-2xl font-bold text-gray-900">+{dashboardData?.analytics.weeklyGrowth || "0"}%</p>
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
                          {dashboardData?.business.openingDate 
                            ? Math.ceil((new Date(dashboardData.business.openingDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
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
                  {dashboardData?.notifications.map((notification) => (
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
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        toast({
                          title: "Coming Soon",
                          description: "Listing edit functionality is being developed. Contact support for urgent changes.",
                        });
                      }}
                      data-testid="button-edit-listing"
                    >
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
                        <div><strong>Name:</strong> {dashboardData?.business.name}</div>
                        <div><strong>Category:</strong> {dashboardData?.business.category}</div>
                        <div><strong>Opening Date:</strong> {dashboardData?.business.openingDate 
                          ? new Date(dashboardData.business.openingDate).toLocaleDateString()
                          : "To be determined"
                        }</div>
                        <div><strong>Status:</strong> <Badge variant="outline">{dashboardData?.business.status}</Badge></div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-dark-navy mb-3">Contact Details</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center"><Mail className="w-4 h-4 mr-2" />{dashboardData?.business.email}</div>
                        <div className="flex items-center"><Phone className="w-4 h-4 mr-2" />{dashboardData?.business.phone}</div>
                        <div className="flex items-center"><MapPin className="w-4 h-4 mr-2" />{dashboardData?.business.address}, {dashboardData?.business.city}</div>
                        {dashboardData?.business.website && (
                          <div className="flex items-center"><Globe className="w-4 h-4 mr-2" />{dashboardData.business.website}</div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-dark-navy mb-3">Description</h3>
                    <p className="text-slate-custom">{dashboardData?.business.description}</p>
                  </div>

                  {dashboardData?.business.specialOffers && (
                    <div>
                      <h3 className="font-semibold text-dark-navy mb-3">Special Offers</h3>
                      <p className="text-slate-custom">{dashboardData.business.specialOffers}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Photo Management Section - Featured Tier Only */}
              {dashboardData?.business.tier === "tier3" && (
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
                      {dashboardData?.business.images && dashboardData.business.images.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                          {dashboardData.business.images.map((image, index) => (
                            <div key={index} className="relative group">
                              <img 
                                src={image} 
                                alt={`${dashboardData.business.name} photo ${index + 1}`}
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
                        <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                          <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);
                              if (files.length > 2) {
                                toast({
                                  title: "Too Many Files",
                                  description: "Please select up to 2 images only.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              setUploadedImages(files);
                            }}
                            className="block w-full text-sm text-gray-500
                              file:mr-4 file:py-2 file:px-4
                              file:rounded-full file:border-0
                              file:text-sm file:font-semibold
                              file:bg-teal-accent file:text-white
                              hover:file:bg-teal-accent/90
                              cursor-pointer"
                            data-testid="input-photo-upload"
                          />
                          <p className="text-sm text-gray-500 mt-2">
                            Select up to 2 photos (JPEG, PNG, WebP - Max 5MB each)
                          </p>
                        </div>
                        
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
              {/* First Login Security Prompt */}
              {showFirstLoginPrompt && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <Shield className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    <strong>Security Recommendation:</strong> For your account security, please change your temporary password to something only you know.
                    <Button 
                      onClick={() => setShowPasswordChange(true)}
                      className="ml-3 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-1 text-sm"
                      data-testid="button-change-password-prompt"
                    >
                      Change Password Now
                    </Button>
                  </AlertDescription>
                </Alert>
              )}

              {/* Account Security */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Lock className="w-5 h-5 mr-2" />
                    Account Security
                  </CardTitle>
                  <CardDescription>Manage your login credentials and account security</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Key className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-medium text-gray-900">Password</p>
                        <p className="text-sm text-gray-600">Keep your account secure with a strong password</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setShowPasswordChange(!showPasswordChange)}
                      data-testid="button-toggle-password-change"
                    >
                      {showPasswordChange ? "Cancel" : "Change Password"}
                    </Button>
                  </div>

                  {showPasswordChange && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Change Password</CardTitle>
                        <CardDescription>Enter your current password and choose a new secure password</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                          <div>
                            <Label htmlFor="current-password">Current Password</Label>
                            <Input
                              id="current-password"
                              type="password"
                              value={passwordData.currentPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                              placeholder="Enter your current password"
                              data-testid="input-current-password"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="new-password">New Password</Label>
                            <Input
                              id="new-password"
                              type="password"
                              value={passwordData.newPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                              placeholder="Enter your new password"
                              data-testid="input-new-password"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Must be at least 8 characters with uppercase, lowercase, and number
                            </p>
                          </div>
                          
                          <div>
                            <Label htmlFor="confirm-password">Confirm New Password</Label>
                            <Input
                              id="confirm-password"
                              type="password"
                              value={passwordData.confirmPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                              placeholder="Confirm your new password"
                              data-testid="input-confirm-password"
                            />
                          </div>
                          
                          <div className="flex gap-3 pt-4">
                            <Button
                              type="submit"
                              disabled={changePasswordMutation.isPending}
                              className="bg-primary hover:bg-primary/90"
                              data-testid="button-submit-password-change"
                            >
                              {changePasswordMutation.isPending ? (
                                <>
                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                  Updating...
                                </>
                              ) : (
                                <>
                                  <Lock className="w-4 h-4 mr-2" />
                                  Update Password
                                </>
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setShowPasswordChange(false);
                                setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
                              }}
                              disabled={changePasswordMutation.isPending}
                              data-testid="button-cancel-password-change"
                            >
                              Cancel
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  )}

                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-gray-900 mb-3">Account Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Login Email:</span>
                        <span className="text-gray-900">{dashboardData?.business.email || dashboardData?.business.ownerEmail}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Business Tier:</span>
                        <Badge className="bg-yellow-100 text-yellow-800">
                          <Crown className="w-3 h-3 mr-1" />
                          Featured
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Account Status:</span>
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Additional Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Additional Settings</CardTitle>
                  <CardDescription>More account management features coming soon</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-dark-navy mb-2">More Features Coming Soon</h3>
                    <p className="text-slate-custom mb-4">Additional account management and notification preferences will be available soon.</p>
                    <Link href="/contact">
                      <Button variant="outline" data-testid="button-contact-support-settings">
                        Contact Support for Help
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <ScrollToTop />
    </div>
  );
}