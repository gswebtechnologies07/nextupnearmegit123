import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Building, MapPin, Users, Calendar, RefreshCw, Save, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface AboutStatistics {
  id: string;
  totalListings: number;
  totalCities: number;
  weeklySubscribers: number;
  eventsThisMonth: number;
  useLiveData: boolean;
  isVisible: boolean;
  lastUpdated: string;
}

export function AboutPageStats() {
  const { toast } = useToast();
  const [stats, setStats] = useState<AboutStatistics | null>(null);
  const [liveStats, setLiveStats] = useState<Partial<AboutStatistics> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editValues, setEditValues] = useState<Partial<AboutStatistics>>({});

  const loadStats = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/about-stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        setEditValues(data);
      }
    } catch (error) {
      console.error('Failed to load about stats:', error);
      toast({
        title: "Error",
        description: "Failed to load about page statistics",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadLiveStats = async () => {
    try {
      const response = await fetch('/api/admin/about-stats/live');
      if (response.ok) {
        const data = await response.json();
        setLiveStats(data);
      }
    } catch (error) {
      console.error('Failed to load live stats:', error);
    }
  };

  useEffect(() => {
    loadStats();
    loadLiveStats();
  }, []);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await apiRequest('PUT', '/api/admin/about-stats', editValues);
      
      toast({
        title: "Success",
        description: "About page statistics updated successfully",
      });
      
      await loadStats();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update about page statistics",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleLiveData = async () => {
    const newUseLiveData = !editValues.useLiveData;
    setEditValues(prev => ({ ...prev, useLiveData: newUseLiveData }));
    
    if (newUseLiveData && liveStats) {
      // Auto-populate with live data when switching to live mode
      setEditValues(prev => ({
        ...prev,
        totalListings: liveStats.totalListings || prev.totalListings,
        totalCities: liveStats.totalCities || prev.totalCities,
        weeklySubscribers: liveStats.weeklySubscribers || prev.weeklySubscribers,
        eventsThisMonth: liveStats.eventsThisMonth || prev.eventsThisMonth,
      }));
    }
  };

  const handleToggleVisibility = () => {
    setEditValues(prev => ({ ...prev, isVisible: !prev.isVisible }));
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 animate-spin" />
            Loading About Page Statistics...
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>About Page Statistics</span>
            <div className="flex items-center gap-2">
              <Badge variant={editValues.useLiveData ? "default" : "secondary"}>
                {editValues.useLiveData ? "Live Data" : "Manual Override"}
              </Badge>
              <Badge variant={editValues.isVisible ? "default" : "destructive"}>
                {editValues.isVisible ? "Visible" : "Hidden"}
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Controls */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="use-live-data"
                  checked={editValues.useLiveData}
                  onCheckedChange={handleToggleLiveData}
                  data-testid="toggle-live-data"
                />
                <Label htmlFor="use-live-data">Use Live Database Data</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="is-visible"
                  checked={editValues.isVisible}
                  onCheckedChange={handleToggleVisibility}
                  data-testid="toggle-visibility"
                />
                <Label htmlFor="is-visible">Show on About Page</Label>
              </div>
            </div>
            
            <Button 
              onClick={loadLiveStats}
              variant="outline"
              size="sm"
              data-testid="refresh-live-stats"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Live Data
            </Button>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Listings */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Building className="h-4 w-4 text-primary" />
                Businesses Listed
              </Label>
              <Input
                type="number"
                value={editValues.totalListings || ''}
                onChange={(e) => setEditValues(prev => ({ 
                  ...prev, 
                  totalListings: parseInt(e.target.value) || 0 
                }))}
                disabled={editValues.useLiveData}
                data-testid="input-total-listings"
              />
              {liveStats && (
                <p className="text-sm text-gray-500">
                  Live: {liveStats.totalListings?.toLocaleString() || 'N/A'}
                </p>
              )}
            </div>

            {/* Total Cities */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Cities Covered
              </Label>
              <Input
                type="number"
                value={editValues.totalCities || ''}
                onChange={(e) => setEditValues(prev => ({ 
                  ...prev, 
                  totalCities: parseInt(e.target.value) || 0 
                }))}
                disabled={editValues.useLiveData}
                data-testid="input-total-cities"
              />
              {liveStats && (
                <p className="text-sm text-gray-500">
                  Live: {liveStats.totalCities?.toLocaleString() || 'N/A'}
                </p>
              )}
            </div>

            {/* Weekly Subscribers */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Weekly Subscribers
              </Label>
              <Input
                type="number"
                value={editValues.weeklySubscribers || ''}
                onChange={(e) => setEditValues(prev => ({ 
                  ...prev, 
                  weeklySubscribers: parseInt(e.target.value) || 0 
                }))}
                disabled={editValues.useLiveData}
                data-testid="input-weekly-subscribers"
              />
              {liveStats && (
                <p className="text-sm text-gray-500">
                  Live: {liveStats.weeklySubscribers?.toLocaleString() || 'N/A'}
                </p>
              )}
            </div>

            {/* Events This Month */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Events This Month
              </Label>
              <Input
                type="number"
                value={editValues.eventsThisMonth || ''}
                onChange={(e) => setEditValues(prev => ({ 
                  ...prev, 
                  eventsThisMonth: parseInt(e.target.value) || 0 
                }))}
                disabled={editValues.useLiveData}
                data-testid="input-events-month"
              />
              {liveStats && (
                <p className="text-sm text-gray-500">
                  Live: {liveStats.eventsThisMonth?.toLocaleString() || 'N/A'}
                </p>
              )}
            </div>
          </div>

          {/* Preview */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-3">Preview (How it appears on About page):</h4>
            <div className="grid md:grid-cols-4 gap-4 text-center">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <Building className="mx-auto text-primary mb-2" size={32} />
                <div className="text-2xl font-bold text-dark-navy">
                  {(editValues.totalListings || 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Businesses Listed</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <MapPin className="mx-auto text-primary mb-2" size={32} />
                <div className="text-2xl font-bold text-dark-navy">
                  {(editValues.totalCities || 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Cities Covered</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <Users className="mx-auto text-primary mb-2" size={32} />
                <div className="text-2xl font-bold text-dark-navy">
                  {(editValues.weeklySubscribers || 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Weekly Subscribers</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <Calendar className="mx-auto text-primary mb-2" size={32} />
                <div className="text-2xl font-bold text-dark-navy">
                  {(editValues.eventsThisMonth || 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Events This Month</div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleSave}
              disabled={isSaving}
              data-testid="save-about-stats"
            >
              {isSaving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>
          </div>

          {stats && (
            <p className="text-sm text-gray-500 text-center">
              Last updated: {new Date(stats.lastUpdated).toLocaleString()}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}