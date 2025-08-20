import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Star,
  Clock,
  MapPin,
  Building2,
  Calendar,
  User,
  Unlock,
} from 'lucide-react';
import { format } from 'date-fns';

interface FeaturedSlot {
  id: string;
  cityId: string;
  cityName: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  businessId: string | null;
  businessName: string | null;
  isOccupied: boolean;
  startDate: string | null;
  endDate: string | null;
  holdUntil: string | null;
  isOnHold: boolean;
}

interface City {
  id: string;
  name: string;
  state: string;
}

interface Category {
  id: string;
  name: string;
}

interface Subcategory {
  id: string;
  name: string;
  categoryId: string;
}

interface Business {
  id: string;
  name: string;
  status: string;
  tier: number;
}

export default function FeaturedSlotManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAssignSlotOpen, setIsAssignSlotOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<FeaturedSlot | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Fetch featured slots
  const { data: slots = [], isLoading: slotsLoading } = useQuery<FeaturedSlot[]>({
    queryKey: ['/api/admin/featured-slots', selectedCity, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCity !== 'all') params.append('city', selectedCity);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      
      const response = await apiRequest('GET', `/api/admin/featured-slots?${params}`);
      return response.json();
    },
  });

  // Fetch cities, categories, and businesses for dropdowns
  const { data: cities = [] } = useQuery<City[]>({ queryKey: ['/api/admin/all-cities'] });
  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ['/api/admin/categories'] });
  const { data: subcategories = [] } = useQuery<Subcategory[]>({ queryKey: ['/api/admin/subcategories'] });
  const { data: businesses = [] } = useQuery<Business[]>({ 
    queryKey: ['/api/admin/businesses', 'tier3'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/businesses?tier=3&status=approved');
      return response.json();
    },
  });

  // Assign slot mutation
  const assignSlotMutation = useMutation({
    mutationFn: async (data: {
      slotId: string;
      businessId: string;
      startDate: string;
      endDate: string;
    }) => {
      return apiRequest('POST', '/api/admin/featured-slots/assign', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-slots'] });
      setIsAssignSlotOpen(false);
      setSelectedSlot(null);
      setSelectedBusiness('');
      setStartDate('');
      setEndDate('');
      toast({
        title: "Slot Assigned",
        description: "Featured slot has been assigned successfully.",
      });
    },
  });

  // Release slot mutation
  const releaseSlotMutation = useMutation({
    mutationFn: async (slotId: string) => {
      return apiRequest('POST', `/api/admin/featured-slots/${slotId}/release`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-slots'] });
      toast({
        title: "Slot Released",
        description: "Featured slot has been released successfully.",
      });
    },
  });

  // Extend hold mutation
  const extendHoldMutation = useMutation({
    mutationFn: async ({ slotId, hours }: { slotId: string; hours: number }) => {
      return apiRequest('POST', `/api/admin/featured-slots/${slotId}/extend-hold`, { hours });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-slots'] });
      toast({
        title: "Hold Extended",
        description: "Featured slot hold has been extended successfully.",
      });
    },
  });

  const handleAssignSlot = () => {
    if (selectedSlot && selectedBusiness && startDate && endDate) {
      assignSlotMutation.mutate({
        slotId: selectedSlot.id,
        businessId: selectedBusiness,
        startDate,
        endDate,
      });
    }
  };

  const openAssignDialog = (slot: FeaturedSlot) => {
    setSelectedSlot(slot);
    setIsAssignSlotOpen(true);
  };

  const getSlotStatus = (slot: FeaturedSlot) => {
    if (slot.isOccupied && slot.businessName) {
      return (
        <Badge className="bg-green-100 text-green-800">
          Occupied by {slot.businessName}
        </Badge>
      );
    }
    if (slot.isOnHold && slot.holdUntil) {
      const holdUntil = new Date(slot.holdUntil);
      const isExpired = holdUntil < new Date();
      return (
        <Badge className={isExpired ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}>
          {isExpired ? 'Hold Expired' : `On Hold until ${format(holdUntil, 'MMM dd, HH:mm')}`}
        </Badge>
      );
    }
    return (
      <Badge variant="outline">
        Available
      </Badge>
    );
  };

  if (slotsLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="featured-slot-management">
      {/* Header with Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            Featured Slot Inventory
          </CardTitle>
          <div className="flex gap-4 mt-4">
            <div className="flex-1">
              <Label htmlFor="city-filter">Filter by City</Label>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger data-testid="filter-city">
                  <SelectValue placeholder="All Cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {cities.map((city) => (
                    <SelectItem key={city.id} value={city.id}>
                      {city.name}, {city.state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label htmlFor="category-filter">Filter by Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger data-testid="filter-category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Slot Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Slot Inventory ({slots.length} slots)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Location</TableHead>
                <TableHead>Category → Subcategory</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slots.map((slot) => (
                <TableRow key={slot.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      {slot.cityName}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{slot.categoryName}</div>
                      <div className="text-gray-500">→ {slot.subcategoryName}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getSlotStatus(slot)}
                  </TableCell>
                  <TableCell>
                    {slot.startDate && slot.endDate ? (
                      <div className="text-sm">
                        <div>{format(new Date(slot.startDate), 'MMM dd, yyyy')}</div>
                        <div className="text-gray-500">to {format(new Date(slot.endDate), 'MMM dd, yyyy')}</div>
                      </div>
                    ) : (
                      <span className="text-gray-400">Not scheduled</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {!slot.isOccupied && (
                        <Button
                          size="sm"
                          onClick={() => openAssignDialog(slot)}
                          data-testid={`assign-slot-${slot.id}`}
                        >
                          <User className="w-4 h-4 mr-1" />
                          Assign
                        </Button>
                      )}
                      {slot.isOccupied && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => releaseSlotMutation.mutate(slot.id)}
                          data-testid={`release-slot-${slot.id}`}
                        >
                          <Unlock className="w-4 h-4 mr-1" />
                          Release
                        </Button>
                      )}
                      {slot.isOnHold && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => extendHoldMutation.mutate({ slotId: slot.id, hours: 24 })}
                          data-testid={`extend-hold-${slot.id}`}
                        >
                          <Clock className="w-4 h-4 mr-1" />
                          Extend 24h
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {slots.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Star size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No featured slots found</p>
              <p className="text-sm mt-2">
                {selectedCity !== 'all' || selectedCategory !== 'all' 
                  ? 'Try adjusting your filters'
                  : 'Featured slots will be created automatically as categories are added'
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Slot Dialog */}
      <Dialog open={isAssignSlotOpen} onOpenChange={setIsAssignSlotOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Featured Slot</DialogTitle>
          </DialogHeader>
          {selectedSlot && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium">{selectedSlot.cityName} → {selectedSlot.categoryName} → {selectedSlot.subcategoryName}</h4>
                <p className="text-sm text-gray-600">One slot per subcategory per city (Phase 1 rule)</p>
              </div>
              
              <div>
                <Label htmlFor="business-select">Select Business (Tier 3 only)</Label>
                <Select value={selectedBusiness} onValueChange={setSelectedBusiness}>
                  <SelectTrigger data-testid="select-business">
                    <SelectValue placeholder="Choose a Tier 3 business" />
                  </SelectTrigger>
                  <SelectContent>
                    {businesses
                      .filter(b => b.tier === 3 && b.status === 'approved')
                      .map((business) => (
                        <SelectItem key={business.id} value={business.id}>
                          {business.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    data-testid="input-start-date"
                  />
                </div>
                <div>
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    data-testid="input-end-date"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAssignSlotOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleAssignSlot}
                  disabled={!selectedBusiness || !startDate || !endDate || assignSlotMutation.isPending}
                  data-testid="confirm-assign-slot"
                >
                  Assign Slot
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}