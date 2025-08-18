import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Users, Building, MapPin, RefreshCw, Settings2, Save, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { PlatformStats } from "@shared/schema";

export default function StatsManagement() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  // Fetch current platform stats
  const { data: stats, isLoading } = useQuery<PlatformStats>({
    queryKey: ['/api/admin/platform-stats'],
  });

  // Form state for editing stats
  const [formData, setFormData] = useState({
    totalListings: stats?.totalListings || 0,
    totalCities: stats?.totalCities || 0,
    weeklySubscribers: stats?.weeklySubscribers || 0,
    featuredBusinesses: stats?.featuredBusinesses || 0,
    recentlyOpened: stats?.recentlyOpened || 0,
    pendingApprovals: stats?.pendingApprovals || 0,
    activeBusinessUsers: stats?.activeBusinessUsers || 0,
    isManualMode: stats?.isManualMode ?? true,
  });

  // Update form data when stats are fetched
  useState(() => {
    if (stats) {
      setFormData({
        totalListings: stats.totalListings,
        totalCities: stats.totalCities,
        weeklySubscribers: stats.weeklySubscribers,
        featuredBusinesses: stats.featuredBusinesses,
        recentlyOpened: stats.recentlyOpened,
        pendingApprovals: stats.pendingApprovals,
        activeBusinessUsers: stats.activeBusinessUsers,
        isManualMode: stats.isManualMode,
      });
    }
  });

  // Update stats mutation
  const updateStatsMutation = useMutation({
    mutationFn: async (updatedStats: Partial<PlatformStats>) => {
      return await apiRequest('/api/admin/platform-stats', {
        method: 'PUT',
        body: updatedStats,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/platform-stats'] });
      toast({
        title: "Stats Updated",
        description: "Platform statistics have been successfully updated.",
      });
      setIsEditing(false);
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update platform statistics. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Generate automated stats mutation
  const generateStatsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/admin/platform-stats/generate', {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/platform-stats'] });
      toast({
        title: "Stats Generated",
        description: "Platform statistics have been automatically generated from current data.",
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: "Failed to generate automated statistics. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: parseInt(value) || 0
    }));
  };

  const handleSave = () => {
    updateStatsMutation.mutate({
      ...formData,
      updatedBy: 'admin'
    });
  };

  const handleCancel = () => {
    if (stats) {
      setFormData({
        totalListings: stats.totalListings,
        totalCities: stats.totalCities,
        weeklySubscribers: stats.weeklySubscribers,
        featuredBusinesses: stats.featuredBusinesses,
        recentlyOpened: stats.recentlyOpened,
        pendingApprovals: stats.pendingApprovals,
        activeBusinessUsers: stats.activeBusinessUsers,
        isManualMode: stats.isManualMode,
      });
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 size={24} />
            Platform Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center h-32">
            <RefreshCw className="animate-spin" size={24} />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Management Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 size={24} />
                Platform Statistics Management
              </CardTitle>
              <CardDescription>
                Control the statistics displayed across your website. Toggle between manual entry and automated calculation.
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="manual-mode">Manual Mode</Label>
                <Switch
                  id="manual-mode"
                  checked={formData.isManualMode}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, isManualMode: checked }))
                  }
                  disabled={updateStatsMutation.isPending}
                />
              </div>
              {formData.isManualMode ? (
                <Badge variant="secondary">Manual Control</Badge>
              ) : (
                <Badge variant="outline">Automated</Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {!formData.isManualMode && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-amber-800">
                <AlertTriangle size={16} />
                <span className="font-medium">Automated Mode</span>
              </div>
              <p className="text-sm text-amber-700 mt-1">
                Statistics are calculated automatically from your database. Manual editing is disabled.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => generateStatsMutation.mutate()}
                disabled={generateStatsMutation.isPending}
              >
                <RefreshCw size={16} className="mr-2" />
                Regenerate Stats Now
              </Button>
            </div>
          )}

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Listings */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Building size={16} />
                Total Listings
              </Label>
              {isEditing && formData.isManualMode ? (
                <Input
                  type="number"
                  value={formData.totalListings}
                  onChange={(e) => handleInputChange('totalListings', e.target.value)}
                  min="0"
                />
              ) : (
                <div className="text-2xl font-bold text-num-teal">
                  {stats?.totalListings?.toLocaleString() || '0'}
                </div>
              )}
            </div>

            {/* Total Cities */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <MapPin size={16} />
                Cities Covered
              </Label>
              {isEditing && formData.isManualMode ? (
                <Input
                  type="number"
                  value={formData.totalCities}
                  onChange={(e) => handleInputChange('totalCities', e.target.value)}
                  min="0"
                />
              ) : (
                <div className="text-2xl font-bold text-num-teal">
                  {stats?.totalCities?.toLocaleString() || '0'}
                </div>
              )}
            </div>

            {/* Weekly Subscribers */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Users size={16} />
                Weekly Subscribers
              </Label>
              {isEditing && formData.isManualMode ? (
                <Input
                  type="number"
                  value={formData.weeklySubscribers}
                  onChange={(e) => handleInputChange('weeklySubscribers', e.target.value)}
                  min="0"
                />
              ) : (
                <div className="text-2xl font-bold text-num-teal">
                  {stats?.weeklySubscribers?.toLocaleString() || '0'}
                </div>
              )}
            </div>

            {/* Featured Businesses */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Building size={16} />
                Featured Businesses
              </Label>
              {isEditing && formData.isManualMode ? (
                <Input
                  type="number"
                  value={formData.featuredBusinesses}
                  onChange={(e) => handleInputChange('featuredBusinesses', e.target.value)}
                  min="0"
                />
              ) : (
                <div className="text-2xl font-bold text-num-teal">
                  {stats?.featuredBusinesses?.toLocaleString() || '0'}
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Additional Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Recently Opened</Label>
              {isEditing && formData.isManualMode ? (
                <Input
                  type="number"
                  value={formData.recentlyOpened}
                  onChange={(e) => handleInputChange('recentlyOpened', e.target.value)}
                  min="0"
                />
              ) : (
                <div className="text-xl font-semibold">
                  {stats?.recentlyOpened?.toLocaleString() || '0'}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Pending Approvals</Label>
              {isEditing && formData.isManualMode ? (
                <Input
                  type="number"
                  value={formData.pendingApprovals}
                  onChange={(e) => handleInputChange('pendingApprovals', e.target.value)}
                  min="0"
                />
              ) : (
                <div className="text-xl font-semibold">
                  {stats?.pendingApprovals?.toLocaleString() || '0'}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Active Business Users</Label>
              {isEditing && formData.isManualMode ? (
                <Input
                  type="number"
                  value={formData.activeBusinessUsers}
                  onChange={(e) => handleInputChange('activeBusinessUsers', e.target.value)}
                  min="0"
                />
              ) : (
                <div className="text-xl font-semibold">
                  {stats?.activeBusinessUsers?.toLocaleString() || '0'}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4">
            <div className="text-sm text-gray-500">
              Last updated: {stats?.lastUpdated ? new Date(stats.lastUpdated).toLocaleString() : 'Never'}
              {stats?.updatedBy && ` by ${stats.updatedBy}`}
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSave}
                    disabled={updateStatsMutation.isPending || !formData.isManualMode}
                  >
                    <Save size={16} className="mr-2" />
                    {updateStatsMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => setIsEditing(true)}
                  disabled={!formData.isManualMode}
                >
                  <Settings2 size={16} className="mr-2" />
                  Edit Statistics
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}