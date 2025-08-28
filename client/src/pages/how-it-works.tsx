import { useEffect, useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  MapPin, 
  Bell, 
  Star, 
  Users, 
  Calendar,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Play,
  Target,
  TrendingUp,
  Heart,
  Share2
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

const FEATURES = [
  {
    icon: <Search className="w-6 h-6" />,
    title: "Smart City Search",
    description: "Our intelligent search system helps you discover upcoming businesses in your city or any location you're interested in exploring."
  },
  {
    icon: <Bell className="w-6 h-6" />,
    title: "Get Notified First",
    description: "Set up alerts for specific businesses, categories, or neighborhoods and be the first to know when they open."
  },
  {
    icon: <Star className="w-6 h-6" />,
    title: "Featured Listings",
    description: "Discover premium businesses with enhanced profiles, photos, and detailed information about their upcoming launch."
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Community Driven",
    description: "Connect with other locals who share your interests and build excitement around new openings together."
  }
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Search Your City",
    description: "Enter your city or ZIP code to browse our growing list of supported locations. We cover major metropolitan areas and are constantly expanding.",
    icon: <MapPin className="w-8 h-8 text-primary" />,
    color: "bg-blue-50 border-blue-200"
  },
  {
    step: "02",
    title: "Discover What's Coming",
    description: "Browse upcoming businesses by category - from restaurants and retail to fitness centers and entertainment venues.",
    icon: <Search className="w-8 h-8 text-primary" />,
    color: "bg-green-50 border-green-200"
  },
  {
    step: "03",
    title: "Follow & Get Notified",
    description: "Follow businesses you're excited about and receive notifications when they announce opening dates, special events, or early access.",
    icon: <Bell className="w-8 h-8 text-primary" />,
    color: "bg-purple-50 border-purple-200"
  },
  {
    step: "04",
    title: "Be First in Line",
    description: "Get exclusive access to soft openings, grand opening events, and special promotions before the general public.",
    icon: <Star className="w-8 h-8 text-primary" />,
    color: "bg-orange-50 border-orange-200"
  }
];

const BUSINESS_BENEFITS = [
  {
    title: "Build Buzz Before Opening",
    description: "Generate excitement and awareness in your community months before you open your doors.",
    icon: <TrendingUp className="w-6 h-6 text-primary" />
  },
  {
    title: "Connect with Future Customers",
    description: "Engage directly with people who are already interested in what you're bringing to the neighborhood.",
    icon: <Heart className="w-6 h-6 text-primary" />
  },
  {
    title: "Gather Valuable Feedback",
    description: "Use community input to refine your concept, menu, services, or offerings before launch.",
    icon: <Users className="w-6 h-6 text-primary" />
  },
  {
    title: "Plan Your Grand Opening",
    description: "Build a list of interested customers for targeted marketing and grand opening event planning.",
    icon: <Calendar className="w-6 h-6 text-primary" />
  }
];

const getTiers = (pricingData: any) => [
  {
    name: "Free Listing",
    price: "Free",
    description: "Perfect for getting started",
    features: [
      "Basic business information",
      "Opening timeframe",
      "Contact details",
      "Category placement",
      "Basic analytics"
    ],
    cta: "Get Started",
    popular: false
  },
  {
    name: "Enhanced Listing",
    price: pricingData.tier2.price,
    description: "Boost your visibility",
    features: [
      "Everything in Free",
      "Photo gallery (up to 10 photos)",
      "Detailed business description",
      "Social media integration",
      "Priority in category results",
      "Email notifications to followers"
    ],
    cta: "Upgrade Now",
    popular: true
  },
  {
    name: "Featured Listing",
    price: pricingData.tier3.price,
    description: "Maximum exposure",
    features: [
      "Everything in Enhanced",
      "Homepage featured placement",
      "Premium badge and highlighting",
      "Advanced analytics dashboard",
      "Direct messaging with followers",
      "Press release distribution",
      "Social media promotion"
    ],
    cta: "Go Featured",
    popular: false
  }
];

export default function HowItWorks() {
  const [, setLocation] = useLocation();
  const [pricingData, setPricingData] = useState({
    tier2: { name: 'Enhanced', price: '$12.99' },
    tier3: { name: 'Featured', price: '$29.99' }
  });

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const response = await fetch('/api/admin/pricing-config');
        const configs = await response.json();
        
        const tier2Config = configs.find((config: any) => config.tier === 'tier2');
        const tier3Config = configs.find((config: any) => config.tier === 'tier3');
        
        setPricingData({
          tier2: {
            name: tier2Config?.name || 'Enhanced',
            price: tier2Config ? `$${(tier2Config.price / 100).toFixed(2)}` : '$12.99'
          },
          tier3: {
            name: tier3Config?.name || 'Featured', 
            price: tier3Config ? `$${(tier3Config.price / 100).toFixed(2)}` : '$29.99'
          }
        });
      } catch (error) {
        console.log('Failed to fetch pricing:', error);
      }
    };
    
    fetchPricing();
  }, []);
  
  // Fetch platform stats
  const { data: platformStats } = useQuery({
    queryKey: ['/api/admin/platform-stats'],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: false
  });

  // Format stats for display with fallbacks
  const formatNumber = (num: number | undefined) => (num || 0).toLocaleString();
  const stats = {
    featuredBusinesses: formatNumber(platformStats?.featuredBusinesses || 2847),
    totalCities: formatNumber(platformStats?.totalCities || 156),
    monthlySubscribers: formatNumber(platformStats?.monthlySubscribers || 43291)
  };

  // SEO Meta Tags
  useEffect(() => {
    document.title = "How NextUpNearMe Works - Discover Upcoming Businesses & Events";
    
    // Meta description
    const metaDescription = document.querySelector('meta[name="description"]') || document.createElement('meta');
    metaDescription.setAttribute('name', 'description');
    metaDescription.setAttribute('content', 'Learn how NextUpNearMe helps you discover upcoming businesses and events in your city before anyone else. Connect with future favorites and be part of your community\'s growth story.');
    if (!document.querySelector('meta[name="description"]')) {
      document.head.appendChild(metaDescription);
    }

    // Keywords
    const metaKeywords = document.querySelector('meta[name="keywords"]') || document.createElement('meta');
    metaKeywords.setAttribute('name', 'keywords');
    metaKeywords.setAttribute('content', 'local businesses, upcoming openings, community discovery, business notifications, city events, new restaurants, local search, business alerts');
    if (!document.querySelector('meta[name="keywords"]')) {
      document.head.appendChild(metaKeywords);
    }

    // Open Graph tags
    const ogTitle = document.querySelector('meta[property="og:title"]') || document.createElement('meta');
    ogTitle.setAttribute('property', 'og:title');
    ogTitle.setAttribute('content', 'How NextUpNearMe Works - Discover What\'s Coming to Your City');
    if (!document.querySelector('meta[property="og:title"]')) {
      document.head.appendChild(ogTitle);
    }

    const ogDescription = document.querySelector('meta[property="og:description"]') || document.createElement('meta');
    ogDescription.setAttribute('property', 'og:description');
    ogDescription.setAttribute('content', 'Join thousands who use NextUpNearMe to discover upcoming businesses and events. Get notified first about new openings in your neighborhood.');
    if (!document.querySelector('meta[property="og:description"]')) {
      document.head.appendChild(ogDescription);
    }

    const ogType = document.querySelector('meta[property="og:type"]') || document.createElement('meta');
    ogType.setAttribute('property', 'og:type');
    ogType.setAttribute('content', 'website');
    if (!document.querySelector('meta[property="og:type"]')) {
      document.head.appendChild(ogType);
    }

    // Twitter Card tags
    const twitterCard = document.querySelector('meta[name="twitter:card"]') || document.createElement('meta');
    twitterCard.setAttribute('name', 'twitter:card');
    twitterCard.setAttribute('content', 'summary_large_image');
    if (!document.querySelector('meta[name="twitter:card"]')) {
      document.head.appendChild(twitterCard);
    }

    const twitterTitle = document.querySelector('meta[name="twitter:title"]') || document.createElement('meta');
    twitterTitle.setAttribute('name', 'twitter:title');
    twitterTitle.setAttribute('content', 'How NextUpNearMe Works - Your Local Discovery Guide');
    if (!document.querySelector('meta[name="twitter:title"]')) {
      document.head.appendChild(twitterTitle);
    }

    const twitterDescription = document.querySelector('meta[name="twitter:description"]') || document.createElement('meta');
    twitterDescription.setAttribute('name', 'twitter:description');
    twitterDescription.setAttribute('content', 'Discover upcoming businesses and events in your city. Be the first to know about new openings, soft launches, and community events.');
    if (!document.querySelector('meta[name="twitter:description"]')) {
      document.head.appendChild(twitterDescription);
    }

    // Schema.org structured data
    const schemaScript = document.querySelector('script[type="application/ld+json"]') || document.createElement('script');
    schemaScript.setAttribute('type', 'application/ld+json');
    schemaScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "How NextUpNearMe Works",
      "description": "Learn how NextUpNearMe helps you discover upcoming businesses and events in your city before anyone else.",
      "url": "https://nextupnearme.com/how-it-works",
      "mainEntity": {
        "@type": "HowTo",
        "name": "How to Use NextUpNearMe",
        "description": "Complete guide to discovering upcoming businesses and events in your city",
        "step": [
          {
            "@type": "HowToStep",
            "name": "Search Your City",
            "text": "Enter your city or ZIP code to browse our growing list of supported locations."
          },
          {
            "@type": "HowToStep", 
            "name": "Discover What's Coming",
            "text": "Browse upcoming businesses by category - from restaurants to entertainment venues."
          },
          {
            "@type": "HowToStep",
            "name": "Follow & Get Notified", 
            "text": "Follow businesses you're excited about and receive notifications when they open."
          },
          {
            "@type": "HowToStep",
            "name": "Be First in Line",
            "text": "Get exclusive access to soft openings and grand opening events."
          }
        ]
      }
    });
    if (!document.querySelector('script[type="application/ld+json"]')) {
      document.head.appendChild(schemaScript);
    }
  }, []);

  const handleGetStarted = () => {
    setLocation('/signup');
  };

  const handleListBusiness = () => {
    setLocation('/list-business');
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Back Navigation */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={handleGoBack}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors group"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>
      </div>
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center mb-8">
              <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Play className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              How NextUpNearMe Works
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 leading-relaxed">
              Connecting communities with upcoming businesses and events. Whether you're discovering new places or launching your own business, 
              we make it simple and effective.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={handleListBusiness}
                className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-4 text-lg font-semibold shadow-lg"
                data-testid="button-list-business-hero"
              >
                List Your Business
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                size="lg" 
                onClick={handleGetStarted}
                className="bg-teal-500 text-white hover:bg-teal-400 border-2 border-white px-8 py-4 text-lg font-semibold shadow-lg"
                data-testid="button-get-started-hero"
              >
                Get Started Free
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Video Sections - Placeholders for YouTube videos */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4">
              See NextUpNearMe in Action
            </h2>
            <p className="text-xl text-slate-custom max-w-3xl mx-auto">
              Watch how easy it is to discover and follow upcoming businesses in your area
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Video 1 Placeholder */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative bg-gradient-to-br from-primary/20 to-primary/10 h-64 flex items-center justify-center">
                  <div className="text-center">
                    <Play className="w-16 h-16 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-dark-navy mb-2">
                      For Local Explorers
                    </h3>
                    <p className="text-slate-custom px-4">
                      Learn how to discover and follow exciting new businesses coming to your neighborhood
                    </p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-sm text-slate-500 text-center">
                    YouTube video will be embedded here
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Video 2 Placeholder */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative bg-gradient-to-br from-accent/20 to-accent/10 h-64 flex items-center justify-center">
                  <div className="text-center">
                    <Play className="w-16 h-16 text-accent mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-dark-navy mb-2">
                      For Business Owners
                    </h3>
                    <p className="text-slate-custom px-4">
                      Discover how to build anticipation and connect with future customers before opening
                    </p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-sm text-slate-500 text-center">
                    YouTube video will be embedded here
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4">
              Four Simple Steps to Stay Ahead
            </h2>
            <p className="text-xl text-slate-custom max-w-3xl mx-auto">
              Join thousands of locals who use NextUpNearMe to discover what's coming to their city first
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <Card key={index} className={`${step.color} border-2 hover:shadow-lg transition-shadow`}>
                <CardContent className="p-6 text-center">
                  <div className="mb-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm mb-4">
                      {step.icon}
                    </div>
                    <Badge variant="outline" className="text-xs font-medium">
                      STEP {step.step}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-dark-navy mb-3">
                    {step.title}
                  </h3>
                  <p className="text-slate-custom text-sm leading-relaxed">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4">
              Why Choose NextUpNearMe?
            </h2>
            <p className="text-xl text-slate-custom max-w-3xl mx-auto">
              We make it simple to stay connected with your community's growth and discover new favorites before they open
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {FEATURES.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg bg-white hover:shadow-xl transition-shadow">
                <CardContent className="p-8">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        {feature.icon}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-dark-navy mb-3">
                        {feature.title}
                      </h3>
                      <p className="text-slate-custom leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Business Benefits */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4">
              Perfect for Business Owners Too
            </h2>
            <p className="text-xl text-slate-custom max-w-3xl mx-auto">
              Build community excitement and customer relationships before you even open your doors
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto mb-12">
            {BUSINESS_BENEFITS.map((benefit, index) => (
              <div key={index} className="flex items-start space-x-4 p-6 bg-gray-50 rounded-2xl">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    {benefit.icon}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-dark-navy mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-slate-custom">
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Button 
              size="lg"
              onClick={handleListBusiness}
              className="bg-num-teal hover:bg-num-dark-teal text-white px-8 py-4 text-lg"
              data-testid="button-list-business-section"
            >
              List Your Business
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4">
              Choose Your Plan
            </h2>
            <p className="text-xl text-slate-custom max-w-3xl mx-auto">
              Whether you're exploring your city or promoting your business, we have the perfect plan for you
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {getTiers(pricingData).map((tier, index) => (
              <Card 
                key={index} 
                className={`relative ${tier.popular ? 'border-primary border-2 shadow-xl scale-105' : 'border-gray-200'} hover:shadow-lg transition-all`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-white px-4 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-4">
                  <CardTitle className="text-2xl font-bold text-dark-navy">
                    {tier.name}
                  </CardTitle>
                  <div className="mt-2">
                    <span className="text-4xl font-bold text-primary">{tier.price}</span>
                  </div>
                  <p className="text-slate-custom mt-2">{tier.description}</p>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3 mb-6">
                    {tier.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-slate-custom">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${tier.popular ? 'bg-primary hover:bg-primary/90 text-white' : 'variant-outline'}`}
                    onClick={tier.name === 'Free Listing' ? handleGetStarted : handleListBusiness}
                    data-testid={`button-${tier.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {tier.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Join Our Growing Community
            </h2>
            <p className="text-xl text-primary-light max-w-3xl mx-auto">
              Thousands of locals and business owners trust NextUpNearMe to stay connected with their community
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">{stats.featuredBusinesses}</div>
              <p className="text-primary-light">Featured Listings</p>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">{stats.totalCities}</div>
              <p className="text-primary-light">Cities Covered</p>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">{stats.totalListings}</div>
              <p className="text-primary-light">Total Listings</p>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">98%</div>
              <p className="text-primary-light">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-6">
            Ready to Discover What's Next?
          </h2>
          <p className="text-xl text-slate-custom mb-8 max-w-2xl mx-auto">
            Join NextUpNearMe today and never miss another exciting opening in your city. 
            It's free to start and takes less than a minute.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={handleGetStarted}
              className="bg-num-teal hover:bg-num-dark-teal text-white px-8 py-4 text-lg"
              data-testid="button-get-started-final"
            >
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={handleListBusiness}
              className="border-2 px-8 py-4 text-lg"
              data-testid="button-list-business-final"
            >
              List Your Business
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}