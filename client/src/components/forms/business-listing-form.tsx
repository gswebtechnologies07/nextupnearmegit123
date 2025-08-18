import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar, MapPin, Phone, Mail, Globe, Clock, Star, Check } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = [
  "Restaurant", "Coffee Shop", "Retail Store", "Fitness Studio", "Salon/Spa", 
  "Professional Services", "Healthcare", "Entertainment", "Automotive", "Real Estate",
  "Technology", "Education", "Home Services", "Other"
];

const LISTING_TYPES = [
  { value: 'new-business', label: 'New Business Opening' },
  { value: 'relocation', label: 'Business Relocation' },
  { value: 'expansion', label: 'Business Expansion' },
  { value: 'event', label: 'Event or Promotion' }
];

const LISTING_TIERS = [
  {
    id: 'basic',
    name: 'Basic Listing',
    price: 0,
    description: 'Get started with a free basic listing',
    features: [
      'Business name and description',
      'Opening date and location', 
      'Contact information',
      'Basic category listing'
    ]
  },
  {
    id: 'enhanced',
    name: 'Enhanced Listing',
    price: 9.99,
    description: 'Stand out with enhanced features',
    features: [
      'Everything in Basic',
      'Upload up to 5 photos',
      'Detailed business description',
      'Social media links',
      'Opening specials/promotions'
    ]
  },
  {
    id: 'featured',
    name: 'Featured Listing',
    price: 29.99,
    description: 'Maximum visibility for your business',
    features: [
      'Everything in Enhanced',
      'Homepage featured placement',
      'Newsletter inclusion',
      'Social media promotion',
      'Priority customer support'
    ]
  }
];

const BusinessListingSchema = z.object({
  listingType: z.string().min(1, "Please select a listing type"),
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  category: z.string().min(1, "Please select a category"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  address: z.string().min(5, "Please provide a complete address"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  zipCode: z.string().min(5, "Valid ZIP code is required"),
  phone: z.string().optional(),
  email: z.string().email("Valid email is required"),
  website: z.string().url("Valid website URL is required").optional().or(z.literal("")),
  openingDate: z.string().min(1, "Opening date is required"),
  tier: z.string().min(1, "Please select a listing tier"),
  ownerName: z.string().min(2, "Owner name is required"),
  ownerTitle: z.string().optional(),
  specialOffers: z.string().optional(),
  socialLinks: z.object({
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    twitter: z.string().optional()
  }).optional()
});

type BusinessListingForm = z.infer<typeof BusinessListingSchema>;

export default function BusinessListingForm() {
  const [selectedTier, setSelectedTier] = useState('basic');
  const { toast } = useToast();
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<BusinessListingForm>({
    resolver: zodResolver(BusinessListingSchema),
    defaultValues: {
      tier: 'basic',
      socialLinks: {}
    }
  });

  const submitListing = useMutation({
    mutationFn: async (data: BusinessListingForm) => {
      const response = await apiRequest("POST", "/api/businesses", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Listing submitted successfully!",
        description: "Your business listing has been submitted for review. We'll contact you within 24 hours.",
      });
    },
    onError: () => {
      toast({
        title: "Submission failed",
        description: "Please try again or contact support if the problem persists.",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: BusinessListingForm) => {
    submitListing.mutate(data);
  };

  const watchedTier = watch('tier');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Listing Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2" />
            What type of listing is this?
          </CardTitle>
          <CardDescription>
            Help us understand what you're announcing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={watch('listingType')}
            onValueChange={(value) => setValue('listingType', value)}
            className="grid md:grid-cols-2 gap-4"
          >
            {LISTING_TYPES.map((type) => (
              <div key={type.value} className="flex items-center space-x-2 border rounded-lg p-4 hover:bg-gray-50">
                <RadioGroupItem value={type.value} id={type.value} />
                <Label htmlFor={type.value} className="flex-1 cursor-pointer">
                  <div className="font-semibold">{type.label}</div>
                </Label>
              </div>
            ))}
          </RadioGroup>
          {errors.listingType && (
            <p className="text-red-500 text-sm mt-2">{errors.listingType.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Business Information</CardTitle>
          <CardDescription>
            Tell us about your business
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="businessName">Business Name *</Label>
              <Input
                id="businessName"
                {...register("businessName")}
                placeholder="e.g., Joe's Coffee Shop"
                data-testid="input-business-name"
              />
              {errors.businessName && (
                <p className="text-red-500 text-sm mt-1">{errors.businessName.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={watch('category')} onValueChange={(value) => setValue('category', value)}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="description">Business Description *</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Describe your business, what makes it unique, and what customers can expect..."
              rows={4}
              data-testid="textarea-description"
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="openingDate">Expected Opening Date *</Label>
            <Input
              id="openingDate"
              {...register("openingDate")}
              type="date"
              data-testid="input-opening-date"
            />
            {errors.openingDate && (
              <p className="text-red-500 text-sm mt-1">{errors.openingDate.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Location Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="mr-2" />
            Location Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="address">Street Address *</Label>
            <Input
              id="address"
              {...register("address")}
              placeholder="e.g., 123 Main Street"
              data-testid="input-address"
            />
            {errors.address && (
              <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                {...register("city")}
                placeholder="e.g., Austin"
                data-testid="input-city"
              />
              {errors.city && (
                <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="state">State *</Label>
              <Input
                id="state"
                {...register("state")}
                placeholder="e.g., TX"
                data-testid="input-state"
              />
              {errors.state && (
                <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="zipCode">ZIP Code *</Label>
              <Input
                id="zipCode"
                {...register("zipCode")}
                placeholder="e.g., 78701"
                data-testid="input-zip-code"
              />
              {errors.zipCode && (
                <p className="text-red-500 text-sm mt-1">{errors.zipCode.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ownerName">Owner/Manager Name *</Label>
              <Input
                id="ownerName"
                {...register("ownerName")}
                placeholder="e.g., John Smith"
                data-testid="input-owner-name"
              />
              {errors.ownerName && (
                <p className="text-red-500 text-sm mt-1">{errors.ownerName.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="ownerTitle">Title (Optional)</Label>
              <Input
                id="ownerTitle"
                {...register("ownerTitle")}
                placeholder="e.g., Owner, Manager"
                data-testid="input-owner-title"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                {...register("email")}
                type="email"
                placeholder="your@email.com"
                data-testid="input-email"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="phone">Phone Number (Optional)</Label>
              <Input
                id="phone"
                {...register("phone")}
                type="tel"
                placeholder="(555) 123-4567"
                data-testid="input-phone"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="website">Website URL (Optional)</Label>
            <Input
              id="website"
              {...register("website")}
              type="url"
              placeholder="https://yourbusiness.com"
              data-testid="input-website"
            />
            {errors.website && (
              <p className="text-red-500 text-sm mt-1">{errors.website.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Listing Tier Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Choose Your Listing Tier</CardTitle>
          <CardDescription>
            Select the level of visibility and features you want for your business
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={watchedTier}
            onValueChange={(value) => {
              setValue('tier', value);
              setSelectedTier(value);
            }}
            className="space-y-4"
          >
            {LISTING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`border rounded-xl p-6 ${
                  watchedTier === tier.id ? 'border-primary bg-primary/5' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value={tier.id} id={tier.id} />
                    <div>
                      <Label htmlFor={tier.id} className="text-lg font-bold cursor-pointer">
                        {tier.name}
                      </Label>
                      {tier.id === 'featured' && (
                        <Badge className="ml-2 bg-accent text-dark-navy">
                          <Star size={12} className="mr-1" />
                          Most Popular
                        </Badge>
                      )}
                      <p className="text-slate-custom text-sm mt-1">{tier.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      {tier.price === 0 ? 'Free' : `$${tier.price}`}
                    </div>
                    {tier.price > 0 && (
                      <div className="text-slate-custom text-sm">one-time</div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  {tier.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2 text-sm">
                      <Check size={16} className="text-primary" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </RadioGroup>
          {errors.tier && (
            <p className="text-red-500 text-sm mt-2">{errors.tier.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Enhanced/Featured Features */}
      {(watchedTier === 'enhanced' || watchedTier === 'featured') && (
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
            <CardDescription>
              Take advantage of your enhanced listing features
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="specialOffers">Opening Specials or Promotions (Optional)</Label>
              <Textarea
                id="specialOffers"
                {...register("specialOffers")}
                placeholder="Describe any grand opening specials, discounts, or promotions you'll be offering..."
                rows={3}
                data-testid="textarea-special-offers"
              />
            </div>

            <div>
              <Label>Social Media Links (Optional)</Label>
              <div className="space-y-3 mt-2">
                <Input
                  {...register("socialLinks.facebook")}
                  placeholder="Facebook page URL"
                  data-testid="input-facebook"
                />
                <Input
                  {...register("socialLinks.instagram")}
                  placeholder="Instagram profile URL"
                  data-testid="input-instagram"
                />
                <Input
                  {...register("socialLinks.twitter")}
                  placeholder="Twitter/X profile URL"
                  data-testid="input-twitter"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Button */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-2">What happens next?</h3>
              <div className="text-sm text-slate-custom space-y-1">
                <p>• We'll review your submission within 24 hours</p>
                <p>• You'll receive a confirmation email with next steps</p>
                <p>• Your listing will go live once approved</p>
                {watchedTier !== 'basic' && (
                  <p>• Payment will be processed after approval</p>
                )}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting || submitListing.isPending}
              className="bg-primary hover:bg-primary/90 text-white px-12 py-4 text-lg font-semibold"
              data-testid="button-submit-listing"
            >
              {(isSubmitting || submitListing.isPending) ? "Submitting..." : "Submit My Listing"}
            </Button>
            
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              By submitting this form, you agree to our{" "}
              <a href="/terms" className="text-primary hover:underline">Terms of Service</a>
              {" "}and{" "}
              <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>
            </p>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}