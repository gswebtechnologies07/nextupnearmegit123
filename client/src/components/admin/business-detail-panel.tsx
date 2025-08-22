import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Calendar,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  DollarSign,
  Star,
  Eye,
  Edit3,
  Save,
  X,
  CheckCircle,
  XCircle,
  Flag,
  Archive,
  Trash2,
  Camera,
} from 'lucide-react';
import { format } from 'date-fns';

interface BusinessDetailPanelProps {
  business: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function BusinessDetailPanel({ business, isOpen, onClose }: BusinessDetailPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editedBusiness, setEditedBusiness] = useState(business);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (updatedData: any) => {
      return apiRequest('PUT', `/api/admin/businesses/${business.id}`, updatedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      setIsEditing(false);
      toast({
        title: "Business Updated",
        description: "Business details have been saved successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update business details.",
        variant: "destructive",
      });
    },
  });

  // Status update mutation
  const statusMutation = useMutation({
    mutationFn: async ({ status, reason }: { status: string; reason?: string }) => {
      return apiRequest('POST', '/api/admin/update-business-status', {
        businessId: business.id,
        status,
        reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Status Updated",
        description: "Business status has been updated successfully.",
      });
    },
  });

  const handleSave = () => {
    updateMutation.mutate(editedBusiness);
  };

  const handleCancel = () => {
    setEditedBusiness(business);
    setIsEditing(false);
  };

  const handleStatusChange = (status: string, reason?: string) => {
    statusMutation.mutate({ status, reason });
  };

  // Tier upgrade mutation
  const tierUpgradeMutation = useMutation({
    mutationFn: async ({ tier }: { tier: 'tier2' | 'tier3' }) => {
      return apiRequest('POST', '/api/test-payment-success', {
        businessId: business.id,
        tier
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Tier Upgraded",
        description: "Business tier has been upgraded successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Upgrade Failed",
        description: "Failed to upgrade business tier.",
        variant: "destructive",
      });
    },
  });

  const handleTierUpgrade = (tier: 'tier2' | 'tier3') => {
    const tierName = tier === 'tier2' ? 'Enhanced ($9.99)' : 'Featured ($29.99)';
    if (confirm(`Upgrade "${business.name}" to ${tierName}?`)) {
      tierUpgradeMutation.mutate({ tier });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'featured': return 'bg-purple-100 text-purple-800';
      case 'flagged': return 'bg-red-100 text-red-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'recently_opened': return 'bg-teal-100 text-teal-800';
      case 'coming_soon': return 'bg-indigo-100 text-indigo-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTierBadge = (tier: number) => {
    switch (tier) {
      case 1: return <Badge variant="outline">Free</Badge>;
      case 2: return <Badge className="bg-blue-100 text-blue-800">Enhanced ($9.99)</Badge>;
      case 3: return <Badge className="bg-purple-100 text-purple-800">Featured ($29.99)</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  if (!business) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl w-[90vw] max-h-[95vh] overflow-hidden">
        <DialogHeader className="pb-6">
          <div className="flex items-center gap-4">
            <DialogTitle className="flex items-center gap-3 flex-1 min-w-0">
              <span className="truncate">{business.name}</span>
              <Badge className={getStatusColor(business.status)}>
                {business.status.replace('_', ' ').toUpperCase()}
              </Badge>
              {getTierBadge(business.tier)}
            </DialogTitle>
            {isEditing && (
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  data-testid="cancel-edit"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  data-testid="save-business"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            )}
          </div>
        </DialogHeader>

        <ScrollArea className="h-[calc(90vh-120px)] w-full overflow-x-auto">
          <div className="space-y-6 p-1 min-w-0">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-w-0 overflow-x-auto">
                  {/* Status Actions */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">Status Actions</h4>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant={business.status === 'approved' ? 'default' : 'outline'}
                        onClick={() => handleStatusChange('approved', 'Admin approved')}
                        data-testid="quick-approve"
                        className={business.status === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'hover:bg-green-50'}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        {business.status === 'approved' ? 'Approved' : 'Approve'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange('rejected', 'Admin rejected')}
                        data-testid="quick-reject"
                        className="hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant={business.status === 'featured' ? 'default' : 'outline'}
                        onClick={() => handleStatusChange('featured', 'Admin featured')}
                        data-testid="quick-feature"
                        className={business.status === 'featured' ? 'bg-purple-600 hover:bg-purple-700' : 'hover:bg-purple-50'}
                      >
                        <Star className="w-4 h-4 mr-2" />
                        {business.status === 'featured' ? 'Featured' : 'Feature'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange('flagged', 'Admin flagged for review')}
                        data-testid="quick-flag"
                        className="hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300"
                      >
                        <Flag className="w-4 h-4 mr-2" />
                        Flag
                      </Button>
                    </div>
                  </div>

                  {/* Tier Actions */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">Tier Upgrades</h4>
                    <div className="flex flex-wrap gap-2">
                      {business.tier === 'free' && (
                        <>
                          <Button
                            onClick={() => handleTierUpgrade('tier2')}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            size="sm"
                            disabled={tierUpgradeMutation.isPending}
                          >
                            → Enhanced ($9.99)
                          </Button>
                          <Button
                            onClick={() => handleTierUpgrade('tier3')}
                            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white"
                            size="sm"
                            disabled={tierUpgradeMutation.isPending}
                          >
                            → Featured ($29.99)
                          </Button>
                        </>
                      )}
                      
                      {business.tier === 'tier2' && (
                        <Button
                          onClick={() => handleTierUpgrade('tier3')}
                          className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white"
                          size="sm"
                          disabled={tierUpgradeMutation.isPending}
                        >
                          → Featured ($29.99)
                        </Button>
                      )}
                      
                      {business.tier === 'tier3' && (
                        <div className="text-sm text-green-600 font-medium">
                          ✓ Already Featured Tier
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Edit Actions */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">Edit Actions</h4>
                    <div className="flex flex-wrap gap-2">
                      {!isEditing ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditing(true)}
                          data-testid="edit-business"
                          className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300"
                        >
                          <Edit3 className="w-4 h-4 mr-2" />
                          Edit Details
                        </Button>
                      ) : (
                        <div className="text-sm text-gray-500 italic">
                          Currently editing - use Save/Cancel buttons above
                        </div>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`/businesses/${business.id}`, '_blank')}
                        data-testid="view-business"
                        className="hover:bg-gray-50"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Public
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabbed Content */}
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details" data-testid="tab-details">Details</TabsTrigger>
                <TabsTrigger value="photos" data-testid="tab-photos">Photos</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-6 mt-6">
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="min-w-0">
                        <Label htmlFor="name">Business Name</Label>
                        {isEditing ? (
                          <Input
                            id="name"
                            value={editedBusiness.name || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, name: e.target.value })}
                            data-testid="input-business-name"
                            className="w-full"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1 break-words">{business.name}</p>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Label htmlFor="businessType">Business Type</Label>
                        {isEditing ? (
                          <Input
                            id="businessType"
                            value={editedBusiness.businessType || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, businessType: e.target.value })}
                            data-testid="input-business-type"
                            className="w-full"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1 break-words">{business.businessType}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      {isEditing ? (
                        <Textarea
                          id="description"
                          value={editedBusiness.description || ''}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditedBusiness({ ...editedBusiness, description: e.target.value })}
                          rows={3}
                          data-testid="input-description"
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">{business.description}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Phone className="w-5 h-5" />
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        {isEditing ? (
                          <Input
                            id="phone"
                            value={editedBusiness.phone || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, phone: e.target.value })}
                            data-testid="input-phone"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1">{business.phone || 'Not provided'}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        {isEditing ? (
                          <Input
                            id="email"
                            type="email"
                            value={editedBusiness.email || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, email: e.target.value })}
                            data-testid="input-email"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1">{business.email || 'Not provided'}</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      {isEditing ? (
                        <Input
                          id="website"
                          value={editedBusiness.website || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, website: e.target.value })}
                          data-testid="input-website"
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">
                          {business.website ? (
                            <a href={business.website} target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">
                              {business.website}
                            </a>
                          ) : (
                            'Not provided'
                          )}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Location */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      Location
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="address">Address</Label>
                      {isEditing ? (
                        <Input
                          id="address"
                          value={editedBusiness.address || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, address: e.target.value })}
                          data-testid="input-address"
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">{business.address}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="city">City</Label>
                        {isEditing ? (
                          <Input
                            id="city"
                            value={editedBusiness.city || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, city: e.target.value })}
                            data-testid="input-city"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1">{business.city}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="state">State</Label>
                        {isEditing ? (
                          <Input
                            id="state"
                            value={editedBusiness.state || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, state: e.target.value })}
                            data-testid="input-state"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1">{business.state}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="zipCode">ZIP Code</Label>
                        {isEditing ? (
                          <Input
                            id="zipCode"
                            value={editedBusiness.zipCode || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, zipCode: e.target.value })}
                            data-testid="input-zip"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1">{business.zipCode}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Dates & Timeline */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Dates & Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="openingDate">Opening Date</Label>
                        {isEditing ? (
                          <Input
                            id="openingDate"
                            type="date"
                            value={editedBusiness.openingDate || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, openingDate: e.target.value })}
                            data-testid="input-opening-date"
                          />
                        ) : (
                          <p className="text-sm text-gray-600 mt-1">
                            {business.openingDate ? format(new Date(business.openingDate), 'MMM dd, yyyy') : 'Not set'}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>Submitted</Label>
                        <p className="text-sm text-gray-600 mt-1">
                          {business.createdAt ? format(new Date(business.createdAt), 'MMM dd, yyyy HH:mm') : 'Unknown'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* System Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">System Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">ID:</span> {business.id}
                      </div>
                      <div>
                        <span className="font-medium">Tier:</span> {business.tier} {getTierBadge(business.tier)}
                      </div>
                      <div>
                        <span className="font-medium">Created:</span> {business.createdAt ? format(new Date(business.createdAt), 'MMM dd, yyyy HH:mm') : 'Unknown'}
                      </div>
                      <div>
                        <span className="font-medium">Updated:</span> {business.updatedAt ? format(new Date(business.updatedAt), 'MMM dd, yyyy HH:mm') : 'Unknown'}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="photos" className="space-y-6 mt-6">
                {/* Business Photos */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Business Photos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {business.photos && business.photos.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {business.photos.map((photo: string, index: number) => (
                          <div key={index} className="aspect-square rounded-lg overflow-hidden border">
                            <img 
                              src={photo} 
                              alt={`${business.name} photo ${index + 1}`}
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                              data-testid={`business-photo-${index}`}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Camera className="w-8 h-8 text-gray-400" />
                        </div>
                        <p>No photos uploaded for this business</p>
                        <p className="text-sm">Photos are required for Enhanced and Featured tiers</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Photo Guidelines */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Photo Guidelines</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-sm text-gray-600">
                      <h4 className="font-medium text-gray-900 mb-2">Photo Requirements:</h4>
                      <ul className="space-y-1 list-disc list-inside">
                        <li><strong>Free Tier:</strong> Photos hidden from public (stored but not displayed)</li>
                        <li><strong>Enhanced Tier:</strong> Up to 3 photos displayed publicly</li>
                        <li><strong>Featured Tier:</strong> Up to 5 photos displayed publicly</li>
                        <li><strong>Format:</strong> JPEG, PNG, WebP accepted</li>
                        <li><strong>Size:</strong> Maximum 5MB per photo</li>
                        <li><strong>Quality:</strong> High-resolution recommended (1200px+ width)</li>
                      </ul>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800">
                        <strong>Note:</strong> Photos for Free tier businesses are stored but not displayed publicly until they upgrade to Enhanced or Featured tiers.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}