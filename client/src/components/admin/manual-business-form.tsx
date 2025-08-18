import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Building, Plus, MapPin, Mail, Phone, Globe, Calendar, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertBusinessSchema } from "@shared/schema";
import { z } from "zod";

const categories = [
  "Restaurant", "Retail", "Fitness", "Beauty & Wellness", "Entertainment", 
  "Services", "Healthcare", "Education", "Automotive", "Real Estate", "Other"
];

const states = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", 
  "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", 
  "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", 
  "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", 
  "WI", "WY"
];

const tiers = [
  { value: "free", label: "Free Listing", description: "Basic listing only" },
  { value: "tier2", label: "Enhanced ($9.99)", description: "Contact info, images, map" },
  { value: "tier3", label: "Featured ($29.99)", description: "Top placement, analytics, dashboard" }
];

const statuses = [
  { value: "draft", label: "Draft", description: "Not yet submitted" },
  { value: "pending", label: "Pending", description: "Awaiting approval" },
  { value: "approved", label: "Approved", description: "Live and visible" },
  { value: "upcoming", label: "Upcoming", description: "Approved, waiting for opening" },
  { value: "recently_opened", label: "Recently Opened", description: "Opened within 30 days" },
  { value: "flagged", label: "Flagged", description: "Under review" },
  { value: "rejected", label: "Rejected", description: "Not approved" }
];

export default function ManualBusinessForm() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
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
    listingType: "business" as "business" | "event",
    tier: "free" as "free" | "tier2" | "tier3",
    status: "pending",
    isFeatured: false,
    specialOffers: ""
  });

  // Create business mutation
  const createBusinessMutation = useMutation({
    mutationFn: async (businessData: any) => {
      // Prepare data for submission
      const submissionData = {
        ...businessData,
        openingDate: businessData.openingDate ? new Date(businessData.openingDate) : undefined,
        isFeatured: businessData.tier === "tier3" ? businessData.isFeatured : false
      };

      return await apiRequest('/api/businesses', {
        method: 'POST',
        body: submissionData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/businesses'] });
      toast({
        title: "Business Added",
        description: "Business has been successfully added to the platform.",
      });
      // Reset form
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
        status: "pending",
        isFeatured: false,
        specialOffers: ""
      });
      setIsOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: "Failed to add business. Please check all required fields and try again.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Basic validation
    if (!formData.name || !formData.category || !formData.city || !formData.ownerEmail) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields (Name, Category, City, Owner Email).",
        variant: "destructive",
      });
      return;
    }

    createBusinessMutation.mutate(formData);
  };

  if (!isOpen) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building size={24} />
            Add Business Manually
          </CardTitle>
          <CardDescription>
            Quickly add businesses to your platform while building your initial listings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => setIsOpen(true)} data-testid="button-add-business">
            <Plus size={16} className="mr-2" />
            Add New Business
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building size={24} />
          Add New Business
        </CardTitle>
        <CardDescription>
          Fill in the business details below. All fields marked with * are required.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="business-name">Business Name *</Label>
            <Input
              id="business-name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter business name"
              data-testid="input-business-name"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Brief description of the business"
            rows={3}
            data-testid="textarea-description"
          />
        </div>

        <Separator />

        {/* Location Information */}
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <MapPin size={16} />
            Location Details
          </h3>
          
          <div className="space-y-2">
            <Label htmlFor="address">Street Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="123 Main Street"
              data-testid="input-address"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Atlanta"
                data-testid="input-city"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Select value={formData.state} onValueChange={(value) => handleInputChange('state', value)}>
                <SelectTrigger data-testid="select-state">
                  <SelectValue placeholder="State" />
                </SelectTrigger>
                <SelectContent>
                  {states.map(state => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="zip">ZIP Code</Label>
              <Input
                id="zip"
                value={formData.zipCode}
                onChange={(e) => handleInputChange('zipCode', e.target.value)}
                placeholder="30309"
                data-testid="input-zip"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Contact Information */}
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Mail size={16} />
            Contact Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="owner-name">Owner Name</Label>
              <Input
                id="owner-name"
                value={formData.ownerName}
                onChange={(e) => handleInputChange('ownerName', e.target.value)}
                placeholder="John Smith"
                data-testid="input-owner-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="owner-email">Owner Email *</Label>
              <Input
                id="owner-email"
                type="email"
                value={formData.ownerEmail}
                onChange={(e) => handleInputChange('ownerEmail', e.target.value)}
                placeholder="john@business.com"
                data-testid="input-owner-email"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="(555) 123-4567"
                data-testid="input-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="https://business.com"
                data-testid="input-website"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Business Settings */}
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <DollarSign size={16} />
            Listing Settings
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tier">Listing Tier</Label>
              <Select value={formData.tier} onValueChange={(value: any) => handleInputChange('tier', value)}>
                <SelectTrigger data-testid="select-tier">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tiers.map(tier => (
                    <SelectItem key={tier.value} value={tier.value}>
                      <div>
                        <div>{tier.label}</div>
                        <div className="text-xs text-gray-500">{tier.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      <div>
                        <div>{status.label}</div>
                        <div className="text-xs text-gray-500">{status.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="opening-date">Opening Date</Label>
              <Input
                id="opening-date"
                type="date"
                value={formData.openingDate}
                onChange={(e) => handleInputChange('openingDate', e.target.value)}
                data-testid="input-opening-date"
              />
            </div>

            {formData.tier === "tier3" && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="featured"
                    checked={formData.isFeatured}
                    onCheckedChange={(checked) => handleInputChange('isFeatured', checked)}
                    data-testid="switch-featured"
                  />
                  <Label htmlFor="featured">Featured Placement</Label>
                </div>
                <p className="text-xs text-gray-500">Only for Tier 3 businesses</p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="special-offers">Special Offers</Label>
            <Input
              id="special-offers"
              value={formData.specialOffers}
              onChange={(e) => handleInputChange('specialOffers', e.target.value)}
              placeholder="Grand opening special: 20% off"
              data-testid="input-special-offers"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)} data-testid="button-cancel">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={createBusinessMutation.isPending}
            data-testid="button-submit-business"
          >
            {createBusinessMutation.isPending ? 'Adding...' : 'Add Business'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}