import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
}

export default function ShareStoryPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<TestimonialForm>({
    name: "",
    email: "",
    businessName: "",
    city: "",
    story: "",
    rating: 5,
    canContact: false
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
                      Business/Place Name
                    </label>
                    <Input
                      value={formData.businessName}
                      onChange={(e) => handleInputChange('businessName', e.target.value)}
                      placeholder="Name of business or place"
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
                    placeholder="Tell us about your experience with NextUpNearMe. How did it help you discover something new or grow your business? What made it special?"
                    rows={6}
                    data-testid="textarea-story"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Please share specific details about your experience. Stories should be at least 100 characters.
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

      <Footer />
      <ScrollToTop />
    </div>
  );
}