import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Mail, Send, Users, TrendingUp, AlertCircle } from "lucide-react";

interface Business {
  id: string;
  name: string;
  email: string | null;
  ownerEmail: string;
  tier: string;
  status: string;
  city: string;
  category: string;
}

export default function AdminEmails() {
  const { toast } = useToast();
  const [isGeneralLoading, setIsGeneralLoading] = useState(false);

  // Fetch businesses for email stats
  const { data: businesses = [], isLoading } = useQuery<Business[]>({
    queryKey: ['/api/admin/businesses'],
  });

  // Calculate email stats
  const emailStats = {
    total: businesses.length,
    eligible: businesses.filter(b => 
      (b.tier === 'tier2' || b.tier === 'tier3') && 
      (b.email || b.ownerEmail) &&
      b.status === 'approved'
    ).length,
    tier2: businesses.filter(b => b.tier === 'tier2' && (b.email || b.ownerEmail)).length,
    tier3: businesses.filter(b => b.tier === 'tier3' && (b.email || b.ownerEmail)).length,
  };

  // Send weekly emails to all eligible businesses
  const sendWeeklyEmailsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/admin/send-weekly-emails', {
        method: 'POST',
      });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Weekly emails sent!",
        description: `Successfully sent ${data.successful} emails to eligible businesses.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send emails",
        description: error.message || "An error occurred while sending emails.",
        variant: "destructive",
      });
    },
  });

  // Send individual test email
  const sendTestEmailMutation = useMutation({
    mutationFn: async (businessId: string) => {
      return await apiRequest('/api/email/weekly-performance', {
        method: 'POST',
        body: { businessId },
      });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Test email sent!",
        description: "Weekly performance email sent successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send test email",
        description: error.message || "An error occurred while sending the test email.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark-navy mb-2">Email Management</h1>
        <p className="text-slate-custom">Manage and send performance emails to businesses</p>
      </div>

      {/* Email Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Businesses</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{emailStats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eligible for Emails</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{emailStats.eligible}</div>
            <p className="text-xs text-muted-foreground">Enhanced + Featured tiers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enhanced Tier</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{emailStats.tier2}</div>
            <p className="text-xs text-muted-foreground">Weekly performance emails</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Featured Tier</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{emailStats.tier3}</div>
            <p className="text-xs text-muted-foreground">Dashboard + emails</p>
          </CardContent>
        </Card>
      </div>

      {/* Send Weekly Emails */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Send className="mr-2" size={20} />
            Send Weekly Performance Emails
          </CardTitle>
          <CardDescription>
            Send performance emails to all Enhanced and Featured tier businesses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-800 mb-1">Email Recipients</h4>
                <p className="text-sm text-blue-700">
                  {emailStats.eligible} businesses will receive weekly performance emails including view counts, 
                  clicks, follows, and weekly growth percentages.
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={() => sendWeeklyEmailsMutation.mutate()}
            disabled={sendWeeklyEmailsMutation.isPending || emailStats.eligible === 0}
            className="w-full"
            data-testid="button-send-weekly-emails"
          >
            {sendWeeklyEmailsMutation.isPending ? (
              "Sending Emails..."
            ) : (
              `Send Weekly Emails to ${emailStats.eligible} Businesses`
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Business List with Email Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Business Email Status</CardTitle>
          <CardDescription>View and test individual business emails</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {businesses
              .filter(b => b.tier === 'tier2' || b.tier === 'tier3')
              .map((business) => (
                <div key={business.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium">{business.name}</h4>
                      <Badge variant={business.tier === 'tier3' ? 'default' : 'secondary'}>
                        {business.tier === 'tier3' ? 'Featured' : 'Enhanced'}
                      </Badge>
                      <Badge variant={business.status === 'approved' ? 'default' : 'outline'}>
                        {business.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                      {business.city} • {business.category}
                    </p>
                    <p className="text-xs text-gray-500">
                      Email: {business.ownerEmail || business.email || 'No email'}
                    </p>
                  </div>
                  <div className="ml-4">
                    {(business.email || business.ownerEmail) && business.status === 'approved' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => sendTestEmailMutation.mutate(business.id)}
                        disabled={sendTestEmailMutation.isPending}
                        data-testid={`button-test-email-${business.id}`}
                      >
                        {sendTestEmailMutation.isPending ? 'Sending...' : 'Send Test Email'}
                      </Button>
                    ) : (
                      <span className="text-xs text-gray-400">
                        {!business.email && !business.ownerEmail ? 'No email' : 'Not approved'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}