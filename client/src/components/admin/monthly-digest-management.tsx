import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Mail, 
  Send, 
  Users, 
  Eye, 
  Calendar,
  MapPin,
  Clock
} from "lucide-react";

interface MonthlyDigestSubscriber {
  id: string;
  name: string;
  email: string;
  city: string;
  subscribedAt: string;
}

interface DigestPreview {
  city: string;
  month: string;
  content: {
    newBusinesses: Array<{
      name: string;
      category: string;
      address: string;
      openingDate: string;
      description?: string;
    }>;
    featuredBusinesses: Array<{
      name: string;
      category: string;
      address: string;
      tier: string;
    }>;
    events: Array<{
      name: string;
      category: string;
      address: string;
      date: string;
      description?: string;
    }>;
  };
  summary: {
    totalNewBusinesses: number;
    totalFeaturedBusinesses: number;
    totalEvents: number;
  };
}

export default function MonthlyDigestManagement() {
  const [testEmail, setTestEmail] = useState("");
  const [testCity, setTestCity] = useState("");
  const [previewCity, setPreviewCity] = useState("Portland, OR");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch subscribers with analytics
  const { data: subscribersData, isLoading: subscribersLoading } = useQuery({
    queryKey: ['/api/admin/monthly-digest-subscribers'],
    retry: false,
  });

  // Calculate analytics from subscriber data
  const subscriberAnalytics = subscribersData?.subscribers ? {
    totalSubscribers: subscribersData.totalSubscribers,
    cityDistribution: subscribersData.subscribers.reduce((acc: Record<string, number>, sub: MonthlyDigestSubscriber) => {
      acc[sub.city] = (acc[sub.city] || 0) + 1;
      return acc;
    }, {}),
    signupTrend: subscribersData.subscribers
      .sort((a: MonthlyDigestSubscriber, b: MonthlyDigestSubscriber) => 
        new Date(a.subscribedAt).getTime() - new Date(b.subscribedAt).getTime()
      )
      .reduce((acc: Record<string, number>, sub: MonthlyDigestSubscriber) => {
        const month = new Date(sub.subscribedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        acc[month] = (acc[month] || 0) + 1;
        return acc;
      }, {}),
    recentSignups: subscribersData.subscribers
      .sort((a: MonthlyDigestSubscriber, b: MonthlyDigestSubscriber) => 
        new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime()
      )
      .slice(0, 5)
  } : null;

  // Fetch digest preview
  const { data: previewData, isLoading: previewLoading } = useQuery<DigestPreview>({
    queryKey: [`/api/admin/monthly-digest-preview/${encodeURIComponent(previewCity)}`],
    enabled: !!previewCity,
    retry: false,
  });

  // Send test digest mutation
  const testDigestMutation = useMutation({
    mutationFn: async ({ email, city }: { email: string; city: string }) => {
      const response = await apiRequest('POST', '/api/admin/test-monthly-digest', { email, city });
      return response;
    },
    onSuccess: (data) => {
      toast({
        title: "Test Digest Sent Successfully!",
        description: `Monthly digest sent to ${data.message}`,
      });
      setTestEmail("");
      setTestCity("");
    },
    onError: (error) => {
      toast({
        title: "Failed to Send Test Digest",
        description: error.message || "Please check your email configuration",
        variant: "destructive",
      });
    },
  });

  const handleSendTest = () => {
    if (!testEmail || !testCity) {
      toast({
        title: "Missing Information",
        description: "Please provide both email and city",
        variant: "destructive",
      });
      return;
    }
    testDigestMutation.mutate({ email: testEmail, city: testCity });
  };

  const popularCities = [
    "Portland, OR",
    "Denver, CO", 
    "Austin, TX",
    "Seattle, WA",
    "Atlanta, GA"
  ];

  return (
    <div className="space-y-6">
      {/* Monthly Digest Overview */}
      <Card data-testid="card-monthly-digest-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Monthly Digest System
          </CardTitle>
          <CardDescription>
            Automated monthly newsletters sent on the 1st of each month at 9 AM
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-teal-50 rounded-lg">
              <Users className="w-8 h-8 mx-auto mb-2 text-teal-600" />
              <div className="text-2xl font-bold">
                {subscribersData?.totalSubscribers || 0}
              </div>
              <div className="text-sm text-gray-600">Active Subscribers</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <MapPin className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold">
                {subscriberAnalytics ? Object.keys(subscriberAnalytics.cityDistribution).length : 0}
              </div>
              <div className="text-sm text-gray-600">Cities Covered</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold">Monthly</div>
              <div className="text-sm text-gray-600">Send Frequency</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Clock className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold">9:00 AM</div>
              <div className="text-sm text-gray-600">Send Time (1st of month)</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscriber Analytics */}
      {subscriberAnalytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* City Distribution */}
          <Card data-testid="card-city-distribution">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Subscribers by City
              </CardTitle>
              <CardDescription>Geographic distribution of your subscribers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(subscriberAnalytics.cityDistribution)
                  .sort(([,a], [,b]) => (b as number) - (a as number))
                  .map(([city, count]) => {
                    const percentage = Math.round(((count as number) / subscriberAnalytics.totalSubscribers) * 100);
                    return (
                      <div key={city} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-teal-500 rounded-full"></div>
                          <span className="font-medium">{city}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{count} subscribers</Badge>
                          <span className="text-sm text-gray-500">{percentage}%</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>

          {/* Signup Trend */}
          <Card data-testid="card-signup-trend">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Signup Trend
              </CardTitle>
              <CardDescription>Monthly subscriber growth</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(subscriberAnalytics.signupTrend)
                  .reverse()
                  .map(([month, count]) => (
                    <div key={month} className="flex items-center justify-between">
                      <span className="font-medium">{month}</span>
                      <div className="flex items-center gap-2">
                        <div 
                          className="bg-blue-500 h-2 rounded"
                          style={{ width: `${Math.max((count as number) * 20, 20)}px` }}
                        ></div>
                        <Badge variant="outline">{count} new</Badge>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Signups */}
      {subscriberAnalytics && subscriberAnalytics.recentSignups.length > 0 && (
        <Card data-testid="card-recent-signups">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Recent Signups
            </CardTitle>
            <CardDescription>Latest subscribers to join the monthly digest</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {subscriberAnalytics.recentSignups.map((subscriber: MonthlyDigestSubscriber) => (
                <div key={subscriber.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{subscriber.name}</div>
                    <div className="text-sm text-gray-600">{subscriber.email}</div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="mb-1">{subscriber.city}</Badge>
                    <div className="text-xs text-gray-500">
                      {new Date(subscriber.subscribedAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Send Test Digest */}
      <Card data-testid="card-test-digest">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send Test Digest
          </CardTitle>
          <CardDescription>
            Send a test monthly digest email to see what subscribers will receive
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Test Email Address</label>
                <Input
                  type="email"
                  placeholder="admin@nextupnearme.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  data-testid="input-test-email"
                />
              </div>
              <div>
                <label className="text-sm font-medium">City</label>
                <Select value={testCity} onValueChange={setTestCity}>
                  <SelectTrigger data-testid="select-test-city">
                    <SelectValue placeholder="Select a city" />
                  </SelectTrigger>
                  <SelectContent>
                    {popularCities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              onClick={handleSendTest}
              disabled={testDigestMutation.isPending || !testEmail || !testCity}
              className="w-full"
              data-testid="button-send-test-digest"
            >
              {testDigestMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Sending Test Email...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Test Monthly Digest
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Content Preview */}
      <Card data-testid="card-digest-preview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Content Preview
          </CardTitle>
          <CardDescription>
            Preview what content will be included in the monthly digest
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Preview for City</label>
              <Select value={previewCity} onValueChange={setPreviewCity}>
                <SelectTrigger data-testid="select-preview-city">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {popularCities.map(city => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {previewLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading content preview...</p>
              </div>
            ) : previewData ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-lg font-bold text-blue-600">
                      {previewData.summary.totalNewBusinesses}
                    </div>
                    <div className="text-sm text-gray-600">New Businesses</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-lg font-bold text-purple-600">
                      {previewData.summary.totalFeaturedBusinesses}
                    </div>
                    <div className="text-sm text-gray-600">Featured Businesses</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-lg font-bold text-red-600">
                      {previewData.summary.totalEvents}
                    </div>
                    <div className="text-sm text-gray-600">Events This Month</div>
                  </div>
                </div>

                {previewData.content.newBusinesses.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">New Businesses Opening Soon:</h4>
                    <div className="space-y-2">
                      {previewData.content.newBusinesses.slice(0, 3).map((business, index) => (
                        <div key={index} className="p-3 bg-blue-50 rounded-lg">
                          <div className="font-medium">{business.name}</div>
                          <div className="text-sm text-gray-600">
                            {business.category} • {business.address}
                          </div>
                          <div className="text-sm text-gray-500">{business.openingDate}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {previewData.content.events.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Events This Month:</h4>
                    <div className="space-y-2">
                      {previewData.content.events.slice(0, 3).map((event, index) => (
                        <div key={index} className="p-3 bg-red-50 rounded-lg">
                          <div className="font-medium">🎉 {event.name}</div>
                          <div className="text-sm text-gray-600">
                            {event.category} • {event.address}
                          </div>
                          <div className="text-sm text-gray-500">{event.date}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <MapPin className="w-8 h-8 mx-auto mb-2" />
                <p>Select a city to preview content</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* All Subscribers List */}
      <Card data-testid="card-all-subscribers">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            All Subscribers ({subscribersData?.totalSubscribers || 0})
          </CardTitle>
          <CardDescription>
            Complete list of people who will receive the monthly digest
          </CardDescription>
        </CardHeader>
        <CardContent>
          {subscribersLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
            </div>
          ) : subscribersData?.subscribers && subscribersData.subscribers.length > 0 ? (
            <div className="space-y-3">
              {subscribersData.subscribers
                .sort((a: MonthlyDigestSubscriber, b: MonthlyDigestSubscriber) => 
                  new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime()
                )
                .map((subscriber: MonthlyDigestSubscriber) => (
                <div key={subscriber.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="font-medium">{subscriber.name}</div>
                    <div className="text-sm text-gray-600">{subscriber.email}</div>
                  </div>
                  <div className="text-center px-4">
                    <Badge variant="outline" className="mb-1">
                      {subscriber.city}
                    </Badge>
                  </div>
                  <div className="text-right text-sm">
                    <div className="text-gray-900 font-medium">
                      {new Date(subscriber.subscribedAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(subscriber.subscribedAt).toLocaleDateString('en-US', { 
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-8 h-8 mx-auto mb-2" />
              <p>No active subscribers yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}