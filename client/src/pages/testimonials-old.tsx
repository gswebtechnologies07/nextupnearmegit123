import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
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
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  businessName: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  story: z.string().min(50, "Please share at least 50 characters about your experience"),
  userType: z.enum(["customer", "business"]),
  canContact: z.boolean().default(false),
});

type TestimonialFormData = z.infer<typeof testimonialSchema>;

export default function TestimonialsPage() {
  const [activeFilter, setActiveFilter] = useState<"all" | "customer" | "business">("all");
  const [activeTab, setActiveTab] = useState("view");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
    onSuccess: () => {
      setIsSubmitted(true);
      form.reset();
      // Refresh testimonials list
      queryClient.invalidateQueries({ queryKey: ['/api/testimonials'] });
      // Switch to view tab to show new testimonial
      setTimeout(() => {
        setActiveTab("view");
        setIsSubmitted(false);
      }, 3000);
      toast({
        title: "Story Submitted!",
        description: "Thank you for sharing your experience. Your story will appear shortly.",
      });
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-black">
        <SEOHead seoData={{
          title: "Success Stories & Testimonials | NextUpNearMe",
          description: "Read real success stories from customers who discovered new businesses and business owners who grew with NextUpNearMe.",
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
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-white text-black">
      <SEOHead seoData={{
        title: "Success Stories & Share Your Story | NextUpNearMe", 
        description: "Read real success stories from customers and business owners, or share your own experience with NextUpNearMe.",
        canonical: "/testimonials"
      }} />
      <Header />
      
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
              </Tabs>
            </div>

        <Tabs value={activeFilter} onValueChange={(value: string) => setActiveFilter(value as "all" | "customer" | "business")} className="mb-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
            <TabsTrigger value="all" data-testid="filter-all">
              <Filter className="w-4 h-4 mr-2" />
              All Stories ({allTestimonials.length})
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
                <Button asChild>
                  <a href="/share-story">Be the first to share your story</a>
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
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No customer stories yet.</p>
                <Button asChild>
                  <a href="/share-story">Share your discovery story</a>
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
                <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No business success stories yet.</p>
                <Button asChild>
                  <a href="/share-story">Share your business success</a>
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

        {/* Call to Action */}
        <div className="text-center mt-16 bg-gray-50 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-black mb-4">
            Share Your Success Story
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Whether you're a customer who discovered an amazing new business or a business owner who grew with NextUpNearMe, we'd love to hear from you.
          </p>
          <Button asChild size="lg">
            <a href="/share-story" data-testid="button-share-story">
              Tell Your Story
            </a>
          </Button>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}