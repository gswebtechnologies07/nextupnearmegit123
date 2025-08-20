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
          <TabsList className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 w-full mb-8 bg-white shadow-sm border">
            <TabsTrigger value="overview" className="flex flex-col items-center p-2 text-xs" data-testid="tab-overview">
              <BarChart3 size={16} />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="moderation" className="flex flex-col items-center p-2 text-xs" data-testid="tab-moderation">
              <Shield size={16} />
              <span>Moderation</span>
            </TabsTrigger>
            <TabsTrigger value="featured" className="flex flex-col items-center p-2 text-xs" data-testid="tab-featured">
              <TrendingUp size={16} />
              <span>Featured</span>
            </TabsTrigger>
            <TabsTrigger value="cities" className="flex flex-col items-center p-2 text-xs" data-testid="tab-cities">
              <MapPin size={16} />
              <span>Cities</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex flex-col items-center p-2 text-xs" data-testid="tab-categories">
              <Database size={16} />
              <span>Categories</span>
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex flex-col items-center p-2 text-xs" data-testid="tab-emails">
              <Activity size={16} />
              <span>Emails</span>
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex flex-col items-center p-2 text-xs" data-testid="tab-payments">
              <DollarSign size={16} />
              <span>Payments</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex flex-col items-center p-2 text-xs" data-testid="tab-analytics">
              <BarChart3 size={16} />
              <span>Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="content" className="flex flex-col items-center p-2 text-xs" data-testid="tab-content">
              <Settings size={16} />
              <span>Content</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex flex-col items-center p-2 text-xs" data-testid="tab-settings">
              <Users size={16} />
              <span>Settings</span>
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

          {/* Moderation & Listings Tab */}
          <TabsContent value="moderation" className="mt-8">
            <div className="space-y-6">
              {/* Submission Queues */}
              <Card>
                <CardHeader>
                  <CardTitle>Submission Queues</CardTitle>
                  <CardDescription>Review and manage business submissions by status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h4 className="font-medium text-yellow-900">Pending Review</h4>
                      <p className="text-2xl font-bold text-yellow-700">23</p>
                      <p className="text-sm text-yellow-600">Free tier submissions</p>
                    </div>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-medium text-blue-900">Under Review</h4>
                      <p className="text-2xl font-bold text-blue-700">8</p>
                      <p className="text-sm text-blue-600">Paid auto-published</p>
                    </div>
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <h4 className="font-medium text-red-900">Flagged/Reported</h4>
                      <p className="text-2xl font-bold text-red-700">3</p>
                      <p className="text-sm text-red-600">Needs immediate attention</p>
                    </div>
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <h4 className="font-medium text-purple-900">Needs Mapping</h4>
                      <p className="text-2xl font-bold text-purple-700">5</p>
                      <p className="text-sm text-purple-600">Admin mapping required</p>
                    </div>
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                      <h4 className="font-medium text-orange-900">Duplicate Suspected</h4>
                      <p className="text-2xl font-bold text-orange-700">7</p>
                      <p className="text-sm text-orange-600">Fuzzy match detected</p>
                    </div>
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                      <h4 className="font-medium text-gray-900">City Pending</h4>
                      <p className="text-2xl font-bold text-gray-700">12</p>
                      <p className="text-sm text-gray-600">Pre-launch cities</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline">Bulk Approve</Button>
                    <Button variant="outline">Bulk Reject</Button>
                    <Button variant="outline">Export Queue</Button>
                    <Button variant="outline">Filter by City</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Duplicate Detection & Merge */}
              <Card>
                <CardHeader>
                  <CardTitle>Duplicate Detection & Merge</CardTitle>
                  <CardDescription>Manage potential duplicate businesses with fuzzy matching</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg bg-orange-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">Potential Duplicate: "Joe's Pizza"</h4>
                          <p className="text-sm text-gray-600">123 Main St vs 125 Main St, Atlanta, GA 30309</p>
                          <p className="text-sm text-gray-600">Name + Address + ZIP + Type fuzzy match</p>
                          <Badge className="mt-2 bg-orange-100 text-orange-800">87% Match</Badge>
                        </div>
                        <div className="flex flex-col space-y-2">
                          <Button size="sm" variant="outline">Merge (Keep Higher Tier)</Button>
                          <Button size="sm" variant="outline">Mark as Relocation</Button>
                          <Button size="sm" variant="outline">Mark as New Location</Button>
                          <Button size="sm" variant="destructive">Reject as Duplicate</Button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg bg-red-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">High Duplicate: "Atlanta Fitness Center"</h4>
                          <p className="text-sm text-gray-600">Same address, same phone, different emails</p>
                          <Badge className="mt-2 bg-red-100 text-red-800">94% Match</Badge>
                        </div>
                        <div className="flex flex-col space-y-2">
                          <Button size="sm" variant="outline">Merge (Keep Higher Tier)</Button>
                          <Button size="sm" variant="destructive">Reject as Spam</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Manual Business Creation */}
              <Card>
                <CardHeader>
                  <CardTitle>Manual Business Creation</CardTitle>
                  <CardDescription>Create business listings directly for Atlanta launch</CardDescription>
                </CardHeader>
                <CardContent>
                  <ManualBusinessCreation />
                </CardContent>
              </Card>

              {/* Content Edits */}
              <Card>
                <CardHeader>
                  <CardTitle>Content Editing & Image Hygiene</CardTitle>
                  <CardDescription>Inline edit listings and manage image quality</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-medium">Ponce City Market Food Hall</h4>
                          <p className="text-sm text-gray-600">Recently submitted - needs image optimization</p>
                        </div>
                        <Badge className="bg-blue-100 text-blue-800">Tier 2 - Enhanced</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium">Actions Available:</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <Button size="sm" variant="outline">Edit Title</Button>
                            <Button size="sm" variant="outline">Edit Description</Button>
                            <Button size="sm" variant="outline">Update Dates</Button>
                            <Button size="sm" variant="outline">Fix Address</Button>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium">Image Hygiene:</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <Button size="sm" variant="outline">Compress Images</Button>
                            <Button size="sm" variant="outline">Remove EXIF</Button>
                            <Button size="sm" variant="outline">Replace Low Quality</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Featured Slots & Waitlist Tab */}
          <TabsContent value="featured" className="mt-8">
            <div className="space-y-6">
              {/* Featured Slot Manager */}
              <Card>
                <CardHeader>
                  <CardTitle>Featured Slot Manager</CardTitle>
                  <CardDescription>One slot per subcategory per city (Phase 1 rule)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">City</th>
                          <th className="text-left p-2">Category</th>
                          <th className="text-left p-2">Subcategory</th>
                          <th className="text-left p-2">Assignee</th>
                          <th className="text-left p-2">Start Date</th>
                          <th className="text-left p-2">End Date</th>
                          <th className="text-left p-2">Status</th>
                          <th className="text-left p-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="p-2">Atlanta</td>
                          <td className="p-2">Food & Drink</td>
                          <td className="p-2">Pizza</td>
                          <td className="p-2">Joe's Pizza Palace</td>
                          <td className="p-2">2025-01-15</td>
                          <td className="p-2">2025-02-14</td>
                          <td className="p-2"><Badge className="bg-green-100 text-green-800">Active</Badge></td>
                          <td className="p-2">
                            <Button size="sm" variant="outline">Edit</Button>
                          </td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">Atlanta</td>
                          <td className="p-2">Fitness</td>
                          <td className="p-2">Gym</td>
                          <td className="p-2">-</td>
                          <td className="p-2">-</td>
                          <td className="p-2">-</td>
                          <td className="p-2"><Badge className="bg-gray-100 text-gray-800">Available</Badge></td>
                          <td className="p-2">
                            <Button size="sm" variant="outline">Assign</Button>
                          </td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">Atlanta</td>
                          <td className="p-2">Services</td>
                          <td className="p-2">Auto Repair</td>
                          <td className="p-2">-</td>
                          <td className="p-2">-</td>
                          <td className="p-2">-</td>
                          <td className="p-2"><Badge className="bg-yellow-100 text-yellow-800">Hold (12 min)</Badge></td>
                          <td className="p-2">
                            <Button size="sm" variant="outline">Release</Button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Slot Lock & Concurrency */}
              <Card>
                <CardHeader>
                  <CardTitle>Active Slot Holds & Concurrency</CardTitle>
                  <CardDescription>View and manage active holds (10-15 min timeouts)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium">Atlanta • Services • Auto Repair</h4>
                          <p className="text-sm text-gray-600">User: user@example.com • Hold expires: 8 minutes</p>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">Extend Hold (+10 min)</Button>
                          <Button size="sm" variant="outline">Release Hold</Button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium">Atlanta • Retail • Clothing Store</h4>
                          <p className="text-sm text-gray-600">User: business@boutique.com • Hold expires: 3 minutes</p>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">Extend Hold (+10 min)</Button>
                          <Button size="sm" variant="outline">Release Hold</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Waitlist Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Featured Waitlist Management</CardTitle>
                  <CardDescription>FIFO list by subcategory/city with claim emails</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">Atlanta • Food & Drink • Pizza</h4>
                        <p className="text-sm text-gray-600 mb-2">Waitlist: 3 businesses</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>1. Tony's Pizza</span>
                            <span>Jan 10</span>
                          </div>
                          <div className="flex justify-between">
                            <span>2. Mario's Kitchen</span>
                            <span>Jan 12</span>
                          </div>
                          <div className="flex justify-between">
                            <span>3. Slice Paradise</span>
                            <span>Jan 15</span>
                          </div>
                        </div>
                        <Button size="sm" className="w-full mt-3" variant="outline">Send Claim Email (Next)</Button>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">Atlanta • Fitness • Gym</h4>
                        <p className="text-sm text-gray-600 mb-2">Waitlist: 5 businesses</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>1. Iron Gym Atlanta</span>
                            <span>Jan 8</span>
                          </div>
                          <div className="flex justify-between">
                            <span>2. Fitness First</span>
                            <span>Jan 11</span>
                          </div>
                          <div className="flex justify-between">
                            <span>3. PowerHouse Gym</span>
                            <span>Jan 14</span>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-800 mt-2">Slot Available</Badge>
                        <Button size="sm" className="w-full mt-3" variant="default">Send Claim Email (Next)</Button>
                      </div>
                    </div>
                    <div className="mt-6">
                      <h4 className="font-medium mb-4">Waitlist Analytics</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="p-3 bg-gray-50 rounded">
                          <div className="text-lg font-bold">47</div>
                          <div className="text-sm text-gray-600">Total Waitlisted</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded">
                          <div className="text-lg font-bold">12</div>
                          <div className="text-sm text-gray-600">Claims Sent</div>
                        </div>
                        <div className="p-3 bg-yellow-50 rounded">
                          <div className="text-lg font-bold">3</div>
                          <div className="text-sm text-gray-600">Expired Claims</div>
                        </div>
                        <div className="p-3 bg-blue-50 rounded">
                          <div className="text-lg font-bold">8</div>
                          <div className="text-sm text-gray-600">Successful Conversions</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cities & Launch Control Tab */}
          <TabsContent value="cities" className="mt-8">
            <div className="space-y-6">
              {/* City Launch Dashboard */}
              <Card>
                <CardHeader>
                  <CardTitle>City Launch Dashboard</CardTitle>
                  <CardDescription>Manage city status and launch campaigns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="p-6 border rounded-lg bg-green-50">
                      <h3 className="font-bold text-lg mb-2">Atlanta, GA</h3>
                      <Badge className="bg-green-100 text-green-800 mb-4">Launched</Badge>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Active Listings:</span>
                          <span className="font-medium">47</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Weekly Subscribers:</span>
                          <span className="font-medium">1,284</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Featured Businesses:</span>
                          <span className="font-medium">12</span>
                        </div>
                      </div>
                      <Button className="w-full mt-4" size="sm" variant="outline">Manage City</Button>
                    </div>
                    <div className="p-6 border rounded-lg bg-yellow-50">
                      <h3 className="font-bold text-lg mb-2">Nashville, TN</h3>
                      <Badge className="bg-yellow-100 text-yellow-800 mb-4">Coming Soon</Badge>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Pre-launch Signups:</span>
                          <span className="font-medium">156</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Suggested Businesses:</span>
                          <span className="font-medium">23</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Social Shares:</span>
                          <span className="font-medium">89</span>
                        </div>
                      </div>
                      <Button className="w-full mt-4" size="sm" variant="default">Launch City</Button>
                    </div>
                    <div className="p-6 border rounded-lg bg-blue-50">
                      <h3 className="font-bold text-lg mb-2">Charlotte, NC</h3>
                      <Badge className="bg-blue-100 text-blue-800 mb-4">Coming Soon</Badge>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Pre-launch Signups:</span>
                          <span className="font-medium">78</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Suggested Businesses:</span>
                          <span className="font-medium">12</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Social Shares:</span>
                          <span className="font-medium">34</span>
                        </div>
                      </div>
                      <Button className="w-full mt-4" size="sm" variant="outline">Launch City</Button>
                    </div>
                  </div>
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-3">Launch Action: Nashville, TN</h4>
                    <p className="text-sm text-gray-600 mb-4">Ready to launch? This will auto-publish all "City Pending" listings and trigger launch emails to subscribers.</p>
                    <div className="flex space-x-2">
                      <Button variant="default">Confirm Launch</Button>
                      <Button variant="outline">Schedule Launch</Button>
                      <Button variant="outline">Preview Launch Email</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* ZIP ↔ City Mapping */}
              <Card>
                <CardHeader>
                  <CardTitle>ZIP ↔ City Mapping</CardTitle>
                  <CardDescription>Manage ZIP lists per city (supports Weekly Digest routing and search)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Atlanta, GA ZIP Codes</h4>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>30309 - Midtown</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>30318 - West Midtown</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>30308 - Virginia Highland</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>30307 - Little Five Points</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>30312 - Downtown</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                      </div>
                      <div className="mt-3 flex space-x-2">
                        <Button size="sm" variant="outline">Add ZIP Code</Button>
                        <Button size="sm" variant="outline">Import CSV</Button>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Nashville, TN ZIP Codes</h4>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>37203 - Music Row</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>37212 - Vanderbilt</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>37204 - Green Hills</span>
                          <Button size="sm" variant="outline">Remove</Button>
                        </div>
                      </div>
                      <div className="mt-3 flex space-x-2">
                        <Button size="sm" variant="outline">Add ZIP Code</Button>
                        <Button size="sm" variant="outline">Import CSV</Button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Button variant="outline">Export All ZIP Mappings</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Categories & Type Mapping Tab */}
          <TabsContent value="categories" className="mt-8">
            <div className="space-y-6">
              {/* Category Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Category & Subcategory Management</CardTitle>
                  <CardDescription>Manage the controlled taxonomy (12 categories, ~110 subcategories)</CardDescription>
                </CardHeader>
                <CardContent>
                  <CategoryManagement />
                </CardContent>
              </Card>

              {/* Type → Category/Subcategory Mapper */}
              <Card>
                <CardHeader>
                  <CardTitle>Business Type Mapper</CardTitle>
                  <CardDescription>Resolve free-text "type of business/event" to controlled taxonomy</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg bg-yellow-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">New Type: "barbershop"</h4>
                          <p className="text-sm text-gray-600">Submitted by: Urban Cuts Atlanta</p>
                        </div>
                        <div className="flex flex-col space-y-2">
                          <Button size="sm" variant="outline">Map to: Beauty & Grooming / Barber Shops</Button>
                          <Button size="sm" variant="outline">Add as New Subcategory</Button>
                          <Button size="sm" variant="outline">Reject</Button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg bg-blue-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">New Type: "bubble tea shop"</h4>
                          <p className="text-sm text-gray-600">Submitted by: Boba Palace</p>
                        </div>
                        <div className="flex flex-col space-y-2">
                          <Button size="sm" variant="outline">Map to: Food & Drink / Coffee & Tea</Button>
                          <Button size="sm" variant="outline">Add as New Subcategory</Button>
                          <Button size="sm" variant="outline">Reject</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Synonyms/Aliases Management</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                        <span>"barbershop" → Beauty & Grooming / Barber Shops</span>
                        <Button size="sm" variant="outline">Edit</Button>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                        <span>"auto shop" → Automotive / Auto Repair</span>
                        <Button size="sm" variant="outline">Edit</Button>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                        <span>"gym" → Fitness & Wellness / Fitness Centers</span>
                        <Button size="sm" variant="outline">Edit</Button>
                      </div>
                    </div>
                    <Button className="mt-3" size="sm" variant="outline">Add New Synonym</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Home Page Management Tab */}
          <TabsContent value="content" className="mt-8">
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

          {/* Emails, Alerts & Templates Tab */}
          <TabsContent value="emails" className="mt-8">
            <div className="space-y-6">
              {/* Template Library */}
              <Card>
                <CardHeader>
                  <CardTitle>Email Template Library</CardTitle>
                  <CardDescription>Manage all email templates (MailerSend/ESP)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Owner Email Templates</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span>Submission Confirmation</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Approval Notification</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Tier 2 Receipt</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Featured Receipt</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Waitlist Join</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Customer Email Templates</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span>Notify Me - Pre-Day</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Notify Me - Day Of</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Weekly Digest</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>City Launch Alert</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Performance Reports</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span>Final Report (30-day)</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Weekly Update (Tier 2/3)</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Slot Available Claim</span>
                          <Button size="sm" variant="outline">Edit</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Trigger Controls */}
              <Card>
                <CardHeader>
                  <CardTitle>Automation Trigger Control</CardTitle>
                  <CardDescription>Toggle specific automations on/off per city</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Atlanta, GA Controls</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Weekly Digest (Sundays)</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Notify Me Reminders</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Owner Performance Reports</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">City Launch Emails</span>
                          <Badge className="bg-gray-100 text-gray-800">Not Applicable</Badge>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Send Window Configuration</h4>
                      <div className="space-y-2 text-sm">
                        <div className="p-2 bg-gray-50 rounded">
                          <span className="font-medium">Timezone:</span> America/New_York
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          <span className="font-medium">Weekly Digest:</span> Sundays, 8:00 AM
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          <span className="font-medium">Notify Me:</span> Same day, 10:00 AM
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          <span className="font-medium">Performance Reports:</span> End of cycle + 1 day
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="mt-3">Configure Send Windows</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Unsubscribe Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Unsubscribe Management</CardTitle>
                  <CardDescription>Global & per-stream unsubscribe handling</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="p-3 bg-red-50 rounded">
                      <div className="text-lg font-bold">847</div>
                      <div className="text-sm text-gray-600">Global Unsubscribes</div>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded">
                      <div className="text-lg font-bold">234</div>
                      <div className="text-sm text-gray-600">Weekly Digest Only</div>
                    </div>
                    <div className="p-3 bg-blue-50 rounded">
                      <div className="text-lg font-bold">89</div>
                      <div className="text-sm text-gray-600">Notify Me Only</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded">
                      <div className="text-lg font-bold">45</div>
                      <div className="text-sm text-gray-600">Owner Reports Only</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Payments & Policies Tab */}
          <TabsContent value="payments" className="mt-8">
            <div className="space-y-6">
              {/* Tiers & Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle>Tiers & Pricing (Phase 1)</CardTitle>
                  <CardDescription>Configure pricing structure and city-level overrides</CardDescription>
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
                  <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-medium mb-2">City-Level Pricing Overrides (Phase 1 - Hidden)</h4>
                    <p className="text-sm text-gray-600">Override pricing for specific cities when needed (currently disabled for Phase 1)</p>
                    <Button size="sm" variant="outline" className="mt-2" disabled>Configure City Overrides</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Refund Policy */}
              <Card>
                <CardHeader>
                  <CardTitle>Refund Policy & Management</CardTitle>
                  <CardDescription>24-hour refund window with one-click processing</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium">Current Refund Policy</h4>
                      <p className="text-sm text-gray-600 mt-1">Full refund available within 24 hours after posting (configurable window)</p>
                      <div className="flex space-x-2 mt-3">
                        <Button size="sm" variant="outline">Change Refund Window</Button>
                        <Button size="sm" variant="outline">Edit Refund Reasons</Button>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Recent Refund Requests</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">Atlanta Coffee Roasters - $29.99</p>
                            <p className="text-sm text-gray-600">Reason: Changed opening date</p>
                          </div>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline">Process Refund</Button>
                            <Button size="sm" variant="outline">Decline</Button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">Urban Fitness Studio - $9.99</p>
                            <p className="text-sm text-gray-600">Reason: Duplicate listing</p>
                          </div>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline">Process Refund</Button>
                            <Button size="sm" variant="outline">Decline</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Stripe Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Stripe Settings & Monitoring</CardTitle>
                  <CardDescription>Transaction monitoring and payment processing (read-only)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
                    <div className="p-3 bg-green-50 rounded">
                      <div className="text-lg font-bold">$2,847.63</div>
                      <div className="text-sm text-gray-600">Total Revenue (30d)</div>
                    </div>
                    <div className="p-3 bg-blue-50 rounded">
                      <div className="text-lg font-bold">156</div>
                      <div className="text-sm text-gray-600">Successful Payments</div>
                    </div>
                    <div className="p-3 bg-red-50 rounded">
                      <div className="text-lg font-bold">8</div>
                      <div className="text-sm text-gray-600">Radar Flags</div>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded">
                      <div className="text-lg font-bold">$2,654.89</div>
                      <div className="text-sm text-gray-600">Pending Payouts</div>
                    </div>
                  </div>
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Recent Flagged Transactions</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-red-50 rounded text-sm">
                        <span>Payment ID: pi_1AbC2DeF - High risk score</span>
                        <Button size="sm" variant="outline">Review</Button>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-yellow-50 rounded text-sm">
                        <span>Payment ID: pi_3GhI4JkL - Unusual pattern</span>
                        <Button size="sm" variant="outline">Review</Button>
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
              {/* Per-Listing Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Per-Listing Analytics</CardTitle>
                  <CardDescription>Detailed performance metrics for individual listings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Business Name</th>
                          <th className="text-left p-2">Impressions</th>
                          <th className="text-left p-2">Card Clicks</th>
                          <th className="text-left p-2">Profile Views</th>
                          <th className="text-left p-2">Notify Me</th>
                          <th className="text-left p-2">Shares</th>
                          <th className="text-left p-2">CTR</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="p-2">Joe's Pizza Palace</td>
                          <td className="p-2">2,847</td>
                          <td className="p-2">234</td>
                          <td className="p-2">89</td>
                          <td className="p-2">45</td>
                          <td className="p-2">12</td>
                          <td className="p-2">8.2%</td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">Atlanta Coffee Roasters</td>
                          <td className="p-2">1,923</td>
                          <td className="p-2">156</td>
                          <td className="p-2">67</td>
                          <td className="p-2">23</td>
                          <td className="p-2">8</td>
                          <td className="p-2">8.1%</td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">Urban Fitness Studio</td>
                          <td className="p-2">1,456</td>
                          <td className="p-2">123</td>
                          <td className="p-2">45</td>
                          <td className="p-2">34</td>
                          <td className="p-2">6</td>
                          <td className="p-2">8.4%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Featured Performance Lift */}
              <Card>
                <CardHeader>
                  <CardTitle>Featured Tier Performance Lift</CardTitle>
                  <CardDescription>Compare Featured vs non-featured performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="p-4 bg-teal-50 rounded">
                      <div className="text-2xl font-bold text-teal-600">3.4x</div>
                      <div className="text-sm text-gray-600">Average Views Lift</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded">
                      <div className="text-2xl font-bold text-blue-600">2.8x</div>
                      <div className="text-sm text-gray-600">Click-through Rate</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded">
                      <div className="text-2xl font-bold text-green-600">4.1x</div>
                      <div className="text-sm text-gray-600">Notify Me Signups</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded">
                      <div className="text-2xl font-bold text-purple-600">2.2x</div>
                      <div className="text-sm text-gray-600">Social Shares</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Funnel Monitoring */}
              <Card>
                <CardHeader>
                  <CardTitle>Conversion Funnel Analysis</CardTitle>
                  <CardDescription>Form completion and tier conversion tracking</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-center">
                      <div className="p-3 bg-blue-50 rounded">
                        <div className="text-lg font-bold">1,247</div>
                        <div className="text-sm text-gray-600">Form Starts</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded">
                        <div className="text-lg font-bold">892</div>
                        <div className="text-sm text-gray-600">Form Submits</div>
                        <div className="text-xs text-gray-500">71.5%</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded">
                        <div className="text-lg font-bold">756</div>
                        <div className="text-sm text-gray-600">Previews</div>
                        <div className="text-xs text-gray-500">84.7%</div>
                      </div>
                      <div className="p-3 bg-orange-50 rounded">
                        <div className="text-lg font-bold">234</div>
                        <div className="text-sm text-gray-600">Tier 2 Upgrades</div>
                        <div className="text-xs text-gray-500">31.0%</div>
                      </div>
                      <div className="p-3 bg-teal-50 rounded">
                        <div className="text-lg font-bold">67</div>
                        <div className="text-sm text-gray-600">Tier 3 Upgrades</div>
                        <div className="text-xs text-gray-500">8.9%</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Export Controls */}
              <Card>
                <CardHeader>
                  <CardTitle>Data Exports & Reports</CardTitle>
                  <CardDescription>CSV exports with date-range filters</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Button variant="outline">Export Listings</Button>
                    <Button variant="outline">Export Email Lists</Button>
                    <Button variant="outline">Export Waitlists</Button>
                    <Button variant="outline">Export Metrics</Button>
                    <Button variant="outline">Export Payments</Button>
                    <Button variant="outline">Export Users</Button>
                    <Button variant="outline">Export Categories</Button>
                    <Button variant="outline">Custom Report</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Settings & Access Control Tab */}
          <TabsContent value="settings" className="mt-8">
            <div className="space-y-6">
              {/* Roles & Permissions */}
              <Card>
                <CardHeader>
                  <CardTitle>Roles & Access Control</CardTitle>
                  <CardDescription>Configure admin roles and permissions matrix</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      <div className="p-4 border rounded-lg bg-red-50">
                        <h4 className="font-bold text-red-900">Super Admin</h4>
                        <p className="text-sm text-red-600 mt-1">All permissions</p>
                        <p className="text-xs text-gray-600 mt-2">2 users</p>
                      </div>
                      <div className="p-4 border rounded-lg bg-blue-50">
                        <h4 className="font-bold text-blue-900">Moderator</h4>
                        <p className="text-sm text-blue-600 mt-1">Review & approve</p>
                        <p className="text-xs text-gray-600 mt-2">3 users</p>
                      </div>
                      <div className="p-4 border rounded-lg bg-green-50">
                        <h4 className="font-bold text-green-900">Content Manager</h4>
                        <p className="text-sm text-green-600 mt-1">Pages & templates</p>
                        <p className="text-xs text-gray-600 mt-2">2 users</p>
                      </div>
                      <div className="p-4 border rounded-lg bg-yellow-50">
                        <h4 className="font-bold text-yellow-900">Support</h4>
                        <p className="text-sm text-yellow-600 mt-1">Owner comms, refunds</p>
                        <p className="text-xs text-gray-600 mt-2">1 user</p>
                      </div>
                      <div className="p-4 border rounded-lg bg-purple-50">
                        <h4 className="font-bold text-purple-900">Finance (Read-Only)</h4>
                        <p className="text-sm text-purple-600 mt-1">Payments & exports</p>
                        <p className="text-xs text-gray-600 mt-2">1 user</p>
                      </div>
                    </div>
                    <Button variant="outline">Configure Permissions Matrix</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Compliance & Security */}
              <Card>
                <CardHeader>
                  <CardTitle>Compliance, Safety & Audit</CardTitle>
                  <CardDescription>Security controls and audit trail</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-medium mb-3">Anti-Spam & Abuse Controls</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="p-3 bg-red-50 rounded">
                          <div className="text-lg font-bold">47</div>
                          <div className="text-sm text-gray-600">IPs Blocked</div>
                        </div>
                        <div className="p-3 bg-yellow-50 rounded">
                          <div className="text-lg font-bold">123</div>
                          <div className="text-sm text-gray-600">Rate Limit Hits</div>
                        </div>
                        <div className="p-3 bg-blue-50 rounded">
                          <div className="text-lg font-bold">89</div>
                          <div className="text-sm text-gray-600">Disposable Emails</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded">
                          <div className="text-lg font-bold">234</div>
                          <div className="text-sm text-gray-600">Submissions Blocked</div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Recent Audit Trail</h4>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>admin@nextupnearme.com approved "Joe's Pizza" - Atlanta</span>
                          <span className="text-gray-500">2 hours ago</span>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>moderator@nextupnearme.com rejected "Spam Business" - duplicate</span>
                          <span className="text-gray-500">3 hours ago</span>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span>content@nextupnearme.com edited homepage popular cities</span>
                          <span className="text-gray-500">5 hours ago</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* System Configuration */}
              <Card>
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
                    <div>
                      <h4 className="font-medium mb-2">Owner Access by Tier</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span>Tier 3: Full dashboard access</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span>Tier 2: Weekly email metrics only</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span>Tier 1: Basic emails only</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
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