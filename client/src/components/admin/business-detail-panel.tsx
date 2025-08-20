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
        id: business.id,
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span>{business.name}</span>
              <Badge className={getStatusColor(business.status)}>
                {business.status.replace('_', ' ').toUpperCase()}
              </Badge>
              {getTierBadge(business.tier)}
            </div>
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  data-testid="edit-business"
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              ) : (
                <>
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
                </>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[calc(90vh-120px)]">
          <div className="space-y-6 p-1">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleStatusChange('approved', 'Admin approved')}
                    data-testid="quick-approve"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleStatusChange('rejected', 'Admin rejected')}
                    data-testid="quick-reject"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange('featured', 'Admin featured')}
                    data-testid="quick-feature"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    Feature
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange('flagged', 'Admin flagged for review')}
                    data-testid="quick-flag"
                  >
                    <Flag className="w-4 h-4 mr-2" />
                    Flag
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Business Name</Label>
                    {isEditing ? (
                      <Input
                        id="name"
                        value={editedBusiness.name || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, name: e.target.value })}
                        data-testid="input-business-name"
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-1">{business.name}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="businessType">Business Type</Label>
                    {isEditing ? (
                      <Input
                        id="businessType"
                        value={editedBusiness.businessType || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditedBusiness({ ...editedBusiness, businessType: e.target.value })}
                        data-testid="input-business-type"
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-1">{business.businessType}</p>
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
                        value={editedBusiness.openingDate ? editedBusiness.openingDate.split('T')[0] : ''}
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
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}