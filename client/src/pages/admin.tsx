import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import StatusManagement from "@/components/admin/status-management";
import SocialMediaManagement from "@/components/admin/social-media-management";
import CategoryManagement from "@/components/admin/category-management";
import BusinessAccountManagement from "@/components/admin/business-account-management";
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
  DollarSign
} from "lucide-react";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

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
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <Database className="h-8 w-8 text-blue-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">1,247</p>
                  <p className="text-sm text-gray-600 mt-1">Total Listings</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <AlertTriangle className="h-8 w-8 text-yellow-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">23</p>
                  <p className="text-sm text-gray-600 mt-1">Pending Review</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <TrendingUp className="h-8 w-8 text-purple-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">156</p>
                  <p className="text-sm text-gray-600 mt-1">Featured</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <DollarSign className="h-8 w-8 text-green-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">$4,672</p>
                  <p className="text-sm text-gray-600 mt-1">Monthly Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <Activity className="h-8 w-8 text-green-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">98.2%</p>
                  <p className="text-sm text-gray-600 mt-1">Uptime</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <Users className="h-8 w-8 text-indigo-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">89</p>
                  <p className="text-sm text-gray-600 mt-1">Cities</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 w-full mb-8 bg-white shadow-sm border">
            <TabsTrigger value="overview" className="flex items-center space-x-2" data-testid="tab-overview">
              <BarChart3 size={16} />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="listings" className="flex items-center space-x-2" data-testid="tab-listings">
              <Database size={16} />
              <span>Listings</span>
            </TabsTrigger>
            <TabsTrigger value="accounts" className="flex items-center space-x-2" data-testid="tab-accounts">
              <Users size={16} />
              <span>Accounts</span>
            </TabsTrigger>
            <TabsTrigger value="homepage" className="flex items-center space-x-2" data-testid="tab-homepage">
              <MapPin size={16} />
              <span>Home Page</span>
            </TabsTrigger>
            <TabsTrigger value="status" className="flex items-center space-x-2" data-testid="tab-status">
              <Settings size={16} />
              <span>Status</span>
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center space-x-2" data-testid="tab-social">
              <Users size={16} />
              <span>Social Media</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center space-x-2" data-testid="tab-categories">
              <AlertTriangle size={16} />
              <span>Categories</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest system activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                      <span className="text-sm">New business approved</span>
                      <Badge className="bg-green-100 text-green-800">5 min ago</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-yellow-50 rounded">
                      <span className="text-sm">Status transition processed</span>
                      <Badge className="bg-yellow-100 text-yellow-800">12 min ago</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                      <span className="text-sm">Social media updated</span>
                      <Badge className="bg-blue-100 text-blue-800">18 min ago</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                  <CardDescription>Platform performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Database Status</span>
                      <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">API Response Time</span>
                      <Badge className="bg-green-100 text-green-800">125ms</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Error Rate</span>
                      <Badge className="bg-green-100 text-green-800">0.1%</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Actions Needed</CardTitle>
                  <CardDescription>Items requiring attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-2 border-l-4 border-red-500 bg-red-50">
                      <p className="text-sm font-medium">3 flagged listings</p>
                      <p className="text-xs text-gray-600">Reported by users</p>
                    </div>
                    <div className="p-2 border-l-4 border-yellow-500 bg-yellow-50">
                      <p className="text-sm font-medium">12 duplicate checks</p>
                      <p className="text-xs text-gray-600">Need admin review</p>
                    </div>
                    <div className="p-2 border-l-4 border-blue-500 bg-blue-50">
                      <p className="text-sm font-medium">5 category requests</p>
                      <p className="text-xs text-gray-600">New categories to approve</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Status Distribution Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Listing Status Distribution</CardTitle>
                <CardDescription>Current status breakdown across all listings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded">
                    <div className="text-2xl font-bold text-green-600">847</div>
                    <div className="text-sm text-gray-600">Live</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded">
                    <div className="text-2xl font-bold text-purple-600">156</div>
                    <div className="text-sm text-gray-600">Featured</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="text-2xl font-bold text-blue-600">89</div>
                    <div className="text-sm text-gray-600">Coming Soon</div>
                  </div>
                  <div className="text-center p-3 bg-emerald-50 rounded">
                    <div className="text-2xl font-bold text-emerald-600">67</div>
                    <div className="text-sm text-gray-600">Recently Opened</div>
                  </div>
                  <div className="text-center p-3 bg-yellow-50 rounded">
                    <div className="text-2xl font-bold text-yellow-600">23</div>
                    <div className="text-sm text-gray-600">Pending</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <div className="text-2xl font-bold text-gray-600">45</div>
                    <div className="text-sm text-gray-600">Expired</div>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded">
                    <div className="text-2xl font-bold text-red-600">8</div>
                    <div className="text-sm text-gray-600">Flagged</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded">
                    <div className="text-2xl font-bold text-orange-600">12</div>
                    <div className="text-sm text-gray-600">Under Review</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Listings Management Tab */}
          <TabsContent value="listings" className="mt-8">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Listings Management</CardTitle>
                  <CardDescription>Create and manage all business and event listings</CardDescription>
                </CardHeader>
                <CardContent>
                  <ManualBusinessCreation />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Business Accounts Tab */}
          <TabsContent value="accounts" className="mt-8">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Featured Business Accounts</CardTitle>
                  <CardDescription>Manage dashboard accounts for Featured tier businesses</CardDescription>
                </CardHeader>
                <CardContent>
                  <BusinessAccountManagement />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Home Page Management Tab */}
          <TabsContent value="homepage" className="mt-8">
            <div className="space-y-6">
              {/* Popular Cities Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Popular Cities</CardTitle>
                  <CardDescription>Configure which cities appear in the home page dropdown (3-6 cities recommended)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Austin, TX</h4>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Denver, CO</h4>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Portland, OR</h4>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Seattle, WA</h4>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">San Francisco, CA</h4>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">New York, NY</h4>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button className="bg-primary hover:bg-primary/90">
                      <MapPin className="w-4 h-4 mr-2" />
                      Add New City
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Featured Categories Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Featured Categories</CardTitle>
                  <CardDescription>Configure the 4 main categories displayed on the home page</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="text-2xl">🍕</span>
                        <div>
                          <h4 className="font-medium">Food & Drink</h4>
                          <p className="text-sm text-gray-600">245 listings</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-red-100 text-red-800">Position 1</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="text-2xl">🛍️</span>
                        <div>
                          <h4 className="font-medium">Retail & Shopping</h4>
                          <p className="text-sm text-gray-600">189 listings</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-purple-100 text-purple-800">Position 2</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="text-2xl">✂️</span>
                        <div>
                          <h4 className="font-medium">Services</h4>
                          <p className="text-sm text-gray-600">134 listings</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-blue-100 text-blue-800">Position 3</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="text-2xl">💪</span>
                        <div>
                          <h4 className="font-medium">Fitness & Wellness</h4>
                          <p className="text-sm text-gray-600">98 listings</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-green-100 text-green-800">Position 4</Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button variant="outline">
                      <Settings className="w-4 h-4 mr-2" />
                      Reorder Categories
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Dropdown Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Dropdown Configuration</CardTitle>
                  <CardDescription>Configure Featured and Just Opened dropdown options</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Featured Businesses Dropdown</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">Show top 10 featured</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">Sort by tier level</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">Include city filter</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Just Opened Dropdown</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">Show last 30 days</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">Max 15 businesses</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">Sort by opening date</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button variant="outline">
                      <Settings className="w-4 h-4 mr-2" />
                      Configure Dropdown Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Status Management Tab */}
          <TabsContent value="status" className="mt-8">
            <StatusManagement />
          </TabsContent>

          {/* Social Media Management Tab */}
          <TabsContent value="social" className="mt-8">
            <SocialMediaManagement />
          </TabsContent>

          {/* Category Management Tab */}
          <TabsContent value="categories" className="mt-8">
            <CategoryManagement />
          </TabsContent>

          {/* Cities Tab */}
          <TabsContent value="cities" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>City Management</CardTitle>
                <CardDescription>Manage city launches and waitlists</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <MapPin size={48} className="mx-auto mb-4 text-gray-400" />
                  <p>City management features coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Analytics</CardTitle>
                <CardDescription>Detailed usage and performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <BarChart3 size={48} className="mx-auto mb-4 text-gray-400" />
                  <p>Analytics dashboard coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Security & Anti-Spam</CardTitle>
                <CardDescription>Monitor security threats and spam prevention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Shield size={48} className="mx-auto mb-4 text-gray-400" />
                  <p>Security monitoring coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}