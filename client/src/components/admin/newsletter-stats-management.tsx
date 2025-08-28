import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  BarChart3,
  Users,
  Settings,
  RefreshCw,
  Save,
  TrendingUp
} from "lucide-react";

interface NewsletterStatsSettings {
  use_live_data: string;
  subscriber_count: string;
  send_frequency: string;
  spam_promise: string;
}

interface LiveStats {
  active_subscribers: number;
  total_subscribers: number;
}

export default function NewsletterStatsManagement() {
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current settings
  const { data: settings, isLoading: settingsLoading } = useQuery<NewsletterStatsSettings>({
    queryKey: ['/api/admin/newsletter-stats-settings'],
  });

  // Fetch live stats
  const { data: liveStats, isLoading: liveStatsLoading } = useQuery<LiveStats>({
    queryKey: ['/api/admin/newsletter-live-stats'],
  });

  // Form state
  const [formData, setFormData] = useState<NewsletterStatsSettings>({
    use_live_data: 'true',
    subscriber_count: '4200',
    send_frequency: 'Monthly on the 1st',
    spam_promise: 'No Spam Promise'
  });

  // Update form data when settings load
  useState(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: NewsletterStatsSettings) => {
      return apiRequest('PUT', '/api/admin/newsletter-stats-settings', data);
    },
    onSuccess: () => {
      toast({
        title: "Settings Updated",
        description: "Newsletter stats settings have been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/newsletter-stats-settings'] });
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update newsletter stats settings.",
        variant: "destructive",
      });
    }
  });

  const handleSave = () => {
    updateSettingsMutation.mutate(formData);
  };

  const handleToggleLiveData = (enabled: boolean) => {
    setFormData(prev => ({
      ...prev,
      use_live_data: enabled.toString()
    }));
  };

  const useLiveData = formData.use_live_data === 'true';
  const displayCount = useLiveData ? liveStats?.active_subscribers || 0 : parseInt(formData.subscriber_count) || 0;

  if (settingsLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Newsletter Stats Management
            </CardTitle>
            <CardDescription>Loading...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Display Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Current Newsletter Page Display
          </CardTitle>
          <CardDescription>
            This is what users currently see on the newsletter page
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <Users className="w-5 h-5 text-teal-600" />
              <span className="font-medium">{displayCount.toLocaleString()}+ Subscribers</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <span className="font-medium">{formData.send_frequency}</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <span className="font-medium">{formData.spam_promise}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Database Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Live Database Statistics
          </CardTitle>
          <CardDescription>
            Real-time data from your newsletter database
          </CardDescription>
        </CardHeader>
        <CardContent>
          {liveStatsLoading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading live stats...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-700">
                  {liveStats?.active_subscribers?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-green-600">Active Subscribers</div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-700">
                  {liveStats?.total_subscribers?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-blue-600">Total Subscribers</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settings Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Newsletter Stats Settings
          </CardTitle>
          <CardDescription>
            Control how subscriber statistics are displayed on the newsletter page
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Toggle between live data and manual */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-1">
              <Label className="text-base font-medium">
                Use Live Database Data
              </Label>
              <p className="text-sm text-gray-600">
                {useLiveData 
                  ? "Automatically shows real subscriber count from database" 
                  : "Uses custom subscriber count you set below"
                }
              </p>
            </div>
            <Switch
              checked={useLiveData}
              onCheckedChange={handleToggleLiveData}
              disabled={updateSettingsMutation.isPending}
            />
          </div>

          {/* Manual subscriber count (only when live data is off) */}
          {!useLiveData && (
            <div className="space-y-2">
              <Label htmlFor="subscriber_count">Custom Subscriber Count</Label>
              <Input
                id="subscriber_count"
                type="number"
                value={formData.subscriber_count}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  subscriber_count: e.target.value
                }))}
                placeholder="4200"
                disabled={updateSettingsMutation.isPending}
              />
              <p className="text-sm text-gray-600">
                This will display as "{parseInt(formData.subscriber_count || '0').toLocaleString()}+ Subscribers" on the newsletter page
              </p>
            </div>
          )}

          {/* Send frequency */}
          <div className="space-y-2">
            <Label htmlFor="send_frequency">Send Frequency Text</Label>
            <Input
              id="send_frequency"
              value={formData.send_frequency}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                send_frequency: e.target.value
              }))}
              placeholder="Monthly on the 1st"
              disabled={updateSettingsMutation.isPending}
            />
          </div>

          {/* Spam promise */}
          <div className="space-y-2">
            <Label htmlFor="spam_promise">Spam Promise Text</Label>
            <Input
              id="spam_promise"
              value={formData.spam_promise}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                spam_promise: e.target.value
              }))}
              placeholder="No Spam Promise"
              disabled={updateSettingsMutation.isPending}
            />
          </div>

          {/* Save button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleSave}
              disabled={updateSettingsMutation.isPending}
              className="flex items-center gap-2"
            >
              {updateSettingsMutation.isPending ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}