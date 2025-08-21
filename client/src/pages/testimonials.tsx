import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import PageBackNav from "@/components/ui/page-back-nav";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Star, Users, Building, Quote, Filter, MessageCircle, Heart, CheckCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ScrollToTop from "@/components/ui/scroll-to-top";

interface Testimonial {
  id: string;
  name: string;
  businessName: string | null;
  city: string | null;
  story: string;
  rating: number;
  userType: "customer" | "business";
  submittedAt: string;
}

const testimonialSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email address is required"),
  businessName: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  story: z.string().min(50, "Please share at least 50 characters about your experience"),
  userType: z.enum(["customer", "business"]),
  canContact: z.boolean().default(false),
}).refine((data) => {
  // Business owners must provide business name
  if (data.userType === "business" && (!data.businessName || data.businessName.trim() === "")) {
    return false;
  }
  // Customers must provide city/location
  if (data.userType === "customer" && (!data.city || data.city.trim() === "")) {
    return false;
  }
  return true;
}, {
  message: "Location is required for customers, business name is required for business owners",
  path: ["city", "businessName"],
});

type TestimonialFormData = z.infer<typeof testimonialSchema>;

export default function TestimonialsPage() {
  const [location] = useLocation();
  const [activeFilter, setActiveFilter] = useState<"all" | "customer" | "business">("all");
  const [activeTab, setActiveTab] = useState("view");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Auto-switch to share tab if user visits /share-story
  useEffect(() => {
    if (location === "/share-story") {
      setActiveTab("share");
    }
  }, [location]);

  // Form setup for submission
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

  const { data: allTestimonials = [], isLoading } = useQuery<Testimonial[]>({
    queryKey: ['/api/testimonials', { limit: 50, random: false }],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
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
    onSuccess: (data: any) => {
      setIsSubmitted(true);
      form.reset();
      // Refresh testimonials list
      queryClient.invalidateQueries({ queryKey: ['/api/testimonials'] });
      // Switch to view tab to show new testimonial
      setTimeout(() => {
        setActiveTab("view");
        setIsSubmitted(false);
      }, 3000);
      
      // Show different messages based on whether business was linked
      const isBusinessOwner = form.getValues("userType") === "business";
      const wasLinked = data?.linkedToBusiness;
      
      if (isBusinessOwner && wasLinked) {
        toast({
          title: "Story Submitted & Business Linked!",
          description: "Your testimonial has been connected to your business profile. It will be reviewed by our team before publication. Check your email for a preview!",
        });
      } else if (isBusinessOwner && !wasLinked) {
        toast({
          title: "Story Submitted!",
          description: "Your business wasn't found in our directory, but your story will still be reviewed by our team before publication. Check your email for a preview!",
        });
      } else {
        toast({
          title: "Story Submitted!",
          description: "Thank you for sharing your experience. Your story will be reviewed by our team before publication. Check your email for a preview!",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const filteredTestimonials = allTestimonials.filter(testimonial => 
    activeFilter === "all" || testimonial.userType === activeFilter
  );

  const customerTestimonials = filteredTestimonials.filter(t => t.userType === "customer");
  const businessTestimonials = filteredTestimonials.filter(t => t.userType === "business");

  const handlePreview = () => {
    const formData = form.getValues();
    
    // Validate required fields for preview
    if (!formData.name || !formData.email || !formData.story || formData.story.length < 50) {
      toast({
        title: "Cannot Preview",
        description: "Please fill in your name, email, and story (at least 50 characters) to see a preview.",
        variant: "destructive",
      });
      return;
    }

    if (formData.userType === "business" && !formData.businessName) {
      toast({
        title: "Cannot Preview",
        description: "Please enter your business name to see a preview.",
        variant: "destructive",
      });
      return;
    }

    if (formData.userType === "customer" && !formData.city) {
      toast({
        title: "Cannot Preview",
        description: "Please enter your city/location to see a preview.",
        variant: "destructive",
      });
      return;
    }

    // Generate preview data
    const preview = {
      name: formData.name,
      businessName: formData.businessName,
      city: formData.city,
      story: formData.story,
      userType: formData.userType,
    };

    setPreviewData(preview);
    setShowPreview(true);
  };

  const testimonialCard = (testimonial: Testimonial, index: number, isCustomer: boolean) => (
    <Card 
      key={testimonial.id} 
      className={`border-2 ${isCustomer ? 'border-blue-100 hover:border-blue-300' : 'border-green-100 hover:border-green-300'} transition-colors relative`}
      data-testid={`${isCustomer ? 'customer' : 'business'}-testimonial-${index}`}
    >
      <Quote 
        className={`absolute top-4 right-4 ${isCustomer ? 'text-blue-200' : 'text-green-200'}`} 
        size={20} 
      />
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className={`w-10 h-10 ${isCustomer ? 'bg-blue-100' : 'bg-green-100'} rounded-full flex items-center justify-center`}>
              {isCustomer ? (
                <Users className="text-blue-600" size={20} />
              ) : (
                <Building className="text-green-600" size={20} />
              )}
            </div>
            <div>
              <h4 className="font-semibold text-black">{testimonial.name}</h4>
              {testimonial.city && (
                <p className="text-sm text-gray-500">{testimonial.city}</p>
              )}
            </div>
          </div>
          <div className="flex">
            {Array.from({ length: testimonial.rating }, (_, i) => (
              <Star key={i} size={16} className="text-yellow-400 fill-current" />
            ))}
          </div>
        </div>
        
        {testimonial.businessName && (
          <Badge 
            variant="outline" 
            className={`text-xs w-fit ${isCustomer ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-green-50 text-green-700 border-green-200'}`}
          >
            {isCustomer ? 'Found:' : 'Business:'} {testimonial.businessName}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-700 leading-relaxed mb-3">
          "{testimonial.story}"
        </p>
        <div className="text-xs text-gray-400">
          {new Date(testimonial.submittedAt).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </CardContent>
    </Card>
  );

  const onSubmit = (data: TestimonialFormData) => {
    submitTestimonialMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-black">
        <SEOHead seoData={{
          title: "Success Stories & Share Your Story | NextUpNearMe",
          description: "Read real success stories from customers and business owners, or share your own experience with NextUpNearMe.",
          canonical: "/testimonials"
        }} />
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-black mb-4">
              Success Stories
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Loading testimonials...
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }, (_, i) => (
              <Card key={i} className="border-2 border-gray-100">
                <CardHeader>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-full"></div>
                    <div>
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div>
                      <div className="h-3 bg-gray-200 animate-pulse rounded w-16 mt-1"></div>
                    </div>
                  </div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-24"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 animate-pulse rounded"></div>
                    <div className="h-3 bg-gray-200 animate-pulse rounded"></div>
                    <div className="h-3 bg-gray-200 animate-pulse rounded w-3/4"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
        
        <Footer />
        <ScrollToTop />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <SEOHead seoData={{
        title: "Success Stories & Share Your Story | NextUpNearMe", 
        description: "Read real success stories from customers and business owners, or share your own experience with NextUpNearMe.",
        canonical: "/testimonials"
      }} />
      <Header />
      
      {/* Back Navigation */}
      <PageBackNav />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-black mb-4" data-testid="page-title">
            Success Stories
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Real experiences from customers who discovered amazing new businesses and business owners who grew their community with NextUpNearMe
          </p>
        </div>

        {/* Main Tabs - View Stories vs Share Story */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="view" data-testid="tab-view-stories">
              <Quote className="w-4 h-4 mr-2" />
              Read Stories ({allTestimonials.length})
            </TabsTrigger>
            <TabsTrigger value="share" data-testid="tab-share-story">
              <MessageCircle className="w-4 h-4 mr-2" />
              Share Your Story
            </TabsTrigger>
          </TabsList>

          {/* View Stories Tab */}
          <TabsContent value="view">
            <div className="mb-8">
              <Tabs value={activeFilter} onValueChange={(value: string) => setActiveFilter(value as "all" | "customer" | "business")}>
                <TabsList className="grid w-full max-w-lg mx-auto grid-cols-3">
                  <TabsTrigger value="all" data-testid="filter-all">
                    <Filter className="w-4 h-4 mr-2" />
                    All ({allTestimonials.length})
                  </TabsTrigger>
                  <TabsTrigger value="customer" data-testid="filter-customer">
                    <Users className="w-4 h-4 mr-2" />
                    Customers ({customerTestimonials.length})
                  </TabsTrigger>
                  <TabsTrigger value="business" data-testid="filter-business">
                    <Building className="w-4 h-4 mr-2" />
                    Businesses ({businessTestimonials.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-8">
                  {filteredTestimonials.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 mb-4">No testimonials found.</p>
                      <Button onClick={() => setActiveTab("share")}>
                        Be the first to share your story
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-12">
                      {/* Customer Stories */}
                      {customerTestimonials.length > 0 && (
                        <div>
                          <div className="flex items-center justify-center mb-8">
                            <div className="flex items-center space-x-2">
                              <Users className="text-blue-600" size={24} />
                              <h2 className="text-2xl font-bold text-black">Customer Discoveries</h2>
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                {customerTestimonials.length} stories
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                            {customerTestimonials.map((testimonial, index) => 
                              testimonialCard(testimonial, index, true)
                            )}
                          </div>
                        </div>
                      )}

                      {/* Business Stories */}
                      {businessTestimonials.length > 0 && (
                        <div>
                          <div className="flex items-center justify-center mb-8">
                            <div className="flex items-center space-x-2">
                              <Building className="text-green-600" size={24} />
                              <h2 className="text-2xl font-bold text-black">Business Success</h2>
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                {businessTestimonials.length} stories
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {businessTestimonials.map((testimonial, index) => 
                              testimonialCard(testimonial, index, false)
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="customer" className="mt-8">
                  {customerTestimonials.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 mb-4">No customer stories yet.</p>
                      <Button onClick={() => setActiveTab("share")}>
                        Share your discovery story
                      </Button>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {customerTestimonials.map((testimonial, index) => 
                        testimonialCard(testimonial, index, true)
                      )}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="business" className="mt-8">
                  {businessTestimonials.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 mb-4">No business stories yet.</p>
                      <Button onClick={() => setActiveTab("share")}>
                        Share your success story
                      </Button>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {businessTestimonials.map((testimonial, index) => 
                        testimonialCard(testimonial, index, false)
                      )}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          {/* Share Story Tab */}
          <TabsContent value="share">
            <div className="max-w-4xl mx-auto">
              {/* Hero Section */}
              <div className="text-center mb-12 py-16 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl text-white">
                <Heart className="w-16 h-16 mx-auto mb-6 text-num-teal" />
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Share Your Success Story
                </h2>
                <p className="text-xl max-w-2xl mx-auto leading-relaxed">
                  Whether you discovered an amazing new business through NextUpNearMe or you're a business owner who found success on our platform, we'd love to hear your story.
                </p>
              </div>

              {isSubmitted ? (
                <Card className="max-w-2xl mx-auto border-green-200 bg-green-50">
                  <CardHeader className="text-center">
                    <CheckCircle className="w-16 h-16 mx-auto text-green-600 mb-4" />
                    <h3 className="text-2xl font-bold text-green-800">Thank You!</h3>
                    <p className="text-green-700">
                      Your story has been submitted successfully. We'll review it and it will appear on our success stories page soon.
                    </p>
                  </CardHeader>
                </Card>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {/* User Type Selection */}
                    <Card>
                      <CardHeader>
                        <h3 className="text-xl font-semibold">Tell us about yourself</h3>
                      </CardHeader>
                      <CardContent>
                        <FormField
                          control={form.control}
                          name="userType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>I am a...</FormLabel>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div 
                                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                                    field.value === "customer" 
                                      ? "border-blue-500 bg-blue-50" 
                                      : "border-gray-200 hover:border-blue-300"
                                  }`}
                                  onClick={() => field.onChange("customer")}
                                  data-testid="user-type-customer"
                                >
                                  <div className="flex items-center space-x-3">
                                    <Users className="text-blue-600" size={24} />
                                    <div>
                                      <h4 className="font-semibold text-black">Customer</h4>
                                      <p className="text-sm text-gray-600">I discovered a great new business</p>
                                    </div>
                                  </div>
                                </div>
                                
                                <div 
                                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                                    field.value === "business" 
                                      ? "border-green-500 bg-green-50" 
                                      : "border-gray-200 hover:border-green-300"
                                  }`}
                                  onClick={() => field.onChange("business")}
                                  data-testid="user-type-business"
                                >
                                  <div className="flex items-center space-x-3">
                                    <Building className="text-green-600" size={24} />
                                    <div>
                                      <h4 className="font-semibold text-black">Business Owner</h4>
                                      <p className="text-sm text-gray-600">I found success with NextUpNearMe</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>

                    {/* Personal Information */}
                    <Card>
                      <CardHeader>
                        <h3 className="text-xl font-semibold">Your Information</h3>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Your Name *</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder="John Doe"
                                    data-testid="input-name"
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
                                <FormLabel>
                                  {form.watch("userType") === "customer" ? "City/Location *" : "City (Optional)"}
                                </FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder={form.watch("userType") === "customer" ? "Atlanta, GA" : "Your business city"}
                                    data-testid="input-city"
                                  />
                                </FormControl>
                                <FormDescription>
                                  {form.watch("userType") === "customer" 
                                    ? "Required - shows your location on the testimonial"
                                    : "Optional - helps verify your business listing"
                                  }
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email *</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    type="email" 
                                    placeholder="john@example.com"
                                    data-testid="input-email"
                                  />
                                </FormControl>
                                <FormDescription>
                                  Required - you'll receive a confirmation email with a preview of your testimonial
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="businessName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  {form.watch("userType") === "customer" 
                                    ? "Business You Found (Optional)" 
                                    : "Your Business Name *"
                                  }
                                </FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder={
                                      form.watch("userType") === "customer"
                                        ? "Amazing Local Cafe"
                                        : "Your Business Name"
                                    }
                                    data-testid="input-business-name"
                                  />
                                </FormControl>
                                {form.watch("userType") === "business" && (
                                  <FormDescription>
                                    We'll link your testimonial to your business profile if found in our directory
                                  </FormDescription>
                                )}
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Story */}
                    <Card>
                      <CardHeader>
                        <h3 className="text-xl font-semibold">Your Story</h3>
                        <p className="text-gray-600">
                          {form.watch("userType") === "customer"
                            ? "Tell us about your experience discovering a new business through NextUpNearMe"
                            : "Share how NextUpNearMe helped your business succeed"
                          }
                        </p>
                        {form.watch("userType") === "business" && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                            <h4 className="font-medium text-blue-800 mb-2">📝 How It Works</h4>
                            <p className="text-sm text-blue-700">
                              We'll add your business information (name, category, location, tier) above your testimonial. 
                              Your story will remain exactly as you write it. You'll receive a confirmation email showing the final result!
                            </p>
                          </div>
                        )}
                        {form.watch("userType") === "customer" && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                            <h4 className="font-medium text-green-800 mb-2">📝 How It Works</h4>
                            <p className="text-sm text-green-700">
                              Your story will be published exactly as you write it. You'll receive a confirmation email showing exactly how your testimonial will appear on our website!
                            </p>
                          </div>
                        )}
                      </CardHeader>
                      <CardContent>
                        <FormField
                          control={form.control}
                          name="story"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Your Experience *</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  rows={6}
                                  placeholder={
                                    form.watch("userType") === "customer"
                                      ? "I discovered this amazing coffee shop through NextUpNearMe before it even opened. The owner was so excited to meet early customers, and now it's become my regular spot..."
                                      : "NextUpNearMe helped us connect with our community before we even opened our doors. We had 50 customers sign up for updates, and our opening day was incredible..."
                                  }
                                  className="resize-none"
                                  data-testid="textarea-story"
                                />
                              </FormControl>
                              <FormDescription>
                                {form.watch("userType") === "customer"
                                  ? "Minimum 50 characters. Share your authentic experience in your own words."
                                  : "Minimum 50 characters. Share your experience in your own words - your business details will be added above."
                                }
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>

                    {/* Submit */}
                    <Card>
                      <CardContent className="pt-6">
                        <FormField
                          control={form.control}
                          name="canContact"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 mb-6">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  data-testid="checkbox-can-contact"
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel>
                                  I'm open to being contacted about my story
                                </FormLabel>
                                <FormDescription>
                                  We may reach out to feature your story in our marketing materials or newsletter
                                </FormDescription>
                              </div>
                            </FormItem>
                          )}
                        />

                        <div className="flex space-x-4">
                          <Button 
                            type="button"
                            variant="outline"
                            onClick={handlePreview}
                            className="flex-1"
                            data-testid="button-preview-story"
                          >
                            Preview
                          </Button>
                          <Button 
                            type="submit" 
                            className="flex-1 bg-num-teal hover:bg-num-teal/90"
                            disabled={submitTestimonialMutation.isPending}
                            data-testid="button-submit-story"
                          >
                            {submitTestimonialMutation.isPending ? "Submitting..." : "Share Your Story"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </form>
                </Form>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
      
      <Footer />
      <ScrollToTop />

      {/* Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Testimonial Preview</DialogTitle>
            <p className="text-sm text-gray-600">
              This is how your testimonial will appear on our website:
            </p>
          </DialogHeader>
          
          {previewData && (
            <div className="mt-4">
              <Card className={`border-2 ${previewData.userType === 'customer' ? 'border-blue-100' : 'border-green-100'} relative`}>
                <Quote 
                  className={`absolute top-4 right-4 ${previewData.userType === 'customer' ? 'text-blue-200' : 'text-green-200'}`} 
                  size={40} 
                />
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge 
                          variant="secondary" 
                          className={`${previewData.userType === 'customer' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}
                        >
                          {previewData.userType === 'customer' ? (
                            <><Users size={12} className="mr-1" /> Customer</>
                          ) : (
                            <><Building size={12} className="mr-1" /> Business Owner</>
                          )}
                        </Badge>
                      </div>
                      
                      {/* Business context for business owners */}
                      {previewData.userType === 'business' && previewData.businessName && (
                        <div className="text-sm font-medium text-num-teal mb-2">
                          {previewData.businessName}
                          {previewData.city && ` - ${previewData.city}`}
                          <div className="text-xs text-gray-500">(Enhanced Listing | Opening Soon)</div>
                        </div>
                      )}
                      
                      <h4 className="font-semibold text-lg">{previewData.name}</h4>
                      {previewData.userType === 'customer' && (
                        <div className="text-sm text-gray-600">
                          {previewData.city && <p>From {previewData.city}</p>}
                          {previewData.businessName && <p>About {previewData.businessName}</p>}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <blockquote className="text-gray-700 italic leading-relaxed">
                    "{previewData.story}"
                  </blockquote>
                  <div className="mt-4 flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Your testimonial will be reviewed for publication and may include additional business details if you're a business owner with a listing in our directory.
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}