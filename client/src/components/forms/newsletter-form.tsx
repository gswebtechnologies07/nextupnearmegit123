import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertWeeklyDigestSchema } from "@shared/schema";
import { z } from "zod";
import CaptchaField from "@/components/ui/captcha-field";

const formSchema = insertWeeklyDigestSchema.extend({
  captchaVerified: z.boolean().refine(val => val === true, {
    message: "Please complete the security check"
  })
});

type FormData = z.infer<typeof formSchema>;

interface NewsletterFormProps {
  defaultCity?: string;
  onSuccess?: () => void;
  className?: string;
}

export default function NewsletterForm({ defaultCity = "", onSuccess, className = "" }: NewsletterFormProps) {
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
      return apiRequest('POST', '/api/weekly-digest', subscriptionData);
    },
    onSuccess: () => {
      toast({
        title: "Successfully Subscribed!",
        description: "You'll receive monthly updates about new businesses in your area.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/weekly-digest'] });
      form.reset();
      setCaptchaVerified(false);
      onSuccess?.();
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
        description: "Please complete the security check before subscribing.",
        variant: "destructive",
      });
      return;
    }
    subscribeMutation.mutate(data);
  };

  const handleCaptchaVerify = (isValid: boolean) => {
    setCaptchaVerified(isValid);
    form.setValue('captchaVerified', isValid);
  };

  return (
    <div className={`max-w-md mx-auto ${className}`}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter your name" 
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
                    placeholder="Enter your email" 
                    {...field} 
                    data-testid="input-newsletter-email"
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
                <FormLabel>Preferred City *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter your city" 
                    {...field} 
                    data-testid="input-newsletter-city"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* CAPTCHA Field */}
          <CaptchaField
            onVerify={handleCaptchaVerify}
            className="border-t pt-4 mt-4"
          />

          <Button 
            type="submit" 
            className="w-full bg-num-teal hover:bg-num-teal/90 text-white"
            disabled={subscribeMutation.isPending || !captchaVerified}
            data-testid="button-newsletter-subscribe"
          >
            {subscribeMutation.isPending ? "Subscribing..." : "Subscribe to Newsletter"}
          </Button>
        </form>
      </Form>
    </div>
  );
}