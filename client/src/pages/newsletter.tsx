import { useState } from "react";
import { Link } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { PageSEO } from "@/components/seo/PageSEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertMonthlyDigestSchema } from "@shared/schema";
import { z } from "zod";
import CitySearch from "@/components/ui/city-search";
import CaptchaField from "@/components/ui/captcha-field";
import { 
  Mail, 
  CheckCircle, 
  Users, 
  MapPin, 
  Clock, 
  Star,
  TrendingUp,
  Bell,
  Gift,
  Shield,
  Sparkles,
  X,
  ArrowLeft,
  Calendar
} from "lucide-react";
import NewsletterStatsDisplay from "@/components/newsletter/newsletter-stats-display";
import { useQuery } from "@tanstack/react-query";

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
  placeholder 
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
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
    />
  );
}

export default function NewsletterLandingPage() {
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const { toast } = useToast();
  
  // Get newsletter stats for dynamic subscriber count
  const { data: newsletterStats } = useQuery<{subscriber_count: number}>({
    queryKey: ['/api/newsletter-stats'],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      city: "",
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
        title: "Welcome to NextUpNearMe! 🎉",
        description: "You're now subscribed to our free monthly newsletter. Check your email for confirmation!",
        variant: "default",
      });
      
      // Redirect to thank you page
      setTimeout(() => {
        window.location.href = "/newsletter/thank-you";
      }, 2000);
    },
    onError: (error: any) => {
      let errorMessage = error.message || "There was an error subscribing to the newsletter. Please try again.";
      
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

  const benefits = [
    {
      icon: <Bell className="w-6 h-6" />,
      title: "First to Know",
      description: "Get early access to new restaurant openings, shop launches, and local events before they're announced publicly"
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "City-Specific Updates",
      description: "Receive personalized content for your exact city - no irrelevant information from other locations"
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: "Featured Business Spotlights",
      description: "Discover hidden gems and exciting new businesses through our monthly featured business profiles"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Local Growth Insights",
      description: "Stay informed about your city's business landscape with monthly growth statistics and trends"
    }
  ];

  const testimonials = [
    {
      name: "Sarah M.",
      city: "Austin, TX",
      text: "I've discovered 3 amazing restaurants before they even opened thanks to NextUpNearMe's newsletter!"
    },
    {
      name: "Mike T.",
      city: "Denver, CO", 
      text: "The monthly digest keeps me in the loop about all the cool new places opening in my neighborhood."
    },
    {
      name: "Jessica L.",
      city: "Portland, OR",
      text: "Love getting the inside scoop on new businesses. It's like having a local insider's guide!"
    }
  ];

  return (
    <div className="min-h-screen bg-white text-num-black">
      <PageSEO 
        title="Free Monthly Newsletter - NextUpNearMe"
        description="Get free monthly updates about new businesses, restaurants, and events opening in your city. Be the first to discover what's next in your neighborhood."
        keywords="newsletter, free updates, new businesses, local events, city updates, business openings"
        canonical="https://www.nextupnearme.com/newsletter"
      />
      
      {/* Simplified Header for Newsletter Landing */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold">
                <span className="text-num-black">NextUp</span>
                <span className="text-teal-600">NearMe</span>
              </span>
            </Link>
            
            {/* Navigation Buttons */}
            <div className="flex items-center gap-4">
              <Link href="/business-login">
                <Button 
                  variant="outline" 
                  className="text-gray-600 border-gray-300 hover:bg-gray-50"
                  data-testid="button-business-login-header"
                >
                  Business Login
                </Button>
              </Link>
              
              <Button 
                className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-2 rounded-lg"
                data-testid="button-get-free-newsletter-header"
                onClick={() => {
                  document.getElementById('newsletter-signup')?.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                  });
                }}
              >
                Get your Free Newsletter
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Mobile Close Button */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <Link href="/">
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-white/90 backdrop-blur-sm border border-gray-300 shadow-lg hover:bg-gray-50"
            data-testid="mobile-close-button"
          >
            <X className="w-4 h-4" />
            <span className="sr-only">Close newsletter page</span>
          </Button>
        </Link>
      </div>
      
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-50 to-blue-50 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
              Be the First to Know What's<br />
              <span className="bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">Opening Near You</span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-gray-600 mb-4 max-w-3xl mx-auto">
              Discover new restaurants, stores, events, promotions, and experiences in your city — before anyone else does.
            </p>
            
            <p className="text-lg text-gray-600 mb-8 max-w-3xl mx-auto">
              Every month, NextUpNearMe delivers the inside scoop straight to your inbox. From hot new openings to can't-miss events, you'll never miss the next big thing in town.
            </p>

            {/* Primary CTA Button */}
            <div className="mb-8">
              <a href="#signup">
                <Button 
                  size="lg" 
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200"
                  data-testid="button-primary-cta"
                >
                  <Mail className="w-5 h-5 mr-2" />
                  Get My Free Monthly Digest
                </Button>
              </a>
              <p className="text-sm text-gray-500 mt-2">
                No spam, just the best new openings near you.
              </p>
            </div>
            
            {/* Social Proof & Stats Row */}
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600 mb-8">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>{newsletterStats?.subscriber_count?.toLocaleString() || '800'}+ Subscribers</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-teal-600" />
                <span>Delivered Monthly (on the 1st)</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                <span>No Spam Promise</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Benefit Highlights */}
      <section className="py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 text-center mb-12">
            3 reasons for getting the newsletter
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Exclusive Early Access</h3>
              <p className="text-gray-600">Get notified about openings before launch.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">All in One Place</h3>
              <p className="text-gray-600">Restaurants, shops, and events curated for you.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Stay Ahead of the Crowd</h3>
              <p className="text-gray-600">Skip the FOMO and always know what's next.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Authority/Trust Section */}
      <section className="py-12 bg-gradient-to-r from-teal-50 to-blue-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl p-8 shadow-lg border-l-4 border-teal-500">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <TrendingUp className="w-8 h-8 text-teal-600" />
              </div>
              <div>
                <p className="text-lg text-gray-700 leading-relaxed">
                  <strong>Did you know?</strong> In 2023, over 5.4 million new businesses launched in the U.S. 
                  Thousands open every month in cities just like yours. NextUpNearMe is your insider's guide to staying ahead of that wave.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Second CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">
              Join thousands of locals discovering what's next in their city.
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              Get exclusive access to new openings, events, and local business insights delivered monthly.
            </p>
            <a href="#signup">
              <Button 
                size="lg" 
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200"
                data-testid="button-secondary-cta"
              >
                <Mail className="w-5 h-5 mr-2" />
                Get My Free Monthly Digest
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Closing/Reassurance Line */}
      <section className="py-8 bg-gradient-to-r from-teal-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-lg text-white font-medium flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5" />
            Discover what's opening next. Stay connected. Be first. That's the power of NextUpNearMe.
          </p>
        </div>
      </section>

      {/* Newsletter Signup Form */}
      <section className="py-16 bg-white" id="signup">
        <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="shadow-2xl border-0">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <Mail className="w-6 h-6 text-teal-600" />
                Get Your Free Monthly Updates
              </CardTitle>
              <CardDescription className="text-lg text-gray-600">
                Join thousands who discover new businesses first
              </CardDescription>
            </CardHeader>
            
            <CardContent className="p-6 sm:p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name *</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="John Doe"
                            className="h-11"
                            data-testid="input-newsletter-name"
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
                        <FormLabel>Email Address *</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="john@example.com"
                            className="h-11"
                            data-testid="input-newsletter-email"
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
                        <FormLabel>Your City *</FormLabel>
                        <FormControl>
                          <CitySearchWrapper
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Enter your city..."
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
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white h-12 font-semibold shadow-lg"
                    style={{ 
                      backgroundColor: '#00BFA6',
                      color: '#FFFFFF',
                      border: 'none'
                    }}
                    disabled={subscribeMutation.isPending}
                    data-testid="button-newsletter-subscribe"
                  >
                    {subscribeMutation.isPending ? (
                      <>
                        <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                        Subscribing...
                      </>
                    ) : (
                      <>
                        <Mail className="w-5 h-5 mr-2" />
                        Get My Free Newsletter
                      </>
                    )}
                  </Button>
                  
                  <p className="text-xs text-gray-500 text-center">
                    By subscribing, you agree to receive our monthly newsletter. No spam, unsubscribe anytime.
                  </p>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              What You'll Get Every Month
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our free monthly newsletter is packed with valuable local insights
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <Card key={index} className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="mx-auto w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 mb-4">
                    {benefit.icon}
                  </div>
                  <CardTitle className="text-lg font-semibold">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Preview Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              See What's Inside Our Newsletter
            </h2>
            <p className="text-xl text-gray-600">
              Here's what you can expect in every monthly edition
            </p>
          </div>
          
          <Card className="shadow-xl border-0">
            <CardHeader className="bg-gradient-to-r from-teal-600 to-blue-600 text-white">
              <CardTitle className="text-2xl font-bold text-center">📧 January 2025 Digest</CardTitle>
              <CardDescription className="text-center text-teal-100">
                What's new and upcoming in your city
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    🏪 New Business Listings This Month
                  </h3>
                  <p className="text-gray-600 mb-4">5 exciting new businesses opening in your area</p>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-700">
                      • Artisan Coffee Roastery - Opening February 15th<br/>
                      • Luna Fitness Studio - Grand opening January 28th<br/>
                      • Farm-to-Table Bistro - Soft opening next week
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    🎉 New Events/Promotions
                  </h3>
                  <p className="text-gray-600 mb-4">Special events and grand opening celebrations</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    🎊 Just Opened
                  </h3>
                  <p className="text-gray-600 mb-4">Recently opened businesses worth checking out</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    ⭐ Business Spotlight
                  </h3>
                  <p className="text-gray-600">Featured local business of the month</p>
                </div>
              </div>
              
              <div className="text-center mt-8">
                <Link href="/newsletter/preview">
                  <Button variant="outline" className="border-teal-600 text-teal-600 hover:bg-teal-50">
                    View Full Newsletter Preview
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-16 bg-teal-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Join {newsletterStats?.subscriber_count?.toLocaleString() || '800'}+ Happy Subscribers
            </h2>
            <p className="text-xl text-gray-600">
              See what our community is saying about our free newsletter
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 mb-4 italic">"{testimonial.text}"</p>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-500">{testimonial.city}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 bg-gradient-to-r from-teal-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Discover What's Next?
          </h2>
          <p className="text-xl text-teal-100 mb-8">
            Join thousands of locals who never miss a new opening
          </p>
          <Button 
            onClick={() => document.getElementById('signup')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-white text-teal-600 hover:bg-gray-100 text-lg px-8 py-4 font-semibold"
          >
            Get My Free Newsletter
          </Button>
          <p className="text-sm text-teal-200 mt-4">
            Free forever • No spam • Unsubscribe anytime
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}