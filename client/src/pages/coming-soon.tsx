import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import SEOHead from "@/components/layout/seo-head";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Share2, Users, Building, Heart, MapPin, ArrowLeft, CheckCircle, Mail, MessageCircle, Facebook, Twitter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ScrollToTop from "@/components/ui/scroll-to-top";
import { SEOTemplates, H1Templates } from "@/lib/seo";

export default function ComingSoonPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Get city from URL params if it exists
  const [cityName, setCityName] = useState("");
  
  useEffect(() => {
    // Check if we came from a city search - we can get this from localStorage or URL state
    const searchedCity = localStorage.getItem('searchedCityName');
    if (searchedCity) {
      setCityName(searchedCity);
      localStorage.removeItem('searchedCityName'); // Clean up
    }
  }, []);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinesName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessLocation, setBusinessLocation] = useState("");
  const [showNotifyForm, setShowNotifyForm] = useState(false);
  const [showSuggestForm, setShowSuggestForm] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [showBusinessOwnerShare, setShowBusinessOwnerShare] = useState(false);
  const [searchCityQuery, setSearchCityQuery] = useState("");

  // Generate SEO data
  const seoData = SEOTemplates.comingSoon();

  const signupCount = Math.floor(Math.random() * 500) + 250;

  // Email signup mutation
  const notifyMutation = useMutation({
    mutationFn: (data: { name: string; email: string; city: string }) =>
      apiRequest('/api/city-notify', 'POST', data),
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "We'll notify you when NextUpNearMe launches in your area",
      });
      setName("");
      setEmail("");
      setShowNotifyForm(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Business suggestion mutation
  const suggestMutation = useMutation({
    mutationFn: (data: { businessName: string; businessDescription: string; businessLocation: string }) =>
      apiRequest('/api/suggest-business', 'POST', data),
    onSuccess: () => {
      toast({
        title: "Thanks for the suggestion!",
        description: "We'll consider adding this business to our platform.",
      });
      setBusinesName("");
      setBusinessDescription("");
      setBusinessLocation("");
      setShowSuggestForm(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }
    notifyMutation.mutate({ name, email, city: "General" });
  };

  const handleSubmitSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !businessLocation.trim()) {
      toast({
        title: "Error",
        description: "Please fill in business name and location.",
        variant: "destructive",
      });
      return;
    }
    suggestMutation.mutate({ businessName, businessDescription, businessLocation });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <SEOHead seoData={seoData} />
      
      {/* Header with back to home */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            className="mr-4 p-2 text-gray-600 hover:text-gray-800"
            data-testid="button-back-home"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="text-xl font-semibold text-gray-900">NextUpNearMe</div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-dark-navy mb-6" data-testid="hero-title">
            {cityName ? `Coming Soon to ${cityName}!` : 'Coming Soon to Your City!'}
          </h1>
          <p className="text-xl text-slate-custom mb-8 max-w-3xl mx-auto" data-testid="hero-description">
            {cityName 
              ? `NextUpNearMe isn't available in ${cityName} yet, but we're expanding soon! Be the first to discover new businesses and events when we launch.`
              : 'NextUpNearMe is expanding to cities nationwide. Be the first to discover new businesses and events opening in your area.'
            }
          </p>

          {/* Social Proof */}
          <div className="inline-flex items-center bg-white rounded-full px-6 py-3 shadow-sm border mb-8">
            <Users size={20} className="text-primary mr-2" />
            <span className="font-medium text-gray-900">{signupCount} people</span>
            <span className="text-gray-600 ml-1">are already waiting for their city</span>
          </div>
        </div>

        {/* City Search Section */}
        <div className="mb-12">
          <Card className="border-2 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-center">
                <MapPin className="text-accent" size={24} />
                Search Available Cities
              </CardTitle>
              <CardDescription className="text-center">
                Check if NextUpNearMe is already available in your city
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 bg-blue-50 p-4 rounded border-2 border-blue-200">
                <Input
                  type="text"
                  placeholder="🔍 Type city name here: Austin, New York, etc."
                  value={searchCityQuery}
                  onChange={(e) => setSearchCityQuery(e.target.value)}
                  className="flex-1 bg-white"
                  data-testid="input-simple-city-search-NEW"
                />
                <Button 
                  onClick={() => {
                    console.log("🚀 NEW SIMPLE SEARCH clicked for:", searchCityQuery);
                    if (searchCityQuery.trim()) {
                      console.log("🔍 Searching for city:", searchCityQuery);
                      const citySlug = searchCityQuery.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-');
                      const liveCities = ['austin', 'chicago', 'new-york', 'san-francisco', 'miami', 'denver'];
                      
                      console.log("🎯 Generated citySlug:", citySlug);
                      console.log("📍 Is live city?", liveCities.includes(citySlug));
                      
                      if (liveCities.includes(citySlug)) {
                        console.log("✅ Navigating to LIVE city:", `/city/${citySlug}`);
                        setLocation(`/city/${citySlug}`);
                      } else {
                        toast({
                          title: "Not available yet",
                          description: `NextUpNearMe isn't available in ${searchCityQuery} yet. Sign up below to be notified!`,
                        });
                      }
                    } else {
                      console.log("❌ No city entered");
                    }
                  }}
                  className="bg-accent hover:bg-accent/90 text-white font-bold"
                  data-testid="button-simple-city-search-NEW"
                >
                  🔍 GO
                </Button>
              </div>
              <p className="text-sm text-gray-600 mt-2 text-center">
                Available now: Austin, New York, Chicago, San Francisco, Miami, Denver
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Available Cities Section */}
        <div className="mb-12">
          <Card className="border-2 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-center">
                <MapPin className="text-accent" size={24} />
                Explore Available Cities
              </CardTitle>
              <CardDescription className="text-center">
                Check out new businesses and events opening in these cities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <Link href="/city/austin">
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white transition-all">
                    Austin
                  </Button>
                </Link>
                <Link href="/city/new-york">
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white transition-all">
                    New York
                  </Button>
                </Link>
                <Link href="/city/chicago">
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white transition-all">
                    Chicago
                  </Button>
                </Link>
                <Link href="/city/san-francisco">
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white transition-all">
                    San Francisco
                  </Button>
                </Link>
                <Link href="/city/miami">
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white transition-all">
                    Miami
                  </Button>
                </Link>
                <Link href="/city/denver">
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white transition-all">
                    Denver
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notification Signup */}
        <div className="mb-12">
          <Card className="border-2 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-center">
                <Bell className="text-accent" size={24} />
                Get Notified When We Launch
              </CardTitle>
              <CardDescription className="text-center">
                Be the first to know when NextUpNearMe becomes available in your city
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showNotifyForm ? (
                <div className="text-center">
                  <Button 
                    onClick={() => setShowNotifyForm(true)}
                    className="bg-accent hover:bg-accent/90 text-white px-8 py-3"
                    data-testid="button-show-notify-form"
                  >
                    <Bell className="mr-2" size={18} />
                    Notify Me When Available
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmitNotification} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      type="text"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      data-testid="input-notify-name"
                    />
                    <Input
                      type="email"
                      placeholder="Your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      data-testid="input-notify-email"
                    />
                  </div>
                  <div className="flex gap-3 justify-center">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowNotifyForm(false)}
                      data-testid="button-cancel-notify"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="bg-accent hover:bg-accent/90"
                      disabled={notifyMutation.isPending}
                      data-testid="button-submit-notify"
                    >
                      {notifyMutation.isPending ? "Signing up..." : "Get Notified"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Suggest Business */}
        <div className="mb-12">
          <Card className="border-2 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-center">
                <Building className="text-accent" size={24} />
                Suggest a Business for Your Area
              </CardTitle>
              <CardDescription className="text-center">
                Know of a business that should be featured? Let us know!
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showSuggestForm ? (
                <div className="text-center">
                  <Button 
                    onClick={() => setShowSuggestForm(true)}
                    variant="outline"
                    className="border-accent text-accent hover:bg-accent hover:text-white px-8 py-3"
                    data-testid="button-show-suggest-form"
                  >
                    <Building className="mr-2" size={18} />
                    Suggest a Business
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmitSuggestion} className="space-y-4">
                  <Input
                    type="text"
                    placeholder="Business name"
                    value={businessName}
                    onChange={(e) => setBusinesName(e.target.value)}
                    required
                    data-testid="input-business-name"
                  />
                  <Input
                    type="text"
                    placeholder="Business location (city, neighborhood)"
                    value={businessLocation}
                    onChange={(e) => setBusinessLocation(e.target.value)}
                    required
                    data-testid="input-business-location"
                  />
                  <Textarea
                    placeholder="Brief description (optional)"
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                    rows={3}
                    data-testid="textarea-business-description"
                  />
                  <div className="flex gap-3 justify-center">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowSuggestForm(false)}
                      data-testid="button-cancel-suggest"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="bg-accent hover:bg-accent/90"
                      disabled={suggestMutation.isPending}
                      data-testid="button-submit-suggest"
                    >
                      {suggestMutation.isPending ? "Submitting..." : "Submit Suggestion"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Share Section */}
        <div className="text-center mb-12">
          <Card className="border-2 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-center">
                <Heart className="text-accent" size={24} />
                Help Us Grow
              </CardTitle>
              <CardDescription className="text-center">
                Share NextUpNearMe with friends and local business owners
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
                <Button 
                  onClick={() => setShowShareOptions(!showShareOptions)}
                  variant="outline"
                  className="border-accent text-accent hover:bg-accent hover:text-white"
                  data-testid="button-share-friends"
                >
                  <Share2 className="mr-2" size={18} />
                  Share with Friends
                </Button>
                <Button 
                  onClick={() => setShowBusinessOwnerShare(!showBusinessOwnerShare)}
                  variant="outline"
                  className="border-accent text-accent hover:bg-accent hover:text-white"
                  data-testid="button-share-business-owners"
                >
                  <Building className="mr-2" size={18} />
                  Tell Business Owners
                </Button>
              </div>
              
              {showShareOptions && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-3">Share with Friends</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <Button
                      onClick={() => {
                        const message = "Check out NextUpNearMe - discover new businesses and events opening in your area before anyone else! Coming soon to more cities.";
                        const url = `mailto:?subject=Check out NextUpNearMe&body=${encodeURIComponent(message + ' https://nextupnearme.com')}`;
                        window.open(url);
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-email"
                    >
                      <Mail size={16} />
                      Email
                    </Button>
                    <Button
                      onClick={() => {
                        const message = "Check out NextUpNearMe - discover new businesses and events opening in your area before anyone else!";
                        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://nextupnearme.com')}&quote=${encodeURIComponent(message)}`;
                        window.open(url, '_blank', 'width=555,height=333');
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-facebook"
                    >
                      <Facebook size={16} />
                      Facebook
                    </Button>
                    <Button
                      onClick={() => {
                        const message = "Check out NextUpNearMe - discover new businesses and events opening in your area before anyone else!";
                        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent('https://nextupnearme.com')}`;
                        window.open(url, '_blank', 'width=555,height=333');
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-twitter"
                    >
                      <Twitter size={16} />
                      Twitter
                    </Button>
                    <Button
                      onClick={() => {
                        const message = "Check out NextUpNearMe - discover new businesses and events opening in your area before anyone else! https://nextupnearme.com";
                        const url = `sms:?body=${encodeURIComponent(message)}`;
                        window.open(url);
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-sms"
                    >
                      <MessageCircle size={16} />
                      Text
                    </Button>
                  </div>
                </div>
              )}
              
              {showBusinessOwnerShare && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-3">Share with Business Owners</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <Button
                      onClick={() => {
                        const message = "Launching a new business? Get pre-opening visibility with NextUpNearMe - the platform that helps locals discover what's opening before it opens!";
                        const url = `mailto:?subject=NextUpNearMe for Business Owners&body=${encodeURIComponent(message + ' https://nextupnearme.com')}`;
                        window.open(url);
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-business-email"
                    >
                      <Mail size={16} />
                      Email
                    </Button>
                    <Button
                      onClick={() => {
                        const message = "Launching a new business? Get pre-opening visibility with NextUpNearMe - the platform that helps locals discover what's opening before it opens!";
                        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://nextupnearme.com')}&quote=${encodeURIComponent(message)}`;
                        window.open(url, '_blank', 'width=555,height=333');
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-business-facebook"
                    >
                      <Facebook size={16} />
                      Facebook
                    </Button>
                    <Button
                      onClick={() => {
                        const message = "Launching a new business? Get pre-opening visibility with NextUpNearMe - the platform that helps locals discover what's opening before it opens!";
                        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent('https://nextupnearme.com')}`;
                        window.open(url, '_blank', 'width=555,height=333');
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-business-twitter"
                    >
                      <Twitter size={16} />
                      Twitter
                    </Button>
                    <Button
                      onClick={() => {
                        const message = "Launching a new business? Get pre-opening visibility with NextUpNearMe - the platform that helps locals discover what's opening before it opens! https://nextupnearme.com";
                        const url = `sms:?body=${encodeURIComponent(message)}`;
                        window.open(url);
                      }}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid="button-share-business-sms"
                    >
                      <MessageCircle size={16} />
                      Text
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
      <ScrollToTop />
    </div>
  );
}