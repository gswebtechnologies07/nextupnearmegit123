import { useState } from "react";
import { useLocation, useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import SEOHead from "@/components/layout/seo-head";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Share2, Users, Building, Heart, MapPin, ArrowLeft, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ScrollToTop from "@/components/ui/scroll-to-top";
import { SEOTemplates, H1Templates } from "@/lib/seo";
// import CitySearch from "@/components/ui/city-search"; // Removed - using simple search instead

export default function CityComingSoonPage() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/city/:cityName/coming-soon");
  const cityName = params?.cityName || "Your City";
  const { toast } = useToast();

  // Format city name for display
  const displayCityName = cityName === 'your-city' ? 'Your City' : 
                         cityName ? cityName.replace('-', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 'Your City';

  // Generate SEO data
  const seoData = SEOTemplates.cityComingSoon(displayCityName);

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

  // Get city signup count
  const { data: cityStats } = useQuery({
    queryKey: ['/api/cities/stats', cityName],
    enabled: false // Using mock data for now
  });

  const signupCount = (cityStats as { signups?: number })?.signups || Math.floor(Math.random() * 300) + 50;

  // Email signup mutation
  const notifyMutation = useMutation({
    mutationFn: (data: { name: string; email: string; city: string }) =>
      apiRequest('/api/city-notify', 'POST', data),
    onSuccess: () => {
      toast({
        title: "Success!",
        description: `We'll notify you when NextUpNearMe launches in ${cityName}`,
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
    mutationFn: (data: { businessName: string; description: string; location: string; city: string }) =>
      apiRequest('/api/suggest-business', 'POST', data),
    onSuccess: () => {
      toast({
        title: "Thanks for the suggestion!",
        description: "We'll reach out to this business about joining our platform.",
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

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    notifyMutation.mutate({ name: name.trim(), email: email.trim(), city: cityName });
  };

  const handleSuggestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !businessDescription.trim()) return;
    suggestMutation.mutate({
      businessName: businessName.trim(),
      description: businessDescription.trim(),
      location: businessLocation.trim() || cityName,
      city: cityName
    });
  };

  const handleShare = (platform: string, isBusinessOwner: boolean = false) => {
    const url = window.location.href;
    const friendsText = `NextUpNearMe is coming to ${displayCityName}! Be the first to know about new businesses and events opening soon.`;
    const businessText = `Join NextUpNearMe in ${displayCityName}! List your upcoming business and connect with local customers before you even open.`;
    const text = isBusinessOwner ? businessText : friendsText;
    
    const shareUrls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      email: `mailto:?subject=${encodeURIComponent(`NextUpNearMe is coming to ${displayCityName}!`)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    };

    if (shareUrls[platform]) {
      if (platform === 'email') {
        window.location.href = shareUrls[platform];
      } else {
        window.open(shareUrls[platform], '_blank', 'width=600,height=400');
      }
    }
  };

  // Remove duplicate function and variable - already defined above

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <SEOHead seoData={seoData} />
      {/* Header - Arrow Only - positioned at top on mobile */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="relative flex items-center justify-center">
            <Button
              variant="ghost"
              onClick={() => setLocation('/')}
              className="absolute left-0 p-2 text-gray-600 hover:text-gray-800"
              data-testid="button-back-home"
            >
              <ArrowLeft size={20} />
            </Button>
            <div className="text-xl font-semibold text-gray-900">
              NextUpNearMe
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <MapPin size={16} className="mr-2" />
            Coming Soon to {displayCityName}
          </div>
          
          <h1 className="text-4xl lg:text-6xl font-bold text-dark-navy mb-6" data-testid="hero-title">
            {H1Templates.cityComingSoon(displayCityName)}
          </h1>
          
          <p className="text-xl text-slate-custom mb-8 max-w-3xl mx-auto" data-testid="hero-description">
            Get notified when new businesses and events launch in {displayCityName}. Be the first to discover what's opening near you.
          </p>

          {/* Social Proof */}
          <div className="inline-flex items-center bg-white rounded-full px-6 py-3 shadow-sm border mb-8">
            <Users size={20} className="text-primary mr-2" />
            <span className="font-medium text-gray-900">{signupCount} locals</span>
            <span className="text-gray-600 ml-1">have already signed up to be notified</span>
          </div>
        </div>

        {/* City Search Section */}
        <div className="mb-12">
          <Card className="border-2 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-center">
                <MapPin className="text-accent" size={24} />
                Search Other Cities
              </CardTitle>
              <CardDescription className="text-center">
                Looking for a different city? Search to explore available listings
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
                        console.log("⏳ Navigating to main coming soon page");
                        // Store the searched city name for the coming soon page
                        localStorage.setItem('searchedCityName', searchCityQuery);
                        setLocation(`/coming-soon`);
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
              <p className="text-sm text-gray-600 mt-2">
                Try: Austin, New York, Chicago, San Francisco (these cities have active listings)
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
                Meanwhile, explore cities with active listings
              </CardTitle>
              <CardDescription className="text-center">
                Check out new businesses and events opening in these cities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main CTAs */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Get Notified */}
          <Card className="border-2 border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="text-primary" size={24} />
                Get Notified First
              </CardTitle>
              <CardDescription>
                Be the first to know when NextUpNearMe launches in {displayCityName}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showNotifyForm ? (
                <Button 
                  onClick={() => setShowNotifyForm(true)}
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-get-notified"
                >
                  Join the Waitlist
                </Button>
              ) : (
                <form onSubmit={handleNotifySubmit} className="space-y-4">
                  <Input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    data-testid="input-notify-name"
                  />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    data-testid="input-notify-email"
                  />
                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={notifyMutation.isPending}
                      className="flex-1 bg-primary hover:bg-primary/90"
                      data-testid="button-submit-notify"
                    >
                      {notifyMutation.isPending ? "Signing up..." : "Notify Me"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setShowNotifyForm(false)}
                      data-testid="button-cancel-notify"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Suggest Business */}
          <Card className="border-2 border-accent/20 hover:border-accent/40 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="text-accent" size={24} />
                Suggest a Business
              </CardTitle>
              <CardDescription>
                Know a business opening soon in {displayCityName}? Let us know!
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showSuggestForm ? (
                <Button 
                  onClick={() => setShowSuggestForm(true)}
                  variant="outline"
                  className="w-full border-accent text-accent hover:bg-accent/10"
                  data-testid="button-suggest-business"
                >
                  Suggest a Business
                </Button>
              ) : (
                <form onSubmit={handleSuggestSubmit} className="space-y-4">
                  <Input
                    placeholder="Business name"
                    value={businessName}
                    onChange={(e) => setBusinesName(e.target.value)}
                    required
                    data-testid="input-business-name"
                  />
                  <Textarea
                    placeholder="What type of business is it? When are they opening?"
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                    required
                    data-testid="textarea-business-description"
                  />
                  <Input
                    placeholder="Location/Address (optional)"
                    value={businessLocation}
                    onChange={(e) => setBusinessLocation(e.target.value)}
                    data-testid="input-business-location"
                  />
                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={suggestMutation.isPending}
                      className="flex-1 bg-accent hover:bg-accent/90"
                      data-testid="button-submit-suggestion"
                    >
                      {suggestMutation.isPending ? "Submitting..." : "Submit Suggestion"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setShowSuggestForm(false)}
                      data-testid="button-cancel-suggestion"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Secondary CTAs */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Tell Local Businesses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="text-pink-500" size={24} />
                Tell Local Businesses
              </CardTitle>
              <CardDescription>
                Help spread the word to business owners in {displayCityName}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showBusinessOwnerShare ? (
                <Button 
                  onClick={() => setShowBusinessOwnerShare(true)}
                  variant="outline"
                  className="w-full"
                  data-testid="button-tell-businesses"
                >
                  Share with Business Owners
                </Button>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('facebook', true)}
                      data-testid="button-share-business-facebook"
                    >
                      Facebook
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('twitter', true)}
                      data-testid="button-share-business-twitter"
                    >
                      Twitter
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('email', true)}
                      data-testid="button-share-business-email"
                    >
                      Email
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('whatsapp', true)}
                      data-testid="button-share-business-whatsapp"
                    >
                      WhatsApp
                    </Button>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => setShowBusinessOwnerShare(false)}
                    className="w-full"
                    data-testid="button-close-business-share"
                  >
                    Close
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Share with Friends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="text-blue-500" size={24} />
                Share with Friends
              </CardTitle>
              <CardDescription>
                Help us bring NextUpNearMe to {displayCityName} faster
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showShareOptions ? (
                <Button 
                  onClick={() => setShowShareOptions(true)}
                  variant="outline"
                  className="w-full"
                  data-testid="button-share-page"
                >
                  Share This Page
                </Button>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('facebook')}
                      data-testid="button-share-facebook"
                    >
                      Facebook
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('twitter')}
                      data-testid="button-share-twitter"
                    >
                      Twitter
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('email')}
                      data-testid="button-share-email"
                    >
                      Email
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleShare('whatsapp')}
                      data-testid="button-share-whatsapp"
                    >
                      WhatsApp
                    </Button>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => setShowShareOptions(false)}
                    className="w-full"
                    data-testid="button-close-share"
                  >
                    Close
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Why Join Early */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle>Why Join Early?</CardTitle>
            <CardDescription>
              Be part of the founding community in {displayCityName}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="text-green-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h4 className="font-medium mb-1">Be the First to Know</h4>
                  <p className="text-sm text-gray-600">Get exclusive early access to new business openings and events</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="text-green-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h4 className="font-medium mb-1">Support Local</h4>
                  <p className="text-sm text-gray-600">Help local entrepreneurs and event organizers build their community</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="text-green-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h4 className="font-medium mb-1">Launch Exclusives</h4>
                  <p className="text-sm text-gray-600">Access to special features and promotions when we launch</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Owners CTA */}
        <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
          <CardContent className="text-center p-8">
            <h3 className="text-2xl font-bold text-dark-navy mb-4">
              Are You a Business Owner in {displayCityName}?
            </h3>
            <p className="text-slate-custom mb-6 max-w-2xl mx-auto">
              Get a head start by listing your upcoming business or event now. When we launch in {displayCityName}, 
              you'll be first in line to connect with eager locals.
            </p>
            <Button 
              onClick={() => setLocation('/list-business')}
              size="lg"
              className="bg-primary hover:bg-primary/90 px-8 py-3"
              data-testid="button-list-business-early"
            >
              <span className="sm:hidden">List Free</span>
              <span className="hidden sm:inline">List Your Business for Free</span>
            </Button>
          </CardContent>
        </Card>
      </div>
      <ScrollToTop />
    </div>
  );
}