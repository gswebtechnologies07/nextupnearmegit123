import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { SimpleTest } from './simple-test';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  BarChart3,
  Users,
  Building2,
  MapPin,
  Mail,
  TrendingUp,
  Edit3,
  Save,
  RotateCcw,
  RefreshCw,
  Shield,
  Eye,
  Facebook,
  Instagram,
  Crown,
  Plus,
  Trash2,
} from 'lucide-react';
import { ALL_CATEGORIES } from '@shared/home-config';

// Interfaces
interface PlatformStatistic {
  key: string;
  label: string;
  value: number;
  isManual: boolean;
  description: string;
}

interface AdvertisingStatistic {
  key: string;
  label: string;
  value: string;
}

interface CategoryStatistic {
  id: string;
  categoryId: string;
  categoryName: string;
  listingCount: number;
  isManualMode: boolean;
  lastUpdated: string;
}

interface SecurityStats {
  suspiciousActivities: number;
  blockedIPs: number;
  activeMonitoring: boolean;
  totalRequestsToday: number;
  blockedRequestsToday: number;
  averageSpamScore: number;
}

interface SocialMediaStats {
  totalProfiles: number;
  visibleProfiles: number;
  hiddenProfiles: number;
  incompleteProfiles: number;
  byTier: {
    free: number;
    tier2: number;
    tier3: number;
  };
}

interface BusinessAccountStats {
  totalAccounts: number;
  withLoginAccess: number;
  totalViews: number;
  totalClicks: number;
  averageViews: number;
  averageClicks: number;
  byTier: {
    free: number;
    tier2: number;
    tier3: number;
  };
}

export default function UnifiedStatisticsManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Editing states
  const [editingPlatformStats, setEditingPlatformStats] = useState<{ [key: string]: number }>({});
  const [editingAdStats, setEditingAdStats] = useState<{ [key: string]: string }>({});
  const [editingCategoryStats, setEditingCategoryStats] = useState<{ [key: string]: number }>({});

  // Fetch all statistics
  const { data: platformStats = [], isLoading: platformLoading } = useQuery<PlatformStatistic[]>({
    queryKey: ['/api/admin/statistics'],
  });

  const { data: advertisingStats = [], isLoading: adLoading } = useQuery<AdvertisingStatistic[]>({
    queryKey: ['/api/admin/advertising-stats'],
  });

  const { data: categoryStats = [], isLoading: categoryLoading } = useQuery<CategoryStatistic[]>({
    queryKey: ['/api/admin/category-stats'],
  });

  const { data: securityStats, isLoading: securityLoading } = useQuery<SecurityStats>({
    queryKey: ['/api/admin/security/stats'],
  });

  const { data: socialStats, isLoading: socialLoading } = useQuery<SocialMediaStats>({
    queryKey: ['/api/admin/social-stats'],
  });

  const { data: accountStats, isLoading: accountLoading } = useQuery<BusinessAccountStats>({
    queryKey: ['/api/admin/business-account-stats'],
  });

  // Platform stats mutations
  const updatePlatformStatMutation = useMutation({
    mutationFn: async ({ key, value, isManual }: { key: string; value: number; isManual: boolean }) => {
      return apiRequest('PUT', `/api/admin/statistics/${key}`, { value, isManual });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/platform-stats'] });
      setEditingPlatformStats({});
      toast({ title: "Success", description: "Platform statistics updated successfully." });
    },
  });

  const togglePlatformModeMutation = useMutation({
    mutationFn: async ({ key, isManual }: { key: string; isManual: boolean }) => {
      console.log('Mutation called:', key, isManual);
      const result = await apiRequest('POST', `/api/admin/statistics/${key}/toggle-mode`, { isManual });
      console.log('Mutation result:', result);
      return result;
    },
    onSuccess: (data, variables) => {
      console.log('Mutation success:', data, variables);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
      toast({ title: "Success", description: "Statistics mode updated." });
    },
    onError: (error, variables) => {
      console.error('Mutation error:', error, variables);
      toast({ title: "Error", description: "Failed to update mode", variant: "destructive" });
    },
  });

  // Advertising stats mutations
  const updateAdStatMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      return apiRequest('PUT', `/api/admin/advertising-stats/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/advertising-stats'] });
      setEditingAdStats({});
      toast({ title: "Success", description: "Advertising statistics updated successfully." });
    },
  });

  // Category stats mutations
  const updateCategoryStatMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<CategoryStatistic> }) => {
      return apiRequest('PUT', `/api/admin/category-stats/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
      setEditingCategoryStats({});
      toast({ title: "Success", description: "Category statistics updated successfully." });
    },
  });

  const generateAutomatedCategoryStatsMutation = useMutation({
    mutationFn: async () => apiRequest('POST', '/api/admin/category-stats/generate', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
      toast({ title: "Success", description: "Automated category statistics generated." });
    },
  });

  // Helper functions
  const getStatIcon = (key: string) => {
    switch (key) {
      case 'totalListings':
      case 'liveListings':
      case 'featuredListings':
      case 'businessListings':
        return Building2;
      case 'totalCities':
      case 'launchedCities':
      case 'citiesCovered':
        return MapPin;
      case 'totalSubscribers':
      case 'monthlySubscribers':
        return Mail;
      case 'totalUsers':
      case 'monthlyActiveUsers':
        return Users;
      case 'monthlyPageViews':
        return Eye;
      case 'featuredBusinesses':
        return Crown;
      default:
        return BarChart3;
    }
  };

  const handlePlatformStatEdit = (key: string, currentValue: number) => {
    setEditingPlatformStats({ ...editingPlatformStats, [key]: currentValue });
  };

  const handleAdStatEdit = (key: string, currentValue: string) => {
    setEditingAdStats({ ...editingAdStats, [key]: currentValue });
  };

  const handleCategoryStatEdit = (id: string, currentValue: number) => {
    setEditingCategoryStats({ ...editingCategoryStats, [id]: currentValue });
  };

  const savePlatformEdit = (key: string) => {
    const value = editingPlatformStats[key];
    if (value !== undefined) {
      updatePlatformStatMutation.mutate({ key, value, isManual: true });
    }
  };

  const saveAdEdit = (key: string) => {
    const value = editingAdStats[key];
    if (value !== undefined) {
      updateAdStatMutation.mutate({ key, value });
    }
  };

  const saveCategoryEdit = (id: string) => {
    const value = editingCategoryStats[id];
    if (value !== undefined) {
      updateCategoryStatMutation.mutate({ 
        id, 
        updates: { listingCount: value, isManualMode: true } 
      });
    }
  };

  if (platformLoading || adLoading || categoryLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="unified-statistics-management">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-black mb-2">Statistics Management</h2>
        <p className="text-gray-600">
          Comprehensive management of all platform statistics - homepage, advertising page, categories, and analytics.
        </p>
      </div>
      
      <SimpleTest />
      
      {/* Inline test to rule out component issues */}
      <div className="bg-blue-100 p-4 mb-4 border-2 border-blue-500 rounded">
        <h3 className="font-bold text-black mb-2">Inline Button Test</h3>
        <button 
          onClick={() => alert('Inline button works!')}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded font-bold"
        >
          INLINE TEST - Click Me!
        </button>
      </div>

      <Tabs defaultValue="platform" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="platform">Platform</TabsTrigger>
          <TabsTrigger value="advertising">Advertising</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="social">Social Media</TabsTrigger>
          <TabsTrigger value="accounts">Accounts</TabsTrigger>
        </TabsList>

        {/* Platform Statistics */}
        <TabsContent value="platform" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Homepage Platform Statistics
              </CardTitle>
              <p className="text-sm text-gray-600">
                Statistics displayed on the homepage and used throughout the platform.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                {platformStats.map((stat) => {
                  const StatIcon = getStatIcon(stat.key);
                  const isEditing = stat.key in editingPlatformStats;
                  
                  return (
                    <div
                      key={stat.key}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`platform-stat-${stat.key}`}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <StatIcon className="w-5 h-5 text-gray-500" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{stat.label}</h4>
                            <Badge variant={stat.isManual ? "secondary" : "default"}>
                              {stat.isManual ? "Manual" : "Automatic"}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={editingPlatformStats[stat.key]}
                                onChange={(e) => setEditingPlatformStats({
                                  ...editingPlatformStats,
                                  [stat.key]: parseInt(e.target.value) || 0
                                })}
                                className="w-20"
                              />
                              <Button size="sm" onClick={() => savePlatformEdit(stat.key)}>
                                <Save className="w-3 h-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => {
                                  const newEditing = { ...editingPlatformStats };
                                  delete newEditing[stat.key];
                                  setEditingPlatformStats(newEditing);
                                }}
                              >
                                <RotateCcw className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-2xl font-bold text-teal-600">
                                {stat.value.toLocaleString()}
                              </span>
                              {stat.isManual && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    console.log('Edit button clicked:', stat.key, stat.value);
                                    handlePlatformStatEdit(stat.key, stat.value);
                                  }}
                                  data-testid={`button-edit-${stat.key}`}
                                >
                                  <Edit3 className="w-3 h-3" />
                                </Button>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2">
                            <Label className="text-xs">Auto</Label>
                            <Switch
                              checked={stat.isManual}
                              onCheckedChange={(isManual) => {
                                console.log('Switch toggled:', stat.key, isManual);
                                alert(`Switch toggled: ${stat.key} to ${isManual ? 'Manual' : 'Auto'}`);
                                console.log('About to call mutation...');
                                togglePlatformModeMutation.mutate({ key: stat.key, isManual });
                              }}
                            />
                            <Label className="text-xs">Manual</Label>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advertising Statistics */}
        <TabsContent value="advertising" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Advertising Page Statistics
              </CardTitle>
              <p className="text-sm text-gray-600">
                Statistics displayed on the advertising page to attract potential partners.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {advertisingStats.map((stat) => {
                  const isEditing = stat.key in editingAdStats;
                  
                  return (
                    <div
                      key={stat.key}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`ad-stat-${stat.key}`}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <BarChart3 className="w-5 h-5 text-gray-500" />
                        <div className="flex-1">
                          <h4 className="font-medium">{stat.label}</h4>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <Input
                                type="text"
                                value={editingAdStats[stat.key]}
                                onChange={(e) => setEditingAdStats({
                                  ...editingAdStats,
                                  [stat.key]: e.target.value
                                })}
                                className="w-32"
                                placeholder="e.g., 2.3M+"
                              />
                              <Button size="sm" onClick={() => saveAdEdit(stat.key)}>
                                <Save className="w-3 h-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => {
                                  const newEditing = { ...editingAdStats };
                                  delete newEditing[stat.key];
                                  setEditingAdStats(newEditing);
                                }}
                              >
                                <RotateCcw className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-2xl font-bold text-teal-600">
                                {stat.value}
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAdStatEdit(stat.key, stat.value)}
                              >
                                <Edit3 className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Category Statistics */}
        <TabsContent value="categories" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5" />
                    Category Statistics
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Business listing counts displayed for each category.
                  </p>
                </div>
                <Button
                  onClick={() => generateAutomatedCategoryStatsMutation.mutate()}
                  disabled={generateAutomatedCategoryStatsMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${generateAutomatedCategoryStatsMutation.isPending ? 'animate-spin' : ''}`} />
                  Generate Automated Stats
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {categoryStats.map((stat) => {
                  const isEditing = stat.id in editingCategoryStats;
                  
                  return (
                    <div
                      key={stat.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`category-stat-${stat.categoryId}`}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <BarChart3 className="w-5 h-5 text-gray-500" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{stat.categoryName}</h4>
                            <Badge variant={stat.isManualMode ? "secondary" : "default"}>
                              {stat.isManualMode ? "Manual" : "Automatic"}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500">
                            Last updated: {new Date(stat.lastUpdated).toLocaleDateString()}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={editingCategoryStats[stat.id]}
                                onChange={(e) => setEditingCategoryStats({
                                  ...editingCategoryStats,
                                  [stat.id]: parseInt(e.target.value) || 0
                                })}
                                className="w-20"
                              />
                              <Button size="sm" onClick={() => saveCategoryEdit(stat.id)}>
                                <Save className="w-3 h-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => {
                                  const newEditing = { ...editingCategoryStats };
                                  delete newEditing[stat.id];
                                  setEditingCategoryStats(newEditing);
                                }}
                              >
                                <RotateCcw className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-2xl font-bold text-teal-600">
                                {stat.listingCount.toLocaleString()}
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCategoryStatEdit(stat.id, stat.listingCount)}
                              >
                                <Edit3 className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Statistics (Read-only) */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Security Statistics
              </CardTitle>
              <p className="text-sm text-gray-600">
                Real-time security monitoring statistics (read-only).
              </p>
            </CardHeader>
            <CardContent>
              {securityLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ) : securityStats ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{securityStats.suspiciousActivities}</div>
                    <div className="text-sm text-gray-600">Suspicious Activities</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{securityStats.blockedIPs}</div>
                    <div className="text-sm text-gray-600">Blocked IPs</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-teal-600">{securityStats.totalRequestsToday}</div>
                    <div className="text-sm text-gray-600">Total Requests Today</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{securityStats.blockedRequestsToday}</div>
                    <div className="text-sm text-gray-600">Blocked Requests Today</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">{securityStats.averageSpamScore.toFixed(1)}</div>
                    <div className="text-sm text-gray-600">Average Spam Score</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <Badge variant={securityStats.activeMonitoring ? "default" : "destructive"}>
                      {securityStats.activeMonitoring ? "Active" : "Inactive"}
                    </Badge>
                    <div className="text-sm text-gray-600 mt-1">Monitoring Status</div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500">No security data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Media Statistics (Read-only) */}
        <TabsContent value="social" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Facebook className="w-5 h-5" />
                Social Media Statistics
              </CardTitle>
              <p className="text-sm text-gray-600">
                Social media profile statistics across all business listings (read-only).
              </p>
            </CardHeader>
            <CardContent>
              {socialLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-teal-600">{socialStats?.totalProfiles || 0}</div>
                    <div className="text-sm text-gray-600">Total Profiles</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{socialStats?.visibleProfiles || 0}</div>
                    <div className="text-sm text-gray-600">Visible Profiles</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">{socialStats?.hiddenProfiles || 0}</div>
                    <div className="text-sm text-gray-600">Hidden Profiles</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{socialStats?.incompleteProfiles || 0}</div>
                    <div className="text-sm text-gray-600">Incomplete Profiles</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Account Statistics (Read-only) */}
        <TabsContent value="accounts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Business Account Statistics
              </CardTitle>
              <p className="text-sm text-gray-600">
                Business account performance and engagement statistics (read-only).
              </p>
            </CardHeader>
            <CardContent>
              {accountLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-teal-600">{accountStats?.totalAccounts || 0}</div>
                    <div className="text-sm text-gray-600">Total Accounts</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{accountStats?.withLoginAccess || 0}</div>
                    <div className="text-sm text-gray-600">With Login Access</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{accountStats?.totalViews || 0}</div>
                    <div className="text-sm text-gray-600">Total Views</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{accountStats?.totalClicks || 0}</div>
                    <div className="text-sm text-gray-600">Total Clicks</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Usage Tips */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Statistics Management Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-blue-800 space-y-2">
            <p><strong>Platform Stats:</strong> Toggle between automatic (real data) and manual (promotional numbers) modes</p>
            <p><strong>Advertising Stats:</strong> Use attractive numbers to draw potential advertising partners</p>
            <p><strong>Category Stats:</strong> Generate automated counts or set manual numbers for marketing purposes</p>
            <p><strong>Security Stats:</strong> Monitor real-time security metrics and threats</p>
            <p><strong>Pre-Launch:</strong> Use manual mode to show aspirational growth numbers</p>
            <p><strong>Post-Launch:</strong> Switch to automatic mode for authentic, real-time data</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}