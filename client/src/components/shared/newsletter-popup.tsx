import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertMonthlyDigestSchema } from "@shared/schema";
import { z } from "zod";
import { Mail, MapPin, User, Bell } from "lucide-react";
import CaptchaField from "@/components/ui/captcha-field";

const formSchema = insertMonthlyDigestSchema.extend({
  captchaVerified: z.boolean().refine(val => val === true, {
    message: "Please complete the security check"
  })
});

type FormData = z.infer<typeof formSchema>;

interface NewsletterPopupProps {
  children: React.ReactNode;
  defaultCity?: string;
  variant?: "default" | "homepage" | "footer" | "inline";
}



export default function NewsletterPopup({ children, defaultCity = "", variant = "default" }: NewsletterPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();



  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      city: defaultCity,
      isActive: true,
      captchaVerified: false
    }
  });

  const subscribeMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { captchaVerified: _, ...subscriptionData } = data;
      return apiRequest('POST', '/api/monthly-digest', subscriptionData);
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[420px] max-w-[92vw] max-h-[75vh] overflow-y-auto p-2 sm:p-4 m-1 sm:m-4">
        <DialogHeader className="pb-2 sm:pb-4">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600" />
            Monthly Business Digest
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Stay ahead of the curve! Get monthly updates about new businesses, restaurants, and events opening in your city.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
            {/* Personal Information */}
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <User className="w-4 h-4" />
                Your Information
              </div>
              
              <div className="space-y-2 sm:space-y-3">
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
            <div className="space-y-2 sm:space-y-3">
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
                    <FormControl>
                      <div className="relative">
                        <Input 
                          placeholder="Enter your city (e.g., Atlanta, GA)" 
                          {...field}
                          data-testid="input-newsletter-city"
                          autoComplete="address-level2"
                          list="city-suggestions"
                        />
                        <datalist id="city-suggestions">
                          <option value="New York, NY" />
                          <option value="Los Angeles, CA" />
                          <option value="Chicago, IL" />
                          <option value="Houston, TX" />
                          <option value="Phoenix, AZ" />
                          <option value="Philadelphia, PA" />
                          <option value="San Antonio, TX" />
                          <option value="San Diego, CA" />
                          <option value="Dallas, TX" />
                          <option value="San Jose, CA" />
                          <option value="Austin, TX" />
                          <option value="Jacksonville, FL" />
                          <option value="Fort Worth, TX" />
                          <option value="Columbus, OH" />
                          <option value="Charlotte, NC" />
                          <option value="San Francisco, CA" />
                          <option value="Indianapolis, IN" />
                          <option value="Seattle, WA" />
                          <option value="Denver, CO" />
                          <option value="Washington, DC" />
                          <option value="Boston, MA" />
                          <option value="El Paso, TX" />
                          <option value="Nashville, TN" />
                          <option value="Detroit, MI" />
                          <option value="Oklahoma City, OK" />
                          <option value="Portland, OR" />
                          <option value="Las Vegas, NV" />
                          <option value="Memphis, TN" />
                          <option value="Louisville, KY" />
                          <option value="Baltimore, MD" />
                          <option value="Milwaukee, WI" />
                          <option value="Albuquerque, NM" />
                          <option value="Tucson, AZ" />
                          <option value="Fresno, CA" />
                          <option value="Sacramento, CA" />
                          <option value="Mesa, AZ" />
                          <option value="Kansas City, MO" />
                          <option value="Atlanta, GA" />
                          <option value="Long Beach, CA" />
                          <option value="Colorado Springs, CO" />
                          <option value="Raleigh, NC" />
                          <option value="Miami, FL" />
                          <option value="Virginia Beach, VA" />
                          <option value="Omaha, NE" />
                          <option value="Oakland, CA" />
                        </datalist>
                      </div>
                    </FormControl>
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
            <div className="bg-teal-50 p-2 sm:p-3 rounded-lg border border-teal-200">
              <div className="flex items-start gap-2 sm:gap-3">
                <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-teal-800 mb-1 text-sm sm:text-base">Monthly Digest</h4>
                  <p className="text-xs sm:text-sm text-teal-700">
                    You'll receive one email per month featuring the newest businesses and events in your city. 
                    No spam, easy unsubscribe, and your email is never shared.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1 sm:pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                className="flex-1 order-2 sm:order-1"
                data-testid="button-newsletter-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={subscribeMutation.isPending || !captchaVerified}
                className="flex-1 bg-teal-600 hover:bg-teal-700 order-1 sm:order-2"
                data-testid="button-newsletter-submit"
              >
                {subscribeMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span className="hidden sm:inline">Subscribing...</span>
                    <span className="sm:hidden">...</span>
                  </div>
                ) : (
                  <>
                    <span className="hidden sm:inline">Subscribe to Monthly Digest</span>
                    <span className="sm:hidden">Subscribe</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}