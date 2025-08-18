import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Plus, Users, Building, Mail, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { City } from "@shared/schema";

const states = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", 
  "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", 
  "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", 
  "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", 
  "WI", "WY"
];

export default function CityLaunchManager() {
  const { toast } = useToast();
  const [isAddCityOpen, setIsAddCityOpen] = useState(false);
  const [newCityData, setNewCityData] = useState({
    name: "",
    state: "",
    isActive: false
  });

  // Fetch cities data
  const { data: cities = [], isLoading } = useQuery<City[]>({
    queryKey: ['/api/admin/cities-management'],
  });

  // Add city mutation
  const addCityMutation = useMutation({
    mutationFn: async (cityData: any) => {
      return await apiRequest('/api/admin/cities', 'POST', {
        ...cityData,
        addedBy: 'admin'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cities-management'] });
      toast({
        title: "City Added",
        description: "New city has been added to the platform.",
      });
      setNewCityData({ name: "", state: "", isActive: false });
      setIsAddCityOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to Add City",
        description: "There was an error adding the city. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Launch city mutation (activates city and sends emails)
  const launchCityMutation = useMutation({
    mutationFn: async (cityId: string) => {
      return await apiRequest(`/api/admin/cities/${cityId}/launch`, 'POST');
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cities-management'] });
      toast({
        title: "City Launched!",
        description: `${data.city} has been activated and ${data.emailsSent} waitlist subscribers have been notified.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Launch Failed",
        description: "There was an error launching the city. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Toggle city active status
  const toggleCityMutation = useMutation({
    mutationFn: async ({ cityId, isActive }: { cityId: string; isActive: boolean }) => {
      return await apiRequest(`/api/admin/cities/${cityId}`, 'PATCH', { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cities-management'] });
      toast({
        title: "City Updated",
        description: "City status has been updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "There was an error updating the city status.",
        variant: "destructive",
      });
    },
  });

  const handleAddCity = () => {
    if (!newCityData.name.trim()) {
      toast({
        title: "City Name Required",
        description: "Please enter a city name.",
        variant: "destructive",
      });
      return;
    }
    addCityMutation.mutate(newCityData);
  };

  const handleLaunchCity = (cityId: string) => {
    launchCityMutation.mutate(cityId);
  };

  const handleToggleActive = (cityId: string, currentStatus: boolean) => {
    toggleCityMutation.mutate({ cityId, isActive: !currentStatus });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin size={24} />
            City Launch Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading cities...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin size={24} />
          City Launch Management
        </CardTitle>
        <CardDescription>
          Manage cities, activate them for launch, and notify waitlist subscribers
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New City Button */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium">Cities ({cities.length})</h3>
            <p className="text-sm text-gray-600">Add cities manually or they'll be created automatically when businesses are added</p>
          </div>
          
          <Dialog open={isAddCityOpen} onOpenChange={setIsAddCityOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-city">
                <Plus size={16} className="mr-2" />
                Add City
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New City</DialogTitle>
                <DialogDescription>
                  Add a city to the platform. You can activate it now or leave it inactive for future launch.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city-name">City Name *</Label>
                    <Input
                      id="city-name"
                      value={newCityData.name}
                      onChange={(e) => setNewCityData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Atlanta"
                      data-testid="input-city-name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="city-state">State</Label>
                    <Select value={newCityData.state} onValueChange={(value) => setNewCityData(prev => ({ ...prev, state: value }))}>
                      <SelectTrigger data-testid="select-city-state">
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map(state => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="city-active"
                    checked={newCityData.isActive}
                    onCheckedChange={(checked) => setNewCityData(prev => ({ ...prev, isActive: checked }))}
                    data-testid="switch-city-active"
                  />
                  <Label htmlFor="city-active">Activate immediately</Label>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsAddCityOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleAddCity}
                    disabled={addCityMutation.isPending}
                    data-testid="button-save-city"
                  >
                    {addCityMutation.isPending ? 'Adding...' : 'Add City'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Separator />

        {/* Cities List */}
        <div className="space-y-4">
          {cities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MapPin size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="mb-2">No cities added yet</p>
              <p className="text-sm">Cities will appear here when you add them manually or when businesses are submitted</p>
            </div>
          ) : (
            cities.map((city) => (
              <div key={city.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`city-row-${city.name}`}>
                <div className="flex items-center gap-4">
                  <div>
                    <h4 className="font-medium flex items-center gap-2">
                      {city.name}{city.state && `, ${city.state}`}
                      {city.isLaunched && <Badge variant="default" className="bg-green-100 text-green-800">Launched</Badge>}
                      {city.isActive && !city.isLaunched && <Badge variant="secondary">Active</Badge>}
                      {!city.isActive && <Badge variant="outline">Inactive</Badge>}
                    </h4>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center gap-1">
                        <Users size={14} />
                        {city.waitlistCount || 0} waitlist
                      </span>
                      <span className="flex items-center gap-1">
                        <Building size={14} />
                        {city.businessCount || 0} businesses
                      </span>
                      <span>Added {city.addedBy === 'admin' ? 'manually' : 'automatically'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Active Toggle */}
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={city.isActive}
                      onCheckedChange={() => handleToggleActive(city.id, city.isActive)}
                      disabled={toggleCityMutation.isPending}
                      data-testid={`switch-city-active-${city.name}`}
                    />
                    <Label className="text-sm">Active</Label>
                  </div>

                  {/* Launch Button */}
                  {!city.isLaunched && city.isActive && city.waitlistCount > 0 && (
                    <Button
                      onClick={() => handleLaunchCity(city.id)}
                      disabled={launchCityMutation.isPending}
                      size="sm"
                      data-testid={`button-launch-${city.name}`}
                    >
                      <Mail size={14} className="mr-2" />
                      Launch & Notify
                    </Button>
                  )}

                  {city.isLaunched && (
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <CheckCircle size={16} />
                      Launched {city.launchDate && new Date(city.launchDate).toLocaleDateString()}
                    </div>
                  )}

                  {!city.isActive && (
                    <div className="flex items-center gap-1 text-gray-400 text-sm">
                      <Clock size={16} />
                      Inactive
                    </div>
                  )}

                  {city.isActive && !city.isLaunched && city.waitlistCount === 0 && (
                    <div className="flex items-center gap-1 text-orange-500 text-sm">
                      <AlertCircle size={16} />
                      No waitlist
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Help Text */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">How City Launches Work</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Cities are added automatically when businesses submit listings in new cities</li>
            <li>• You can also add cities manually to prepare for launch</li>
            <li>• Toggle "Active" to make a city visible on your website</li>
            <li>• Click "Launch & Notify" to send emails to everyone on that city's waitlist</li>
            <li>• Launched cities show a "Launched" badge and the launch date</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}