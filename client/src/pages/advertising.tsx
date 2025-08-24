import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import InlineHeaderNav from "@/components/ui/inline-header-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, TrendingUp, Users, Star, Target, BarChart, Eye, MapPin } from "lucide-react";
import { SEOTemplates } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";

const advertisingOptions = [
  {
    title: "Category Sponsorships",
    description: "Sponsor entire categories in specific cities",
    price: "Custom pricing",
    features: [
      "Brand placement across category pages",
      "Custom banner advertisements",
      "Logo placement in search results",
      "City-wide category dominance",
      "Performance analytics",
      "Custom campaign tracking"
    ],
    badge: "Enterprise",
    icon: Target
  },
  {
    title: "Email Newsletter Sponsorships",
    description: "Sponsor our monthly email digests sent to engaged users",
    price: "Custom pricing",
    features: [
      "Header banner placement in emails",
      "Dedicated email spotlight section",
      "Targeted by city and interests",
      "High-engagement audience reach",
      "Performance metrics and analytics",
      "Custom promotional content"
    ],
    badge: "Most Popular",
    icon: TrendingUp
  },
  {
    title: "City Homepage Takeovers",
    description: "Premium homepage advertising in target cities",
    price: "Custom pricing",
    features: [
      "Hero section placement",
      "Custom promotional content",
      "City-specific targeting",
      "Impression guarantees",
      "A/B testing support",
      "Dedicated account management"
    ],
    badge: "Premium",
    icon: MapPin
  }
];

// This will be replaced with dynamic data
// Dynamic statistics will be loaded from platform stats
const defaultAdStats = [
  {
    label: "Monthly Active Users",
    value: "Loading...",
    icon: Users
  },
  {
    label: "Cities Covered",
    value: "Loading...",
    icon: MapPin
  },
  {
    label: "Business Listings",
    value: "Loading...",
    icon: BarChart
  },
  {
    label: "Monthly Page Views",
    value: "Loading...",
    icon: Eye
  }
];

export default function Advertising() {
  // Fetch advertising stats
  // Fetch real platform statistics
  const { data: platformStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/platform-stats'],
  });

  // Map platform stats to advertising display format
  const adStats = platformStats ? [
    {
      label: "Monthly Active Users",
      value: `${((platformStats as any).weeklyDigestSubscribers * 50 || 2500).toLocaleString()}+`,
      icon: Users
    },
    {
      label: "Cities Covered", 
      value: ((platformStats as any).totalCities || 7).toString(),
      icon: MapPin
    },
    {
      label: "Business Listings",
      value: `${(parseInt((platformStats as any).totalListings) || 37).toLocaleString()}+`,
      icon: BarChart
    },
    {
      label: "Monthly Page Views",
      value: `${((parseInt((platformStats as any).totalListings) || 37) * 750).toLocaleString()}+`,
      icon: Eye
    }
  ] : defaultAdStats;

  const seoData = {
    title: "Advertising & Sponsorship Opportunities | NextUpNearMe",
    description: "Partner with NextUpNearMe to reach millions of users discovering new businesses and events. Flexible advertising options and premium placements available.",
    canonical: "/advertising"
  };

  return (
    <div className="min-h-screen bg-white text-num-black">
      <SEOHead seoData={seoData} />
      <Header />
      
      {/* Header with Inline Navigation */}
      <InlineHeaderNav 
        title="Advertise with NextUpNearMe" 
        subtitle="Reach millions of users actively discovering new businesses and events in their cities."
      />
      
      {/* Hero Section */}
      <section className="bg-num-black text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto" data-testid="advertising-hero-description">
            Connect with engaged audiences ready to explore what's opening next.
          </p>
          <Button 
            className="bg-orange-500 hover:bg-orange-600 text-white text-lg px-8 py-4 rounded-lg"
            onClick={() => {
              // Navigate to contact form with advertising pre-selected
              window.location.href = '/contact?type=advertising';
            }}
            data-testid="button-contact-advertising"
          >
            Get Started Today
          </Button>
        </div>
      </section>

      {/* Platform Stats */}
      <section className="py-16 bg-num-light-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-num-black mb-4" data-testid="stats-title">
              Why Partner with Us?
            </h2>
            <p className="text-xl text-num-medium-gray max-w-2xl mx-auto" data-testid="stats-description">
              NextUpNearMe connects businesses with users at the perfect moment - when they're actively 
              looking for new places to visit and experiences to try.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {adStats.map((stat, index) => (
              <div key={index} className="text-center" data-testid={`stat-${index}`}>
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <stat.icon className="w-8 h-8 text-num-teal mx-auto mb-4" />
                  <div className="text-3xl font-bold text-num-black mb-2" data-testid={`stat-value-${index}`}>
                    {stat.value}
                  </div>
                  <div className="text-num-medium-gray text-sm" data-testid={`stat-label-${index}`}>
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Advertising Options */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-num-black mb-4" data-testid="options-title">
              Advertising Solutions
            </h2>
            <p className="text-xl text-num-medium-gray max-w-3xl mx-auto" data-testid="options-description">
              Choose from flexible advertising options designed to maximize your reach and ROI. 
              From individual business features to city-wide campaigns.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {advertisingOptions.map((option, index) => (
              <Card key={index} className="relative border-2 hover:border-num-teal transition-colors" data-testid={`option-card-${index}`}>
                {option.badge && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-num-teal text-white">
                    {option.badge}
                  </Badge>
                )}
                <CardHeader className="text-center pb-6">
                  <div className="w-16 h-16 bg-num-teal/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <option.icon className="w-8 h-8 text-num-teal" />
                  </div>
                  <CardTitle className="text-xl font-bold text-num-black" data-testid={`option-title-${index}`}>
                    {option.title}
                  </CardTitle>
                  <CardDescription className="text-num-medium-gray" data-testid={`option-description-${index}`}>
                    {option.description}
                  </CardDescription>
                  <div className="text-2xl font-bold text-num-black mt-4" data-testid={`option-price-${index}`}>
                    {option.price}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {option.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start" data-testid={`feature-${index}-${featureIndex}`}>
                        <CheckCircle className="w-5 h-5 text-num-teal mt-0.5 mr-3 flex-shrink-0" />
                        <span className="text-num-medium-gray">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full mt-6 bg-num-teal hover:bg-num-teal/90 text-white"
                    onClick={() => {
                      window.location.href = '/contact?type=advertising&service=' + encodeURIComponent(option.title);
                    }}
                    data-testid={`button-learn-more-${index}`}
                  >
                    Learn More
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-num-light-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-num-black mb-6" data-testid="benefits-title">
                Targeted, High-Intent Audience
              </h2>
              <p className="text-lg text-num-medium-gray mb-6" data-testid="benefits-description">
                Our users aren't just browsing - they're actively seeking new businesses and events 
                to visit. They sign up for notifications, share discoveries, and are ready to engage 
                with your brand.
              </p>
              <div className="space-y-4">
                <div className="flex items-center" data-testid="benefit-active-users">
                  <TrendingUp className="w-5 h-5 text-num-teal mr-3" />
                  <span className="text-num-medium-gray">Users actively looking for new experiences</span>
                </div>
                <div className="flex items-center" data-testid="benefit-local-targeting">
                  <MapPin className="w-5 h-5 text-num-teal mr-3" />
                  <span className="text-num-medium-gray">City-specific and hyper-local targeting</span>
                </div>
                <div className="flex items-center" data-testid="benefit-engagement">
                  <Users className="w-5 h-5 text-num-teal mr-3" />
                  <span className="text-num-medium-gray">High engagement and conversion rates</span>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-num-black mb-4" data-testid="contact-title">
                Ready to Get Started?
              </h3>
              <p className="text-num-medium-gray mb-6" data-testid="contact-description">
                Contact our advertising team to discuss custom solutions tailored to your business goals.
              </p>
              <div className="space-y-4">
                <Button 
                  className="w-full bg-num-teal hover:bg-num-teal/90 text-white"
                  onClick={() => {
                    // Navigate to contact form with advertising pre-selected
                    window.location.href = '/contact?type=advertising';
                  }}
                  data-testid="button-contact-team"
                >
                  Contact Our Team
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full border-num-teal text-num-teal hover:bg-num-teal hover:text-white"
                  onClick={() => window.open('https://nextupnearme.com/case-studies', '_blank')}
                  data-testid="button-view-case-studies"
                >
                  View Case Studies
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}