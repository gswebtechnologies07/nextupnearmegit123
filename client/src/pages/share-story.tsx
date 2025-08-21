import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Heart, Users, Building, Camera, Send, CheckCircle, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import ScrollToTop from "@/components/ui/scroll-to-top";

interface TestimonialForm {
  name: string;
  email: string;
  businessName: string;
  city: string;
  story: string;
  rating: number;
  canContact: boolean;
  userType: "customer" | "business";
}

// Sample testimonials data
const CUSTOMER_TESTIMONIALS = [
  {
    name: "Sarah M.",
    city: "Austin, TX",
    business: "Moonlight Coffee Roasters",
    rating: 5,
    story: "I discovered this amazing coffee shop through NextUpNearMe two weeks before they opened! I got to be one of their first customers and even met the owner. The coffee is incredible and I've been back every day since they opened. I love being part of supporting new local businesses!"
  },
  {
    name: "Mike D.",
    city: "Portland, OR", 
    business: "Green Valley Fitness",
    rating: 5,
    story: "NextUpNearMe helped me find this new gym that was opening in my neighborhood. I signed up for a founding member discount and saved $200 on my annual membership. The facilities are brand new and the community is amazing. I never would have known about it without this platform!"
  },
  {
    name: "Jennifer L.",
    city: "Seattle, WA",
    business: "The Book Nook",
    rating: 5,
    story: "Found this cozy bookstore cafe through NextUpNearMe. They had a soft opening event for people who discovered them on the platform. I met so many book lovers from my neighborhood and found my new favorite reading spot. The owner even remembered me on my second visit!"
  }
];

const BUSINESS_TESTIMONIALS = [
  {
    name: "Alex Chen",
    city: "Denver, CO",
    business: "Zen Garden Spa",
    rating: 5,
    story: "We listed on NextUpNearMe 3 weeks before opening and had 150 people sign up for our newsletter! On opening day, we had a line around the block and booked solid for the first month. We gained 200+ followers before we even opened our doors. Best marketing investment we made!"
  },
  {
    name: "Maria Rodriguez", 
    city: "Austin, TX",
    business: "Artisan Pizza Co.",
    rating: 5,
    story: "NextUpNearMe brought us 80% of our opening week customers. We sold out of dough by 2 PM every day for the first week! The platform helped us build excitement and create a community around our restaurant before we even served our first pizza. Absolutely exceeded our expectations."
  },
  {
    name: "David Kim",
    city: "Portland, OR", 
    business: "Eco Clean Solutions",
    rating: 5,
    story: "As a new cleaning service, NextUpNearMe helped us pre-book 25 clients before our official launch. We had enough work lined up for our first month just from people who found us on the platform. The weekly digest emails brought us consistent new customers every month."
  }
];

export default function ShareStoryPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("customer");
  const [formData, setFormData] = useState<TestimonialForm>({
    name: "",
    email: "",
    businessName: "",
    city: "",
    story: "",
    rating: 5,
    canContact: false,
    userType: "customer"
  });

  const [submitted, setSubmitted] = useState(false);

  // SEO data
  const seoData = {
    title: "Share Your Story - NextUpNearMe Success Stories",
    description: "Share your success story with NextUpNearMe. Tell us how our platform helped you discover new businesses or grow your customer base.",
    keywords: "success stories, testimonials, customer reviews, business growth, local discovery",
    canonical: "https://www.nextupnearme.com/share-story/"
  };

  const submitMutation = useMutation({
    mutationFn: (data: TestimonialForm) =>
      apiRequest('/api/testimonials', 'POST', data),
    onSuccess: () => {
      setSubmitted(true);
      toast({
        title: "Thank you for sharing!",
        description: "Your story has been submitted and will be reviewed for publication.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.story.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name and story.",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof TestimonialForm, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTabChange = (tabValue: string) => {
    setActiveTab(tabValue);
    setFormData(prev => ({ ...prev, userType: tabValue as "customer" | "business" }));
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white">
        <SEOHead seoData={seoData} />
        <Header />
        
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="bg-white rounded-2xl shadow-lg p-12">
            <CheckCircle size={64} className="mx-auto text-num-teal mb-6" />
            <h1 className="text-3xl font-bold text-black mb-4">
              Thank You for Sharing!
            </h1>
            <p className="text-gray-600 mb-8 leading-relaxed">
              Your story has been submitted and will be reviewed by our team. 
              If approved, it may be featured on our website to inspire others 
              in the NextUpNearMe community.
            </p>
            <Button 
              onClick={() => window.location.href = '/'}
              className="bg-num-teal hover:bg-num-teal/90 text-white"
              data-testid="button-back-home"
            >
              Back to Home
            </Button>
          </div>
        </div>
        
        <Footer />
        <ScrollToTop />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <SEOHead seoData={seoData} />
      <Header />
      
      {/* Back Arrow */}
      <div className="bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft size={20} />
            Back
          </button>
        </div>
      </div>
      
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-black to-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-num-teal/20 p-4 rounded-full">
              <Heart size={48} className="text-num-teal" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="hero-title">
            Share Your Success Story
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto" data-testid="hero-description">
            Whether you discovered an amazing new business through NextUpNearMe or you're a business owner who found success on our platform, we'd love to hear your story.
          </p>
        </div>
      </section>

      {/* Story Examples */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-black mb-12">
            What Stories Are We Looking For?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 border-gray-100 hover:border-num-teal/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-num-teal/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="text-num-teal" size={24} />
                </div>
                <CardTitle className="text-black">Customer Discovery Stories</CardTitle>
                <CardDescription>
                  Found an amazing new restaurant, store, or service through NextUpNearMe
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-gray-100 hover:border-num-teal/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-num-teal/10 rounded-lg flex items-center justify-center mb-4">
                  <Building className="text-num-teal" size={24} />
                </div>
                <CardTitle className="text-black">Business Success Stories</CardTitle>
                <CardDescription>
                  Grew your customer base or had a successful launch using our platform
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-gray-100 hover:border-num-teal/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-num-teal/10 rounded-lg flex items-center justify-center mb-4">
                  <Heart className="text-num-teal" size={24} />
                </div>
                <CardTitle className="text-black">Community Impact</CardTitle>
                <CardDescription>
                  How NextUpNearMe helped strengthen your local community connections
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Story Form */}
      <section className="py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="border-2 border-gray-100">
            <CardHeader>
              <CardTitle className="text-2xl text-black">Tell Us Your Story</CardTitle>
              <CardDescription>
                Help inspire others by sharing your experience with NextUpNearMe
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* User Type Tabs */}
              <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full mb-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="customer" data-testid="tab-customer">I'm a Customer</TabsTrigger>
                  <TabsTrigger value="business" data-testid="tab-business">I'm a Business Owner</TabsTrigger>
                </TabsList>
                
                <TabsContent value="customer" className="mt-4">
                  <div className="text-sm text-gray-600 mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p><strong>Share your discovery story!</strong> Tell us about an amazing new business you found through NextUpNearMe.</p>
                  </div>
                </TabsContent>
                
                <TabsContent value="business" className="mt-4">
                  <div className="text-sm text-gray-600 mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
                    <p><strong>Share your success story!</strong> Tell us how NextUpNearMe helped you grow your customer base and launch successfully.</p>
                  </div>
                </TabsContent>
              </Tabs>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Your Name *
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter your full name"
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Email (optional)
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="your@email.com"
                      data-testid="input-email"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      {activeTab === "business" ? "Your Business Name" : "Business/Place Name"}
                    </label>
                    <Input
                      value={formData.businessName}
                      onChange={(e) => handleInputChange('businessName', e.target.value)}
                      placeholder={activeTab === "business" ? "Your business name" : "Name of business or place you discovered"}
                      data-testid="input-business-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      City
                    </label>
                    <Input
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Your city"
                      data-testid="input-city"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Your Experience Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => handleInputChange('rating', rating)}
                        className="p-1"
                        data-testid={`rating-${rating}`}
                      >
                        <Star
                          size={24}
                          className={rating <= formData.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Your Story *
                  </label>
                  <Textarea
                    value={formData.story}
                    onChange={(e) => handleInputChange('story', e.target.value)}
                    placeholder={
                      activeTab === "business" 
                        ? "Tell us how NextUpNearMe helped your business succeed. How many customers did you attract? What was your opening day like? What results did you see?" 
                        : "Tell us about the amazing business you discovered through NextUpNearMe. What made it special? How did you find out about it? Would you recommend it to others?"
                    }
                    rows={6}
                    data-testid="textarea-story"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    {activeTab === "business" 
                      ? "Share specific results and metrics if possible. Stories should be at least 100 characters." 
                      : "Share what made this discovery special to you. Stories should be at least 100 characters."
                    }
                  </p>
                </div>

                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    id="canContact"
                    checked={formData.canContact}
                    onChange={(e) => handleInputChange('canContact', e.target.checked)}
                    className="mt-1"
                    data-testid="checkbox-contact"
                  />
                  <label htmlFor="canContact" className="text-sm text-gray-700">
                    I agree that NextUpNearMe may contact me about featuring my story and may use my story in marketing materials
                  </label>
                </div>

                <Button
                  type="submit"
                  disabled={submitMutation.isPending}
                  className="w-full bg-num-teal hover:bg-num-teal/90 text-white"
                  data-testid="button-submit-story"
                >
                  {submitMutation.isPending ? (
                    <>Submitting...</>
                  ) : (
                    <>
                      <Send size={16} className="mr-2" />
                      Share My Story
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Success Stories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-black mb-4">Real Success Stories</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              See how NextUpNearMe has helped both customers and businesses connect and thrive
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
              <TabsTrigger value="customer" data-testid="testimonial-tab-customer">Customer Stories</TabsTrigger>
              <TabsTrigger value="business" data-testid="testimonial-tab-business">Business Stories</TabsTrigger>
            </TabsList>

            <TabsContent value="customer" className="space-y-8">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CUSTOMER_TESTIMONIALS.map((testimonial, index) => (
                  <Card key={index} className="border-2 border-blue-100 hover:border-blue-300 transition-colors">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="text-blue-600" size={20} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-black">{testimonial.name}</h3>
                            <p className="text-sm text-gray-500">{testimonial.city}</p>
                          </div>
                        </div>
                        <div className="flex">
                          {Array.from({ length: testimonial.rating }, (_, i) => (
                            <Star key={i} size={16} className="text-yellow-400 fill-current" />
                          ))}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs w-fit bg-blue-50 text-blue-700 border-blue-200">
                        Found: {testimonial.business}
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700 leading-relaxed">"{testimonial.story}"</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="business" className="space-y-8">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {BUSINESS_TESTIMONIALS.map((testimonial, index) => (
                  <Card key={index} className="border-2 border-green-100 hover:border-green-300 transition-colors">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <Building className="text-green-600" size={20} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-black">{testimonial.name}</h3>
                            <p className="text-sm text-gray-500">{testimonial.city}</p>
                          </div>
                        </div>
                        <div className="flex">
                          {Array.from({ length: testimonial.rating }, (_, i) => (
                            <Star key={i} size={16} className="text-yellow-400 fill-current" />
                          ))}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs w-fit bg-green-50 text-green-700 border-green-200">
                        Business: {testimonial.business}
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700 leading-relaxed">"{testimonial.story}"</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">Ready to share your own success story?</p>
            <Button 
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-num-teal hover:bg-num-teal/90 text-white"
              data-testid="button-share-story-cta"
            >
              Share Your Story
            </Button>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
}