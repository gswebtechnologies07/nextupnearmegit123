import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertMonthlyDigestSchema } from "@shared/schema";
import { z } from "zod";
import { Mail, MapPin, User, Bell } from "lucide-react";
import CaptchaField from "@/components/ui/captcha-field";

const formSchema = insertMonthlyDigestSchema.extend({
  interests: z.array(z.string()).optional(),
  captchaVerified: z.boolean().refine(val => val === true, {
    message: "Please complete the security check"
  })
});

type FormData = z.infer<typeof formSchema>;

interface NewsletterSignupModalProps {
  children: React.ReactNode;
  defaultCity?: string;
}

const BUSINESS_CATEGORIES = [
  "Food & Drink",
  "Retail & Shopping", 
  "Services",
  "Fitness & Wellness",
  "Entertainment",
  "Health & Beauty",
  "Professional Services",
  "Home & Garden",
  "Technology",
  "Education",
  "Arts & Culture",
  "Other"
];

export default function NewsletterSignupModal({ children, defaultCity = "" }: NewsletterSignupModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch popular cities for dropdown
  const { data: popularCities = [] } = useQuery<Array<{value: string, label: string}>>({
    queryKey: ['/api/popular-cities'],
    staleTime: 300000, // 5 minutes
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      city: defaultCity,
      interests: [],
      isActive: true,
      captchaVerified: false
    }
  });

  const subscribeMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { captchaVerified: _, interests, ...subscriptionData } = data;
      // Convert interests array to comma-separated string if needed
      const finalData = interests && interests.length > 0 
        ? { ...subscriptionData, preferences: interests.join(', ') }
        : subscriptionData;
      return apiRequest('POST', '/api/monthly-digest', finalData);
    },
    onSuccess: () => {
      toast({
        title: "Successfully Subscribed!",
        description: "You'll receive monthly updates about new businesses in your city.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/monthly-digest'] });
      form.reset();
      setCaptchaVerified(false);
      setIsOpen(false);
    },
    onError: (error) => {
      let errorMessage = error.message || "There was an error subscribing to the newsletter. Please try again.";
      
      // Make 409 error more user-friendly
      if (error.message && error.message.includes("409:")) {
        errorMessage = "Good news! You're already subscribed to our monthly newsletter for this city. Check your email for the latest updates.";
      }
      
      toast({
        title: error.message && error.message.includes("409:") ? "Already Subscribed" : "Subscription Failed",
        description: errorMessage,
        variant: error.message && error.message.includes("409:") ? "default" : "destructive",
      });
    }
  });

  const onSubmit = (data: FormData) => {
    if (!captchaVerified) {
      toast({
        title: "Security Check Required",
        description: "Please complete the security check to continue.",
        variant: "destructive",
      });
      return;
    }
    subscribeMutation.mutate(data);
  };

  const handleInterestToggle = (category: string, currentInterests: string[] = []) => {
    const updatedInterests = currentInterests.includes(category)
      ? currentInterests.filter((interest: string) => interest !== category)
      : [...currentInterests, category];
    return updatedInterests;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Bell className="w-5 h-5 text-teal-600" />
            Monthly Business Digest
          </DialogTitle>
          <DialogDescription className="text-base">
            Stay ahead of the curve! Get monthly updates about new businesses, restaurants, and events opening in your city.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <User className="w-4 h-4" />
                Your Information
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="John Doe" 
                          {...field} 
                          data-testid="input-newsletter-name"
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
                      <FormLabel>Email Address *</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="john@example.com" 
                          {...field}
                          data-testid="input-newsletter-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Location Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <MapPin className="w-4 h-4" />
                Location Preferences
              </div>
              
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-newsletter-city">
                          <SelectValue placeholder="Select your city" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {popularCities.map((city) => (
                          <SelectItem key={city.value} value={city.label}>
                            {city.label}
                          </SelectItem>
                        ))}
                        <SelectItem value="Other">Other (Not Listed)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Business Categories Interest */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <Mail className="w-4 h-4" />
                Business Categories of Interest (Optional)
              </div>
              <div className="text-sm text-gray-600">
                Select the types of businesses you're most interested in hearing about:
              </div>
              
              <FormField
                control={form.control}
                name="interests"
                render={({ field }) => (
                  <FormItem>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {BUSINESS_CATEGORIES.map((category) => (
                        <div key={category} className="flex items-center space-x-2">
                          <Checkbox
                            id={category}
                            checked={field.value?.includes(category) || false}
                            onCheckedChange={(checked) => {
                              const currentInterests = field.value || [];
                              const updatedInterests = checked
                                ? [...currentInterests, category]
                                : currentInterests.filter((interest) => interest !== category);
                              field.onChange(updatedInterests);
                            }}
                            data-testid={`checkbox-interest-${category.toLowerCase().replace(/\s+/g, '-')}`}
                          />
                          <label
                            htmlFor={category}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {category}
                          </label>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Security Check */}
            <FormField
              control={form.control}
              name="captchaVerified"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <CaptchaField
                      onVerify={(verified) => {
                        setCaptchaVerified(verified);
                        field.onChange(verified);
                      }}
                      data-testid="captcha-newsletter"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Newsletter Frequency Info */}
            <div className="bg-teal-50 p-4 rounded-lg border border-teal-200">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-teal-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-teal-800 mb-1">Monthly Digest</h4>
                  <p className="text-sm text-teal-700">
                    You'll receive one email per month featuring the newest businesses and events in your city. 
                    No spam, easy unsubscribe, and your email is never shared.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                className="flex-1"
                data-testid="button-newsletter-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={subscribeMutation.isPending || !captchaVerified}
                className="flex-1 bg-teal-600 hover:bg-teal-700"
                data-testid="button-newsletter-submit"
              >
                {subscribeMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Subscribing...
                  </div>
                ) : (
                  "Subscribe to Monthly Digest"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}