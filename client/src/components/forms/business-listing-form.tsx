import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertBusinessSchema } from "@shared/schema";
import { z } from "zod";
import CaptchaField from "@/components/ui/captcha-field";

const formSchema = insertBusinessSchema.omit({ id: true }).extend({
  captchaVerified: z.boolean().refine(val => val === true, {
    message: "Please complete the security check"
  })
});

type FormData = z.infer<typeof formSchema>;

interface BusinessListingFormProps {
  onSuccess?: () => void;
  className?: string;
}

const BUSINESS_CATEGORIES = [
  "Restaurant",
  "Coffee Store", 
  "Retail",
  "Fitness",
  "Beauty & Wellness",
  "Entertainment",
  "Services",
  "Technology",
  "Healthcare",
  "Education",
  "Other"
];

const TIER_OPTIONS = [
  { value: "free", label: "Free Listing", price: "$0" },
  { value: "tier2", label: "Enhanced Listing", price: "$9.99" },
  { value: "tier3", label: "Featured Listing", price: "$29.99" }
];

export default function BusinessListingForm({ onSuccess, className = "" }: BusinessListingFormProps) {
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      category: "",
      description: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      ownerEmail: "",
      phone: "",
      website: "",
      socialMedia: {
        facebook: "",
        twitter: "",
        instagram: "",
        linkedin: ""
      },
      tier: "free",
      listingType: "business",
      captchaVerified: false
    }
  });

  const createBusinessMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { captchaVerified: _, ...businessData } = data;
      return apiRequest('/api/businesses', {
        method: 'POST',
        body: businessData
      });
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your business listing has been submitted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/businesses'] });
      form.reset();
      setCaptchaVerified(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: error.message || "There was an error submitting your listing. Please try again.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: FormData) => {
    if (!captchaVerified) {
      toast({
        title: "Security Check Required",
        description: "Please complete the security check before submitting.",
        variant: "destructive",
      });
      return;
    }
    createBusinessMutation.mutate(data);
  };

  const handleCaptchaVerify = (isValid: boolean) => {
    setCaptchaVerified(isValid);
    form.setValue('captchaVerified', isValid);
  };

  return (
    <div className={`max-w-2xl mx-auto ${className}`}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter business name" 
                      {...field} 
                      data-testid="input-business-name"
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
                  <FormLabel>Category *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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
                <FormLabel>Description *</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Describe your business, what makes it unique, and what customers can expect"
                    rows={4}
                    {...field} 
                    data-testid="textarea-description"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter business address" 
                    {...field} 
                    data-testid="input-address"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter city" 
                      {...field} 
                      data-testid="input-city"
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
                  <FormLabel>State *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter state" 
                      {...field} 
                      data-testid="input-state"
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
                  <FormLabel>ZIP Code *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter ZIP code" 
                      {...field} 
                      data-testid="input-zipcode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="ownerEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input 
                      type="email"
                      placeholder="Enter email address" 
                      {...field} 
                      data-testid="input-email"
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
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input 
                      type="tel"
                      placeholder="Enter phone number" 
                      {...field} 
                      data-testid="input-phone"
                    />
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
                <FormLabel>Website</FormLabel>
                <FormControl>
                  <Input 
                    type="url"
                    placeholder="https://www.example.com" 
                    {...field} 
                    data-testid="input-website"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Social Media Fields - Only for Tier 2+ */}
          {(form.watch("tier") === "tier2" || form.watch("tier") === "tier3") && (
            <div className="space-y-4 p-4 bg-blue-50 rounded-lg border">
              <h3 className="text-lg font-semibold text-gray-900">Social Media Links</h3>
              <p className="text-sm text-gray-600">Add your social media profiles to help customers connect with you (Available for Enhanced and Featured listings)</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="socialMedia.facebook"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Facebook</FormLabel>
                      <FormControl>
                        <Input 
                          type="url"
                          placeholder="https://facebook.com/yourpage" 
                          {...field} 
                          data-testid="input-facebook"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="socialMedia.instagram"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instagram</FormLabel>
                      <FormControl>
                        <Input 
                          type="url"
                          placeholder="https://instagram.com/yourhandle" 
                          {...field} 
                          data-testid="input-instagram"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="socialMedia.twitter"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Twitter/X</FormLabel>
                      <FormControl>
                        <Input 
                          type="url"
                          placeholder="https://twitter.com/yourhandle" 
                          {...field} 
                          data-testid="input-twitter"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="socialMedia.linkedin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>LinkedIn</FormLabel>
                      <FormControl>
                        <Input 
                          type="url"
                          placeholder="https://linkedin.com/company/yourcompany" 
                          {...field} 
                          data-testid="input-linkedin"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          <FormField
            control={form.control}
            name="tier"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Listing Tier *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-tier">
                      <SelectValue placeholder="Select listing tier" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {TIER_OPTIONS.map((tier) => (
                      <SelectItem key={tier.value} value={tier.value}>
                        {tier.label} - {tier.price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* CAPTCHA Field */}
          <CaptchaField
            onVerify={handleCaptchaVerify}
            className="border-t pt-6 mt-6"
          />

          <Button 
            type="submit" 
            className="w-full bg-num-teal hover:bg-num-teal/90 text-white"
            disabled={createBusinessMutation.isPending || !captchaVerified}
            data-testid="button-submit-listing"
          >
            {createBusinessMutation.isPending ? "Submitting..." : "Submit Business Listing"}
          </Button>
        </form>
      </Form>
    </div>
  );
}