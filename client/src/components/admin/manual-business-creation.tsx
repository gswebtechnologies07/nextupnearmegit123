import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Calendar, DollarSign, User } from 'lucide-react';

// Business categories matching the project structure
const BUSINESS_CATEGORIES = [
  // Food & Drink
  'Restaurants',
  'Cafés & Coffee Shops',
  'Juice Bars & Smoothies',
  'Bakeries & Dessert Shops',
  'Fast Food & Takeout',
  'Fine Dining',
  'Bars & Pubs',
  'Breweries',
  'Wineries',
  'Food Trucks',
  'Supermarkets & Specialty Grocers',
  
  // Health & Wellness
  'Gyms & Fitness Centers',
  'Yoga & Pilates Studios',
  'Martial Arts & Boxing Gyms',
  'Physical Therapy Clinics',
  'Chiropractors',
  'Nutritionists & Diet Centers',
  'Spas & Wellness Centers',
  'Meditation Centers',
  'Holistic Health Clinics',
  
  // Beauty & Grooming
  'Hair Salons',
  'Barber Shops',
  'Nail Salons',
  'Day Spas',
  'Massage Therapy',
  'Skin Care Clinics',
  'Cosmetic Clinics',
  'Makeup Studios',
  'Tanning Salons',
  
  // Retail & Shopping
  'Clothing Boutiques',
  'Shoe Stores',
  'Jewelry Stores',
  'Bookstores',
  'Electronics Stores',
  'Furniture Stores',
  'Home Goods & Decor',
  'Toy Stores',
  'Sporting Goods Stores',
  'Thrift & Vintage Shops',
  'Shopping Malls',
  'Pet Supply Stores',
  'Gas Stations',
  
  // Events & Experiences
  'Concerts & Live Music',
  'Festivals & Fairs',
  'Farmers Markets',
  'Art Galleries & Exhibitions',
  'Theater & Performing Arts',
  'Sports Games & Tournaments',
  'Pop-Up Shops',
  'Conferences & Conventions',
  'Networking Events',
  'Comedy Shows',
  'Nightclubs & Dance Venues',
  
  // Home & Local Services
  'Cleaning Companies',
  'Plumbers',
  'Electricians',
  'General Contractors',
  'Moving Companies',
  'Real Estate Offices',
  'Storage Facilities',
  'Landscaping & Lawn Care',
  'Pest Control',
  'Car Washes & Auto Detailers',
  'Auto Repair Shops',
  'Handyman Services',
  
  // Professional Services
  'Law Firms',
  'Accounting & Tax Services',
  'Financial Advisors',
  'Marketing Agencies',
  'Business Consultants',
  'IT & Tech Services',
  'Printing & Copy Shops',
  'Coworking Spaces',
  'Staffing Agencies',
  
  // Kids & Education
  'Preschools & Daycares',
  'Tutoring Centers',
  'Music Schools',
  'Art Schools',
  'Dance Schools',
  'Martial Arts for Kids',
  'Toy & Hobby Shops',
  'After-School Programs',
  'Summer Camps',
  
  // Pets
  'Veterinary Clinics',
  'Pet Groomers',
  'Dog Daycare & Boarding',
  'Pet Training Centers',
  'Pet Stores & Boutiques',
  'Animal Shelters & Adoption Centers',
  
  // Entertainment & Leisure
  'Movie Theaters',
  'Bowling Alleys',
  'Escape Rooms',
  'Arcades',
  'Golf Courses & Mini Golf',
  'Amusement Parks',
  'Water Parks',
  'Museums',
  'Zoos & Aquariums',
  'Clubs (Social or Private)',
];

// Business creation form schema
const businessFormSchema = z.object({
  name: z.string().min(2, 'Business name must be at least 2 characters'),
  businessType: z.string().min(2, 'Business type is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zip: z.string().min(5, 'ZIP code is required'),
  phone: z.string().optional(),
  email: z.string().email('Valid email is required'),
  website: z.string().url('Valid website URL required').optional().or(z.literal('')),
  openingDate: z.string().min(1, 'Opening date is required'),
  tier: z.enum(['tier1', 'tier2', 'tier3']),
  status: z.enum(['draft', 'approved', 'featured']),
  ownerFirstName: z.string().min(2, 'Owner first name is required'),
  ownerLastName: z.string().min(2, 'Owner last name is required'),
  ownerEmail: z.string().email('Valid owner email is required'),
  socialMedia: z.object({
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    twitter: z.string().optional(),
    linkedin: z.string().optional(),
  }).optional(),
});

type BusinessFormData = z.infer<typeof businessFormSchema>;

export default function ManualBusinessCreation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<BusinessFormData>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: {
      name: '',
      businessType: '',
      description: '',
      address: '',
      city: 'Atlanta',
      state: 'GA',
      zip: '',
      phone: '',
      email: '',
      website: '',
      openingDate: '',
      tier: 'tier1',
      status: 'approved',
      ownerFirstName: '',
      ownerLastName: '',
      ownerEmail: '',
      socialMedia: {
        facebook: '',
        instagram: '',
        twitter: '',
        linkedin: '',
      },
    },
  });

  // Create business mutation
  const createBusinessMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      return apiRequest('POST', '/api/admin/businesses/create-manual', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      form.reset();
      toast({
        title: "Business Created",
        description: "Business listing has been created successfully.",
      });
      setIsSubmitting(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create business listing",
        variant: "destructive",
      });
      setIsSubmitting(false);
    },
  });

  const onSubmit = (data: BusinessFormData) => {
    setIsSubmitting(true);
    createBusinessMutation.mutate(data);
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'tier1':
        return <Badge variant="outline">Free Tier</Badge>;
      case 'tier2':
        return <Badge className="bg-blue-100 text-blue-800">Enhanced ($9.99)</Badge>;
      case 'tier3':
        return <Badge className="bg-purple-100 text-purple-800">Featured ($29.99)</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6" data-testid="manual-business-creation">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Create Business Listing
          </CardTitle>
          <CardDescription>
            Add businesses directly to your Atlanta launch. These will appear as live listings immediately.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Business Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b">
                  <Building2 className="w-4 h-4 text-gray-500" />
                  <h3 className="font-medium">Business Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Atlanta Bistro" {...field} data-testid="input-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-business-type">
                              <SelectValue placeholder="Select business category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-h-[300px]">
                            {BUSINESS_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what makes this business unique..."
                          className="min-h-[80px]"
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Location Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <h3 className="font-medium">Location</h3>
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St" {...field} data-testid="input-address" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-city" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-state" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="zip"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP Code</FormLabel>
                        <FormControl>
                          <Input placeholder="30309" {...field} data-testid="input-zip" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b">
                  <User className="w-4 h-4 text-gray-500" />
                  <h3 className="font-medium">Contact Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="(404) 555-0123" {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Email</FormLabel>
                        <FormControl>
                          <Input placeholder="info@atlantabistro.com" {...field} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://atlantabistro.com" {...field} data-testid="input-website" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Owner Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b">
                  <User className="w-4 h-4 text-gray-500" />
                  <h3 className="font-medium">Owner Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="ownerFirstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Owner First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John" {...field} data-testid="input-owner-first-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ownerLastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Owner Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Smith" {...field} data-testid="input-owner-last-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="ownerEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Owner Email</FormLabel>
                      <FormControl>
                        <Input placeholder="john@atlantabistro.com" {...field} data-testid="input-owner-email" />
                      </FormControl>
                      <FormDescription>
                        This will be used to create their business dashboard account
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Listing Configuration */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b">
                  <DollarSign className="w-4 h-4 text-gray-500" />
                  <h3 className="font-medium">Listing Configuration</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="openingDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Opening Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-opening-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Listing Tier</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-tier">
                              <SelectValue placeholder="Select tier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="tier1">Free Tier</SelectItem>
                            <SelectItem value="tier2">Enhanced ($9.99)</SelectItem>
                            <SelectItem value="tier3">Featured ($29.99)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Initial Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-status">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="approved">Live/Approved</SelectItem>
                            <SelectItem value="featured">Featured</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Selected Tier:</span>
                  {getTierBadge(form.watch('tier'))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-4 border-t">
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  data-testid="submit-business"
                >
                  {isSubmitting ? 'Creating...' : 'Create Business Listing'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Atlanta Launch Tip */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="text-green-800">🚀 Atlanta Launch Tip</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-green-700">
            <p><strong>Free Tier Strategy:</strong> Create 15-20 Free Tier businesses to build initial content</p>
            <p><strong>Featured Mix:</strong> Add 3-5 Featured businesses for premium showcase</p>
            <p><strong>Diverse Categories:</strong> Spread across restaurants, services, retail, and entertainment</p>
            <p><strong>Realistic Dates:</strong> Mix of recently opened, opening soon, and coming this month</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}