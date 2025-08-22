import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Mail, Search, Send, Trash2, Users, Calendar, Download, Filter, UserX } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface NewsletterSubscriber {
  id: string;
  name: string;
  email: string;
  city: string;
  isActive: boolean;
  createdAt: string;
  lastSent?: string;
}

interface NewsletterData {
  subscribers: NewsletterSubscriber[];
  stats: {
    total: number;
    active: number;
    inactive: number;
    byCity: { [key: string]: number };
  };
}

export default function NewsletterManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCity, setFilterCity] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: newsletterData, isLoading, refetch } = useQuery<NewsletterData>({
    queryKey: ['/api/admin/newsletter-subscribers'],
    retry: false,
  });

  const sendTestNewsletterMutation = useMutation({
    mutationFn: async (data: { city: string; testEmail?: string }) => {
      return apiRequest('POST', '/api/admin/send-test-newsletter', data);
    },
    onSuccess: () => {
      toast({
        title: "Test Newsletter Sent",
        description: "The test newsletter has been sent successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Send Failed",
        description: error.message || "Failed to send test newsletter.",
        variant: "destructive",
      });
    },
  });

  const deleteSubscriberMutation = useMutation({
    mutationFn: async (subscriberId: string) => {
      return apiRequest('DELETE', `/api/admin/newsletter-subscribers/${subscriberId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/newsletter-subscribers'] });
      toast({
        title: "Subscriber Removed",
        description: "The subscriber has been removed from the newsletter.",
      });
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to remove subscriber.",
        variant: "destructive",
      });
    },
  });

  const toggleSubscriberMutation = useMutation({
    mutationFn: async (data: { subscriberId: string; isActive: boolean }) => {
      return apiRequest('PUT', `/api/admin/newsletter-subscribers/${data.subscriberId}/status`, {
        isActive: data.isActive,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/newsletter-subscribers'] });
      toast({
        title: "Status Updated",
        description: "Subscriber status has been updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update subscriber status.",
        variant: "destructive",
      });
    },
  });

  const exportSubscribersMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('GET', '/api/admin/newsletter-subscribers/export');
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `newsletter-subscribers-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Complete",
        description: "Newsletter subscribers have been exported to CSV.",
      });
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: error.message || "Failed to export subscribers.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Newsletter Management
          </CardTitle>
          <CardDescription>Loading newsletter data...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const subscribers = newsletterData?.subscribers || [];
  const stats = newsletterData?.stats || { total: 0, active: 0, inactive: 0, byCity: {} };

  // Filter subscribers
  const filteredSubscribers = subscribers.filter(subscriber => {
    const matchesSearch = subscriber.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subscriber.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCity = filterCity === "all" || subscriber.city.toLowerCase() === filterCity.toLowerCase();
    const matchesStatus = filterStatus === "all" || 
                         (filterStatus === "active" && subscriber.isActive) ||
                         (filterStatus === "inactive" && !subscriber.isActive);
    
    return matchesSearch && matchesCity && matchesStatus;
  });

  const uniqueCities = Array.from(new Set(subscribers.map(s => s.city))).sort();

  return (
    <div className="space-y-6">
      {/* Newsletter Stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Newsletter Management
              </CardTitle>
              <CardDescription>
                Manage monthly newsletter subscriptions and send newsletters
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportSubscribersMutation.mutate()}
                disabled={exportSubscribersMutation.isPending}
                data-testid="export-subscribers"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                data-testid="refresh-newsletters"
              >
                <Search className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="space-y-2">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total Subscribers</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-green-600">{stats.active}</div>
              <div className="text-sm text-muted-foreground">Active</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
              <div className="text-sm text-muted-foreground">Inactive</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-blue-600">{uniqueCities.length}</div>
              <div className="text-sm text-muted-foreground">Cities</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Newsletter Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Send Test Newsletter
            </CardTitle>
            <CardDescription>
              Send a test newsletter to verify content and formatting
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select onValueChange={(city) => {
              if (city !== "all") {
                sendTestNewsletterMutation.mutate({ city });
              }
            }}>
              <SelectTrigger data-testid="select-city-newsletter">
                <SelectValue placeholder="Select city to send test newsletter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Select a city...</SelectItem>
                {uniqueCities.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              This will send a test newsletter with current month's businesses to admin email.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Monthly Newsletter Status
            </CardTitle>
            <CardDescription>
              Newsletters are automatically sent on the 1st of each month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-sm">
                <strong>Next Send Date:</strong> {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString()}
              </div>
              <div className="text-sm">
                <strong>Last Send Date:</strong> {new Date(new Date().getFullYear(), new Date().getMonth(), 1).toLocaleDateString()}
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                Monthly newsletters are sent automatically with new business listings and events.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subscribers List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Newsletter Subscribers ({filteredSubscribers.length})
          </CardTitle>
          
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="search-subscribers"
              />
            </div>
            <Select value={filterCity} onValueChange={setFilterCity}>
              <SelectTrigger className="w-48" data-testid="filter-city">
                <SelectValue placeholder="Filter by city" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {uniqueCities.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32" data-testid="filter-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="max-h-96 overflow-y-auto">
            {filteredSubscribers.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No subscribers found</p>
                <p className="text-sm">
                  {searchTerm || filterCity !== "all" || filterStatus !== "all" 
                    ? "Try adjusting your filters" 
                    : "No newsletter subscribers yet"}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredSubscribers.map((subscriber) => (
                  <div
                    key={subscriber.id}
                    className="p-4 hover:bg-gray-50 transition-colors"
                    data-testid={`subscriber-${subscriber.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="font-medium">{subscriber.name}</div>
                          <Badge variant={subscriber.isActive ? "default" : "secondary"}>
                            {subscriber.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600">{subscriber.email}</div>
                        <div className="text-sm text-gray-500">
                          {subscriber.city} • Subscribed {new Date(subscriber.createdAt).toLocaleDateString()}
                          {subscriber.lastSent && ` • Last sent ${new Date(subscriber.lastSent).toLocaleDateString()}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleSubscriberMutation.mutate({
                            subscriberId: subscriber.id,
                            isActive: !subscriber.isActive
                          })}
                          data-testid={`toggle-status-${subscriber.id}`}
                        >
                          {subscriber.isActive ? <UserX className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteSubscriberMutation.mutate(subscriber.id)}
                          data-testid={`delete-subscriber-${subscriber.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}