import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { 
  Building, 
  Calendar, 
  MapPin, 
  Mail, 
  Phone, 
  Globe, 
  DollarSign,
  Image,
  Plus,
  Save
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface BusinessFormData {
  name: string;
  description: string;
  category: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
  website: string;
  ownerName: string;
  ownerEmail: string;
  openingDate: string;
  listingType: "business" | "event";
  tier: "free" | "tier2" | "tier3";
  socialMedia: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  specialOffers?: string;
}

const businessCategories = [
  "Restaurant", "Coffee Shop", "Retail", "Fitness", "Beauty & Spa", "Healthcare",
  "Professional Services", "Entertainment", "Education", "Automotive", "Home & Garden", "Other"
];

const states = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS",
  "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY",
  "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

export default function ManualBusinessCreation() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<BusinessFormData>({
    name: "",
    description: "",
    category: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    phone: "",
    email: "",
    website: "",
    ownerName: "",
    ownerEmail: "",
    openingDate: "",
    listingType: "business",
    tier: "free",
    socialMedia: {},
    specialOffers: ""
  });

  const createBusinessMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      return await apiRequest("POST", "/api/admin/businesses", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Business listing created successfully!",
      });
      setIsOpen(false);
      setFormData({
        name: "",
        description: "",
        category: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        phone: "",
        email: "",
        website: "",
        ownerName: "",
        ownerEmail: "",
        openingDate: "",
        listingType: "business",
        tier: "free",
        socialMedia: {},
        specialOffers: ""
      });
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-accounts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create business listing",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createBusinessMutation.mutate(formData);
  };

  const updateField = (field: keyof BusinessFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateSocialMedia = (platform: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      socialMedia: { ...prev.socialMedia, [platform]: value }
    }));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Building size={20} />
              <span>Manual Business Creation</span>
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Create business and event listings directly through the admin panel
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-create-business">
                <Plus size={16} className="mr-2" />
                Create Listing
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Business/Event Listing</DialogTitle>
                <DialogDescription>
                  Add a new business or event listing to the platform manually
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Business/Event Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Joe's Pizza"
                      required
                      data-testid="input-business-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="listingType">Listing Type *</Label>
                    <Select value={formData.listingType} onValueChange={(value) => updateField('listingType', value)}>
                      <SelectTrigger data-testid="select-listing-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="business">Business</SelectItem>
                        <SelectItem value="event">Event</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Detailed description of the business or event..."
                    rows={3}
                    required
                    data-testid="textarea-description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => updateField('category', value)}>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {businessCategories.map(category => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tier">Tier Level *</Label>
                    <Select value={formData.tier} onValueChange={(value) => updateField('tier', value)}>
                      <SelectTrigger data-testid="select-tier">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free Tier</SelectItem>
                        <SelectItem value="tier2">Enhanced ($9.99)</SelectItem>
                        <SelectItem value="tier3">Featured ($29.99)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Location Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium flex items-center space-x-2">
                    <MapPin size={18} />
                    <span>Location Information</span>
                  </h3>
                  <div className="space-y-2">
                    <Label htmlFor="address">Street Address *</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="123 Main Street"
                      required
                      data-testid="input-address"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => updateField('city', e.target.value)}
                        placeholder="Atlanta"
                        required
                        data-testid="input-city"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Select value={formData.state} onValueChange={(value) => updateField('state', value)}>
                        <SelectTrigger data-testid="select-state">
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent>
                          {states.map(state => (
                            <SelectItem key={state} value={state}>{state}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zipCode">ZIP Code *</Label>
                      <Input
                        id="zipCode"
                        value={formData.zipCode}
                        onChange={(e) => updateField('zipCode', e.target.value)}
                        placeholder="30301"
                        required
                        data-testid="input-zipcode"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium flex items-center space-x-2">
                    <Mail size={18} />
                    <span>Contact Information</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="(404) 555-0123"
                        data-testid="input-phone"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Business Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="info@business.com"
                        data-testid="input-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={formData.website}
                        onChange={(e) => updateField('website', e.target.value)}
                        placeholder="https://www.business.com"
                        data-testid="input-website"
                      />
                    </div>
                  </div>
                </div>

                {/* Owner Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Owner Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ownerName">Owner Name *</Label>
                      <Input
                        id="ownerName"
                        value={formData.ownerName}
                        onChange={(e) => updateField('ownerName', e.target.value)}
                        placeholder="John Smith"
                        required
                        data-testid="input-owner-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ownerEmail">Owner Email *</Label>
                      <Input
                        id="ownerEmail"
                        type="email"
                        value={formData.ownerEmail}
                        onChange={(e) => updateField('ownerEmail', e.target.value)}
                        placeholder="owner@business.com"
                        required
                        data-testid="input-owner-email"
                      />
                    </div>
                  </div>
                </div>

                {/* Date Information */}
                <div className="space-y-2">
                  <Label htmlFor="openingDate">
                    {formData.listingType === 'event' ? 'Event Date *' : 'Opening Date'}
                  </Label>
                  <Input
                    id="openingDate"
                    type="date"
                    value={formData.openingDate}
                    onChange={(e) => updateField('openingDate', e.target.value)}
                    required={formData.listingType === 'event'}
                    data-testid="input-opening-date"
                  />
                </div>

                {/* Social Media */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Social Media (Optional)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="facebook">Facebook</Label>
                      <Input
                        id="facebook"
                        value={formData.socialMedia.facebook || ''}
                        onChange={(e) => updateSocialMedia('facebook', e.target.value)}
                        placeholder="https://facebook.com/business"
                        data-testid="input-facebook"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instagram">Instagram</Label>
                      <Input
                        id="instagram"
                        value={formData.socialMedia.instagram || ''}
                        onChange={(e) => updateSocialMedia('instagram', e.target.value)}
                        placeholder="https://instagram.com/business"
                        data-testid="input-instagram"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="twitter">Twitter/X</Label>
                      <Input
                        id="twitter"
                        value={formData.socialMedia.twitter || ''}
                        onChange={(e) => updateSocialMedia('twitter', e.target.value)}
                        placeholder="https://twitter.com/business"
                        data-testid="input-twitter"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="linkedin">LinkedIn</Label>
                      <Input
                        id="linkedin"
                        value={formData.socialMedia.linkedin || ''}
                        onChange={(e) => updateSocialMedia('linkedin', e.target.value)}
                        placeholder="https://linkedin.com/company/business"
                        data-testid="input-linkedin"
                      />
                    </div>
                  </div>
                </div>

                {/* Special Offers */}
                <div className="space-y-2">
                  <Label htmlFor="specialOffers">Special Offers (Optional)</Label>
                  <Textarea
                    id="specialOffers"
                    value={formData.specialOffers}
                    onChange={(e) => updateField('specialOffers', e.target.value)}
                    placeholder="Grand opening special: 20% off all orders..."
                    rows={2}
                    data-testid="textarea-special-offers"
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createBusinessMutation.isPending}
                    className="bg-teal-600 hover:bg-teal-700"
                    data-testid="button-save-business"
                  >
                    {createBusinessMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save size={16} className="mr-2" />
                        Create Listing
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <Building size={48} className="mx-auto mb-4 text-gray-400" />
          <p className="text-lg font-medium mb-2">Manual Business Creation</p>
          <p className="text-sm">Create new business and event listings directly through the admin panel</p>
        </div>
      </CardContent>
    </Card>
  );
}