import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const businessFormSchema = z.object({
  name: z.string().min(1, "Business name is required"),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().optional(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().min(1, "ZIP code is required"),
  phone: z.string().optional(),
  email: z.string().email("Valid email is required"),
  ownerEmail: z.string().email("Owner email is required"),
  ownerName: z.string().min(1, "Owner name is required"),
  website: z.string().url("Valid website URL is required").optional().or(z.literal("")),
  openingDate: z.string().min(1, "Opening date is required"),
  tier: z.enum(["free", "tier2", "tier3"]),
  status: z.enum(["pending", "approved", "featured"]),
  specialOffers: z.string().optional()
});

type BusinessFormData = z.infer<typeof businessFormSchema>;

const categories = [
  "Food & Drink",
  "Shopping", 
  "Health & Wellness",
  "Professional Services",
  "Entertainment",
  "Automotive",
  "Home & Garden",
  "Beauty & Spas",
  "Education",
  "Real Estate",
  "Financial Services",
  "Arts & Culture"
];

const subcategories: Record<string, string[]> = {
  "Food & Drink": ["Restaurant", "Coffee Shop", "Bar", "Bakery", "Food Truck", "Catering", "Brewery", "Fast Food"],
  "Shopping": ["Clothing Store", "Electronics", "Bookstore", "Grocery Store", "Gift Shop", "Jewelry", "Sporting Goods", "Outdoor Equipment"],
  "Health & Wellness": ["Gym", "Yoga Studio", "Medical Clinic", "Dental Office", "Pharmacy", "Spa", "Physical Therapy", "Mental Health"],
  "Professional Services": ["Law Firm", "Accounting", "Marketing Agency", "Consulting", "Real Estate Agent", "Insurance", "Co-working Space", "Financial Advisor"],
  "Entertainment": ["Movie Theater", "Live Music Venue", "Gaming", "Recreation Center", "Night Club", "Event Space", "Comedy Club", "Bowling Alley"],
  "Automotive": ["Auto Repair", "Car Dealership", "Car Wash", "Tire Service", "Oil Change", "Auto Parts", "Body Shop", "Gas Station"],
  "Home & Garden": ["Hardware Store", "Garden Center", "Home Improvement", "Furniture Store", "Interior Design", "Landscaping", "Home Cleaning", "Pest Control"],
  "Beauty & Spas": ["Hair Salon", "Nail Salon", "Spa", "Barber Shop", "Skincare", "Makeup", "Massage", "Eyebrow Threading"],
  "Education": ["Tutoring", "Language School", "Driving School", "Music Lessons", "Art Classes", "Coding Bootcamp", "Trade School", "Day Care"],
  "Real Estate": ["Real Estate Agency", "Property Management", "Home Inspection", "Mortgage Broker", "Title Company", "Real Estate Investment", "Commercial Real Estate", "Vacation Rentals"],
  "Financial Services": ["Bank", "Credit Union", "Investment Firm", "Tax Preparation", "Financial Planning", "Insurance Agency", "Loan Services", "Accounting"],
  "Arts & Culture": ["Art Gallery", "Museum", "Theater", "Dance Studio", "Music Studio", "Photography", "Craft Store", "Cultural Center"]
};

export default function AdminAddBusiness() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const form = useForm<BusinessFormData>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: {
      tier: "free",
      status: "approved",
      city: "Atlanta",
      state: "GA"
    }
  });

  const addBusinessMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      const formattedData = {
        ...data,
        openingDate: new Date(data.openingDate).toISOString(),
        website: data.website || undefined
      };
      return apiRequest("POST", "/api/admin/add-business", formattedData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Business added successfully!"
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add business",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: BusinessFormData) => {
    addBusinessMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Add New Business</CardTitle>
            <CardDescription>
              Manually add a business to the platform. Perfect for seeding your Atlanta launch with real businesses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., The Flying Biscuit Cafe"
                            data-testid="input-business-name"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            setSelectedCategory(value);
                            form.setValue("subcategory", "");
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((category) => (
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

                  {selectedCategory && (
                    <FormField
                      control={form.control}
                      name="subcategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subcategory</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-subcategory">
                                <SelectValue placeholder="Select subcategory" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {subcategories[selectedCategory]?.map((sub) => (
                                <SelectItem key={sub} value={sub}>
                                  {sub}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe what makes this business special..."
                              className="min-h-[100px]"
                              data-testid="textarea-description"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., 1655 McLendon Ave NE"
                            data-testid="input-address"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Atlanta"
                            data-testid="input-city"
                            {...field} 
                          />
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
                          <Input 
                            placeholder="GA"
                            data-testid="input-state"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP Code</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="30307"
                            data-testid="input-zip"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="(404) 555-0123"
                            data-testid="input-phone"
                            {...field} 
                          />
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
                          <Input 
                            type="email"
                            placeholder="info@business.com"
                            data-testid="input-email"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ownerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Owner Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="owner@business.com"
                            data-testid="input-owner-email"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ownerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Owner Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="John Smith"
                            data-testid="input-owner-name"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            type="url"
                            placeholder="https://business.com"
                            data-testid="input-website"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="openingDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Opening Date</FormLabel>
                        <FormControl>
                          <Input 
                            type="date"
                            data-testid="input-opening-date"
                            {...field} 
                          />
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
                        <FormLabel>Tier</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-tier">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="free">Free</SelectItem>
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
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-status">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="approved">Approved</SelectItem>
                            <SelectItem value="featured">Featured</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="specialOffers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Special Offers (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Grand opening specials, discounts, etc..."
                              data-testid="textarea-special-offers"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={addBusinessMutation.isPending}
                  data-testid="button-add-business"
                >
                  {addBusinessMutation.isPending ? "Adding Business..." : "Add Business"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}