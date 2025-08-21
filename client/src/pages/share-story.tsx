import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { Users, Building, Star, CheckCircle, MessageCircle } from "lucide-react";

const testimonialSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  businessName: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  story: z.string().min(50, "Please share at least 50 characters about your experience"),
  userType: z.enum(["customer", "business"]),
  canContact: z.boolean().default(false),
});

type TestimonialFormData = z.infer<typeof testimonialSchema>;

export default function ShareStoryPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState("customer");
  const { toast } = useToast();

  const form = useForm<TestimonialFormData>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: {
      name: "",
      email: "",
      businessName: "",
      city: "",
      story: "",
      userType: "customer",
      canContact: false,
    },
  });

  const submitTestimonialMutation = useMutation({
    mutationFn: async (data: TestimonialFormData) => {
      // Clean up empty strings to null for optional fields
      const cleanedData = {
        ...data,
        email: data.email || undefined,
        businessName: data.businessName || undefined,
        city: data.city || undefined,
      };
      return apiRequest("POST", "/api/testimonials", cleanedData);
    },
    onSuccess: () => {
      setIsSubmitted(true);
      form.reset();
      toast({
        title: "Story Submitted!",
        description: "Thank you for sharing your experience. We'll review it for publication.",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Unable to submit your story. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    form.setValue("userType", value as "customer" | "business");
    // Clear business-specific fields when switching to customer
    if (value === "customer") {
      form.setValue("businessName", "");
    }
  };

  const onSubmit = (data: TestimonialFormData) => {
    submitTestimonialMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-white text-black">
        <SEOHead seoData={{
          title: "Thank You - Share Your Success Story | NextUpNearMe",
          description: "Thank you for sharing your NextUpNearMe success story. Your experience helps others discover the value of finding new local businesses early.",
          canonical: "/share-story"
        }} />
        <Header />
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-black mb-4">
              Thank You for Sharing!
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Your story has been submitted and will be reviewed for publication. 
              We appreciate you taking the time to share your NextUpNearMe experience.
            </p>
            
            <div className="space-y-4">
              <Button asChild size="lg">
                <a href="/">Return to Home</a>
              </Button>
              
              <div className="text-sm text-gray-500">
                <p>Questions about your submission? <a href="/contact" className="text-num-teal hover:underline">Contact us</a></p>
              </div>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <SEOHead seoData={{
        title: "Share Your Success Story | NextUpNearMe",
        description: "Share your experience discovering new businesses and events through NextUpNearMe. Help others learn about the value of finding local businesses before they open.",
        canonical: "/share-story"
      }} />
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-black mb-4" data-testid="page-title">
            Share Your Success Story
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Help others discover the value of NextUpNearMe by sharing your experience finding new businesses and events
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="mb-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="customer" data-testid="tab-customer">
              <Users className="w-4 h-4 mr-2" />
              I'm a Customer
            </TabsTrigger>
            <TabsTrigger value="business" data-testid="tab-business">
              <Building className="w-4 h-4 mr-2" />
              I'm a Business Owner
            </TabsTrigger>
          </TabsList>

          <TabsContent value="customer" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="text-blue-600 mr-2" />
                  Customer Success Story
                </CardTitle>
                <CardDescription>
                  Share how NextUpNearMe helped you discover a new business or event before it opened
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Sarah M." {...field} data-testid="input-name" />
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
                            <FormLabel>Email Address (Optional)</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="sarah@example.com" {...field} data-testid="input-email" />
                            </FormControl>
                            <FormDescription>
                              Only provided if you're okay with us contacting you
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="businessName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business You Discovered (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="Moonlight Coffee Roasters" {...field} data-testid="input-business-name" />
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
                            <FormLabel>City (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="Austin, TX" {...field} data-testid="input-city" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="story"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Story *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="I discovered this amazing coffee shop through NextUpNearMe two weeks before they opened! I got to be one of their first customers and even met the owner. The coffee is incredible and I've been back every day since they opened. I love being part of supporting new local businesses!"
                              className="min-h-[120px]"
                              {...field}
                              data-testid="textarea-story"
                            />
                          </FormControl>
                          <FormDescription>
                            Share your experience discovering and visiting a new business through NextUpNearMe (minimum 50 characters)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="canContact"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-can-contact"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              It's okay to contact me about my story
                            </FormLabel>
                            <FormDescription>
                              We may reach out for clarification or follow-up questions
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitTestimonialMutation.isPending}
                      className="w-full"
                      data-testid="button-submit"
                    >
                      {submitTestimonialMutation.isPending ? "Submitting..." : "Share My Story"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="business" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building className="text-green-600 mr-2" />
                  Business Success Story
                </CardTitle>
                <CardDescription>
                  Share how NextUpNearMe helped you attract customers before and during your opening
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Alex Chen" {...field} data-testid="input-name" />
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
                            <FormLabel>Email Address (Optional)</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="alex@business.com" {...field} data-testid="input-email" />
                            </FormControl>
                            <FormDescription>
                              Only provided if you're okay with us contacting you
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="businessName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Business Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Zen Garden Spa" {...field} data-testid="input-business-name" />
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
                            <FormLabel>City (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="Denver, CO" {...field} data-testid="input-city" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="story"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Success Story *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="We listed on NextUpNearMe 3 weeks before opening and had 150 people sign up for our newsletter! On opening day, we had a line around the block and booked solid for the first month. We gained 200+ followers before we even opened our doors. Best marketing investment we made!"
                              className="min-h-[120px]"
                              {...field}
                              data-testid="textarea-story"
                            />
                          </FormControl>
                          <FormDescription>
                            Share how NextUpNearMe helped your business gain customers and visibility (minimum 50 characters)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="canContact"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-can-contact"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              It's okay to contact me about my story
                            </FormLabel>
                            <FormDescription>
                              We may reach out for clarification or to feature your business
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitTestimonialMutation.isPending}
                      className="w-full"
                      data-testid="button-submit"
                    >
                      {submitTestimonialMutation.isPending ? "Submitting..." : "Share My Story"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-12 text-center">
          <div className="bg-gray-50 rounded-lg p-6">
            <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-black mb-2">What happens next?</h3>
            <div className="text-sm text-gray-600 space-y-2 max-w-2xl mx-auto">
              <p>• Your story will be reviewed by our team</p>
              <p>• Approved stories may appear on our homepage and marketing materials</p>
              <p>• We'll contact you if we have any questions (if you provided an email)</p>
              <p>• Stories help other people discover the value of NextUpNearMe</p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}