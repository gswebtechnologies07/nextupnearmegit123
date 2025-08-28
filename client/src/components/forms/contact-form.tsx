import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import CaptchaField from "@/components/ui/captcha-field";

const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  inquiryType: z.string().min(1, "Please select an inquiry type"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  captchaVerified: z.boolean().refine(val => val === true, {
    message: "Please complete the security check"
  })
});

type ContactFormData = z.infer<typeof contactFormSchema>;

interface ContactFormProps {
  onSuccess?: () => void;
  className?: string;
  defaultInquiryType?: string;
}

export default function ContactForm({ onSuccess, className = "", defaultInquiryType = "" }: ContactFormProps) {
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      inquiryType: defaultInquiryType,
      subject: "",
      message: "",
      captchaVerified: false
    }
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      const { captchaVerified: _, ...contactData } = data;
      const response = await apiRequest('POST', '/api/contact', contactData);
      return response.json();
    },
    onSuccess: (data) => {
      console.log('Contact form submission successful:', data);
      // Show both toast and alert for testing
      toast({
        title: "Message Sent!",
        description: "Thank you for contacting us. We'll get back to you soon.",
      });
      alert("SUCCESS: Your message has been sent! We'll get back to you soon.");
      
      // Invalidate inbox queries if this is admin area
      queryClient.invalidateQueries({ queryKey: ['/api/admin/inbound-emails'] });
      
      form.reset();
      setCaptchaVerified(false);
      onSuccess?.();
    },
    onError: (error) => {
      // Log error safely without crashing Vite
      console.log('Contact form submission error:', error.message);
      toast({
        title: "Message Failed",
        description: error.message || "There was an error sending your message. Please try again.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: ContactFormData) => {
    console.log('Form submit triggered with data:', data);
    if (!captchaVerified) {
      console.log('Captcha not verified, showing error');
      toast({
        title: "Security Check Required",
        description: "Please complete the security check before sending your message.",
        variant: "destructive",
      });
      return;
    }
    console.log('Submitting contact form...');
    contactMutation.mutate(data);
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
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your full name" 
                      {...field} 
                      data-testid="input-contact-name"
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
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input 
                      type="email"
                      placeholder="Enter your email address" 
                      {...field} 
                      data-testid="input-contact-email"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="inquiryType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Inquiry Type *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-inquiry-type">
                      <SelectValue placeholder="Select the type of inquiry" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="general">General Question</SelectItem>
                    <SelectItem value="advertising">Advertising / Sponsorship</SelectItem>
                    <SelectItem value="business-listing">Business Listing Support</SelectItem>
                    <SelectItem value="technical-issue">Technical Issue</SelectItem>
                    <SelectItem value="partnership">Partnership Opportunity</SelectItem>
                    <SelectItem value="feedback">Feedback or Suggestion</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="What is this message about?" 
                    {...field} 
                    data-testid="input-contact-subject"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => {
              const messageLength = field.value?.length || 0;
              const maxLength = 2000;
              const remainingChars = maxLength - messageLength;
              
              return (
                <FormItem>
                  <FormLabel>Message *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Please provide details about your inquiry, feedback, or question"
                      rows={6}
                      maxLength={maxLength}
                      {...field} 
                      data-testid="textarea-contact-message"
                    />
                  </FormControl>
                  <div className="flex justify-between items-center text-xs mt-1">
                    <FormMessage />
                    <span 
                      className={`${remainingChars < 100 ? 'text-red-500' : remainingChars < 200 ? 'text-orange-500' : 'text-gray-500'}`}
                      data-testid="character-counter"
                    >
                      {remainingChars} characters remaining
                    </span>
                  </div>
                </FormItem>
              );
            }}
          />

          {/* CAPTCHA Field */}
          <CaptchaField
            onVerify={handleCaptchaVerify}
            className="border-t pt-6 mt-6"
          />

          <Button 
            type="submit" 
            className="w-full bg-num-teal hover:bg-num-teal/90 text-white"
            disabled={contactMutation.isPending || !captchaVerified}
            data-testid="button-send-message"
          >
            {contactMutation.isPending ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </Form>
    </div>
  );
}