import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  MapPin, 
  Plus, 
  Edit, 
  Trash2, 
  Star,
  Eye,
  EyeOff,
  CheckCircle,
  Clock,
  Users
} from "lucide-react";

interface City {
  id: string;
  name: string;
  state: string;
  isActive: boolean;
  isLaunched: boolean;
  isPopular: boolean;
  popularOrder: number;
  businessCount: number;
  waitlistCount: number;
  isApproved: boolean;
  approvedBy?: string;
  approvedAt?: string;
  submissionSource: string;
  adminNotes?: string;
  hasCustomSEO?: boolean;
  seoGeneratedAt?: string;
  createdAt: string;
}

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

export default function CitiesManagement() {
  const [isAddCityOpen, setIsAddCityOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [newCity, setNewCity] = useState({
    name: '',
    state: '',
    adminNotes: ''
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Generate SEO mutation
  const generateSEOMutation = useMutation({
    mutationFn: async (cityId: string) => {
      return apiRequest('POST', `/api/admin/cities/${cityId}/generate-seo`);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-cities'] });
      toast({
        title: "SEO Generated Successfully",
        description: `Custom SEO content has been created for ${data.city.name}, ${data.city.state}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "SEO Generation Failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  // Fetch all cities
  const { data: cities = [], isLoading } = useQuery<City[]>({
    queryKey: ['/api/admin/all-cities'],
  });

  // Add new city mutation
  const addCityMutation = useMutation({
    mutationFn: async (cityData: typeof newCity) => {
      return apiRequest('POST', '/api/admin/cities', cityData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-cities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/popular-cities'] });
      setIsAddCityOpen(false);
      setNewCity({ name: '', state: '', adminNotes: '' });
      toast({
        title: "City Added Successfully",
        description: "The new city has been added and is ready for configuration.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add City",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  // Update city mutation
  const updateCityMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<City> }) => {
      return apiRequest('PUT', `/api/admin/cities/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-cities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/popular-cities'] });
      toast({
        title: "City Updated",
        description: "City configuration has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  // Delete city mutation
  const deleteCityMutation = useMutation({
    mutationFn: async (cityId: string) => {
      return apiRequest('DELETE', `/api/admin/cities/${cityId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-cities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/popular-cities'] });
      toast({
        title: "City Deleted",
        description: "The city has been removed from the system.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  const handleAddCity = () => {
    if (!newCity.name.trim() || !newCity.state) {
      toast({
        title: "Missing Information",
        description: "Please provide both city name and state.",
        variant: "destructive",
      });
      return;
    }
    addCityMutation.mutate(newCity);
  };

  const handleCityToggle = (cityId: string, field: keyof City, value: any) => {
    updateCityMutation.mutate({
      id: cityId,
      updates: { [field]: value }
    });
  };

  const getStatusBadge = (city: City) => {
    if (!city.isActive) {
      return <Badge variant="secondary" data-testid={`status-inactive-${city.id}`}>Inactive</Badge>;
    }
    if (!city.isApproved) {
      return <Badge variant="outline" data-testid={`status-pending-${city.id}`}>Pending Approval</Badge>;
    }
    if (!city.isLaunched) {
      return <Badge variant="default" data-testid={`status-approved-${city.id}`}>Approved</Badge>;
    }
    return <Badge variant="default" className="bg-green-600" data-testid={`status-live-${city.id}`}>Live</Badge>;
  };

  if (isLoading) {
    return <div data-testid="cities-loading">Loading cities...</div>;
  }

  return (
    <div className="space-y-6" data-testid="cities-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <MapPin className="h-6 w-6" />
            Cities Management
          </h2>
          <p className="text-muted-foreground">
            Manage all cities, approve new locations, and configure city settings.
          </p>
        </div>
        
        <Dialog open={isAddCityOpen} onOpenChange={setIsAddCityOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-city">
              <Plus className="mr-2 h-4 w-4" />
              Add City Manually
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New City</DialogTitle>
              <DialogDescription>
                Manually add a new city to the platform. This city will need approval before going live.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="city-name">City Name</Label>
                <Input
                  id="city-name"
                  data-testid="input-city-name"
                  placeholder="Enter city name..."
                  value={newCity.name}
                  onChange={(e) => setNewCity({...newCity, name: e.target.value})}
                />
              </div>
              
              <div>
                <Label htmlFor="city-state">State</Label>
                <Select value={newCity.state} onValueChange={(value) => setNewCity({...newCity, state: value})}>
                  <SelectTrigger data-testid="select-city-state">
                    <SelectValue placeholder="Select state..." />
                  </SelectTrigger>
                  <SelectContent>
                    {US_STATES.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="admin-notes">Admin Notes (Optional)</Label>
                <Textarea
                  id="admin-notes"
                  data-testid="textarea-admin-notes"
                  placeholder="Add any notes about this city..."
                  value={newCity.adminNotes}
                  onChange={(e) => setNewCity({...newCity, adminNotes: e.target.value})}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsAddCityOpen(false)}
                data-testid="button-cancel-add-city"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAddCity}
                disabled={addCityMutation.isPending}
                data-testid="button-confirm-add-city"
              >
                {addCityMutation.isPending ? 'Adding...' : 'Add City'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cities Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cities</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-cities">{cities.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Live Cities</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="stat-live-cities">
              {cities.filter((city: City) => city.isLaunched).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600" data-testid="stat-pending-cities">
              {cities.filter((city: City) => !city.isApproved).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Waitlist</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-waitlist">
              {cities.reduce((sum: number, city: City) => sum + city.waitlistCount, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cities Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Cities</CardTitle>
          <CardDescription>
            Manage all cities in your platform. Approve pending cities, configure settings, and monitor activity.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Businesses</TableHead>
                <TableHead>Waitlist</TableHead>
                <TableHead>Popular</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Launched</TableHead>
                <TableHead>Custom SEO</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cities.map((city: City) => (
                <TableRow key={city.id} data-testid={`row-city-${city.id}`}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{city.name}</div>
                      <div className="text-sm text-muted-foreground">{city.state}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(city)}
                  </TableCell>
                  <TableCell data-testid={`businesses-count-${city.id}`}>
                    {city.businessCount}
                  </TableCell>
                  <TableCell data-testid={`waitlist-count-${city.id}`}>
                    {city.waitlistCount}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={city.isPopular}
                        onCheckedChange={(checked) => 
                          handleCityToggle(city.id, 'isPopular', checked)
                        }
                        data-testid={`switch-popular-${city.id}`}
                      />
                      {city.isPopular && <Star className="h-4 w-4 text-yellow-500" />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={city.isActive}
                      onCheckedChange={(checked) => 
                        handleCityToggle(city.id, 'isActive', checked)
                      }
                      data-testid={`switch-active-${city.id}`}
                    />
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={city.isLaunched}
                      onCheckedChange={(checked) => 
                        handleCityToggle(city.id, 'isLaunched', checked)
                      }
                      disabled={!city.isApproved}
                      data-testid={`switch-launched-${city.id}`}
                    />
                  </TableCell>
                  <TableCell>
                    {city.hasCustomSEO ? (
                      <div className="flex items-center space-x-2">
                        <Badge variant="default" className="bg-green-600">
                          Generated
                        </Badge>
                        {city.seoGeneratedAt && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(city.seoGeneratedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => generateSEOMutation.mutate(city.id)}
                        disabled={generateSEOMutation.isPending}
                        data-testid={`button-generate-seo-${city.id}`}
                      >
                        {generateSEOMutation.isPending ? 'Generating...' : 'Generate SEO'}
                      </Button>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      {!city.isApproved && (
                        <Button
                          size="sm"
                          onClick={() => handleCityToggle(city.id, 'isApproved', true)}
                          data-testid={`button-approve-${city.id}`}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteCityMutation.mutate(city.id)}
                        data-testid={`button-delete-${city.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}