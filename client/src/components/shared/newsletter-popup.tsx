import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CitySearch from "@/components/ui/city-search";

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

// City Search Wrapper Component for Form Integration
function CitySearchWrapper({ 
  value, 
  onChange, 
  placeholder, 
  'data-testid': testId 
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  'data-testid'?: string;
}) {
  return (
    <div className="city-search-wrapper">
      <CitySearch
        onCitySelect={(city) => {
          const cityString = `${city.name}, ${city.state}`;
          onChange(cityString);
        }}
        placeholder={placeholder}
        showButton={false}
        simpleMode={true}
        noDefault={true}
        className="w-full"
        data-testid={testId}
      />
    </div>
  );
}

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
      <DialogContent className="sm:max-w-[380px] max-w-[90vw] p-4 sm:p-6">
        <DialogHeader className="pb-4 text-center">
          <DialogTitle className="text-xl font-bold text-gray-900">
            🎉 Get Free Monthly Updates
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Discover new businesses before everyone else!
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input 
                      placeholder="Your name" 
                      {...field} 
                      data-testid="input-newsletter-name"
                      className="h-11"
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
                  <FormControl>
                    <Input 
                      type="email"
                      placeholder="Your email" 
                      {...field}
                      data-testid="input-newsletter-email"
                      className="h-11"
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
                  <FormControl>
                    <CitySearchWrapper 
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Your city"
                      data-testid="input-newsletter-city"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />



            <FormField
              control={form.control}
              name="captchaVerified"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <CaptchaField
                        onVerify={(verified) => {
                          setCaptchaVerified(verified);
                          field.onChange(verified);
                        }}
                        data-testid="captcha-newsletter"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            <Button
              type="submit"
              disabled={subscribeMutation.isPending || !captchaVerified}
              className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white font-semibold"
              data-testid="button-newsletter-submit"
            >
              {subscribeMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Subscribing...</span>
                </div>
              ) : (
                "Get My Free Updates 🎉"
              )}
            </Button>
            
            <p className="text-xs text-center text-gray-500">
              Free forever • No spam • Unsubscribe anytime
            </p>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}