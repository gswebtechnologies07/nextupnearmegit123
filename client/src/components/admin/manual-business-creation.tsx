import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Building2, MapPin, Calendar, Star, DollarSign } from "lucide-react";

interface ManualBusinessForm {
  name: string;
  description: string;
  category: string;
  subcategory: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
  website: string;
  openingDate: string;
  tier: string;
  status: string;
  socialMedia: {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
  };
}

const mainCategories = [
  "Food & Drink",
  "Shopping & Retail",
  "Health & Beauty",
  "Entertainment",
  "Services",
  "Professional Services",
  "Home & Garden",
  "Sports & Recreation",
  "Arts & Culture",
  "Automotive",
  "Technology",
  "Education"
];

const subcategoriesByCategory: Record<string, string[]> = {
  "Food & Drink": [
    "Restaurant", "Cafe", "Bar", "Fast Food", "Fine Dining", "Bakery", 
    "Food Truck", "Brewery", "Catering", "Coffee Shop"
  ],
  "Shopping & Retail": [
    "Clothing Store", "Grocery Store", "Electronics", "Bookstore", 
    "Jewelry", "Home Goods", "Sporting Goods", "Pet Store", "Pharmacy"
  ],
  "Health & Beauty": [
    "Spa", "Salon", "Fitness Center", "Medical Practice", "Dental Office",
    "Massage Therapy", "Yoga Studio", "Dermatology", "Physical Therapy"
  ],
  "Entertainment": [
    "Movie Theater", "Concert Venue", "Club", "Gaming", "Recreation Center",
    "Bowling Alley", "Arcade", "Comedy Club", "Dance Studio"
  ],
  "Services": [
    "Cleaning Service", "Repair Service", "Delivery Service", "Pet Services",
    "Photography", "Event Planning", "Transportation", "Storage", "Security"
  ],
  "Professional Services": [
    "Legal Services", "Accounting", "Consulting", "Real Estate", 
    "Financial Services", "Insurance", "Marketing", "Architecture"
  ]
};

export default function ManualBusinessCreation() {
  const [formData, setFormData] = useState<ManualBusinessForm>({
    name: "",
    description: "",
    category: "",
    subcategory: "",
    address: "",
    city: "Atlanta",
    state: "GA",
    zipCode: "",
    phone: "",
    email: "",
    website: "",
    openingDate: "",
    tier: "free",
    status: "approved",
    socialMedia: {
      facebook: "",
      instagram: "",
      twitter: "",
      linkedin: ""
    }
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createBusinessMutation = useMutation({
    mutationFn: async (businessData: ManualBusinessForm) => {
      const response = await apiRequest("POST", "/api/admin/create-manual-business", businessData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Business Created",
        description: "Business has been successfully added to the platform.",
      });
      // Reset form
      setFormData({
        name: "",
        description: "",
        category: "",
        subcategory: "",
        address: "",
        city: "Atlanta",
        state: "GA",
        zipCode: "",
        phone: "",
        email: "",
        website: "",
        openingDate: "",
        tier: "free",
        status: "approved",
        socialMedia: { facebook: "", instagram: "", twitter: "", linkedin: "" }
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create business",
        variant: "destructive",
      });
    }
  });

  const handleInputChange = (field: keyof ManualBusinessForm, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSocialMediaChange = (platform: keyof ManualBusinessForm['socialMedia'], value: string) => {
    setFormData(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [platform]: value
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.address) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Name, Category, Address)",
        variant: "destructive",
      });
      return;
    }
    createBusinessMutation.mutate(formData);
  };

  const availableSubcategories = formData.category ? subcategoriesByCategory[formData.category] || [] : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Create New Business Listing
          </CardTitle>
          <CardDescription>
            Add a new business directly to the platform for the Atlanta launch
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Business Name *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter business name..."
                  required
                  data-testid="input-business-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="contact@business.com"
                  data-testid="input-email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe the business..."
                rows={3}
                data-testid="input-description"
              />
            </div>

            {/* Category Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Category *</label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => {
                    handleInputChange('category', value);
                    setFormData(prev => ({ ...prev, subcategory: "" })); // Reset subcategory
                  }}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {mainCategories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Subcategory</label>
                <Select 
                  value={formData.subcategory} 
                  onValueChange={(value) => handleInputChange('subcategory', value)}
                  disabled={!formData.category}
                >
                  <SelectTrigger data-testid="select-subcategory">
                    <SelectValue placeholder="Select subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSubcategories.map(subcategory => (
                      <SelectItem key={subcategory} value={subcategory}>
                        {subcategory}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Location Information
              </h3>
              <div>
                <label className="block text-sm font-medium mb-2">Address *</label>
                <Input
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="123 Main Street"
                  required
                  data-testid="input-address"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">City</label>
                  <Input
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    data-testid="input-city"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">State</label>
                  <Input
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    data-testid="input-state"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">ZIP Code</label>
                  <Input
                    value={formData.zipCode}
                    onChange={(e) => handleInputChange('zipCode', e.target.value)}
                    placeholder="30309"
                    data-testid="input-zip"
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="(404) 555-0123"
                  data-testid="input-phone"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Website</label>
                <Input
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://www.business.com"
                  data-testid="input-website"
                />
              </div>
            </div>

            {/* Opening Date and Business Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Business Settings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Opening Date</label>
                  <Input
                    type="date"
                    value={formData.openingDate}
                    onChange={(e) => handleInputChange('openingDate', e.target.value)}
                    data-testid="input-opening-date"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tier</label>
                  <Select value={formData.tier} onValueChange={(value) => handleInputChange('tier', value)}>
                    <SelectTrigger data-testid="select-tier">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Free (Tier 1)</SelectItem>
                      <SelectItem value="tier2">Enhanced - $9.99 (Tier 2)</SelectItem>
                      <SelectItem value="tier3">Featured - $29.99 (Tier 3)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Status</label>
                  <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="approved">Approved/Live</SelectItem>
                      <SelectItem value="featured">Featured</SelectItem>
                      <SelectItem value="coming_soon">Coming Soon</SelectItem>
                      <SelectItem value="recently_opened">Recently Opened</SelectItem>
                      <SelectItem value="pending">Pending Review</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Social Media Links</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Facebook</label>
                  <Input
                    value={formData.socialMedia.facebook}
                    onChange={(e) => handleSocialMediaChange('facebook', e.target.value)}
                    placeholder="https://facebook.com/business"
                    data-testid="input-facebook"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Instagram</label>
                  <Input
                    value={formData.socialMedia.instagram}
                    onChange={(e) => handleSocialMediaChange('instagram', e.target.value)}
                    placeholder="https://instagram.com/business"
                    data-testid="input-instagram"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Twitter</label>
                  <Input
                    value={formData.socialMedia.twitter}
                    onChange={(e) => handleSocialMediaChange('twitter', e.target.value)}
                    placeholder="https://twitter.com/business"
                    data-testid="input-twitter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">LinkedIn</label>
                  <Input
                    value={formData.socialMedia.linkedin}
                    onChange={(e) => handleSocialMediaChange('linkedin', e.target.value)}
                    placeholder="https://linkedin.com/company/business"
                    data-testid="input-linkedin"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-6 border-t">
              <div className="text-sm text-gray-600">
                * Required fields
              </div>
              <Button 
                type="submit" 
                disabled={createBusinessMutation.isPending}
                className="bg-teal-600 hover:bg-teal-700"
                data-testid="button-create-business"
              >
                {createBusinessMutation.isPending ? (
                  <>Creating...</>
                ) : (
                  <>
                    <Building2 className="w-4 h-4 mr-2" />
                    Create Business
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}