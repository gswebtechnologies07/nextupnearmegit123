import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Search, 
  Bell, 
  Building, 
  Calendar, 
  Star, 
  Users, 
  Megaphone, 
  TrendingUp,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Play,
  Heart,
  Share2,
  Mail,
  Clock,
  Crown,
  Sparkles
} from "lucide-react";
import { Link } from "wouter";
import ScrollToTop from "@/components/ui/scroll-to-top";

const STEPS_FOR_USERS = [
  {
    step: 1,
    icon: MapPin,
    title: "Enter Your City",
    description: "Start by entering your city or ZIP code to see what's opening near you.",
    details: "Our smart city detection helps you discover upcoming businesses and events in your specific area. We cover major cities with more launching regularly.",
    color: "bg-blue-100 text-blue-600"
  },
  {
    step: 2,
    icon: Search,
    title: "Browse & Discover",
    description: "Explore upcoming businesses by category, see what's featured, or check out recently opened spots.",
    details: "Filter by categories like Food & Dining, Retail, Health & Wellness, and more. View detailed business profiles with opening dates, special offers, and contact information.",
    color: "bg-green-100 text-green-600"
  },
  {
    step: 3,
    icon: Bell,
    title: "Get Notified",
    description: "Subscribe to our monthly digest to stay updated on new openings and events in your city.",
    details: "Receive curated updates every Friday featuring the latest businesses, upcoming events, grand opening specials, and community spotlights.",
    color: "bg-purple-100 text-purple-600"
  },
  {
    step: 4,
    icon: Heart,
    title: "Be Among the First",
    description: "Visit new businesses when they open and enjoy exclusive grand opening offers and experiences.",
    details: "Connect with your local business community, support new entrepreneurs, and discover unique experiences before they become popular.",
    color: "bg-red-100 text-red-600"
  }
];

const STEPS_FOR_BUSINESSES = [
  {
    step: 1,
    icon: Building,
    title: "List Your Business or Event",
    description: "Choose from our three listing tiers: Free, Enhanced ($9.99), or Featured ($29.99).",
    details: "One-time payment for all tiers. Free listings include basic information. Enhanced adds photos and detailed descriptions. Featured gets premium placement and extended visibility.",
    color: "bg-blue-100 text-blue-600"
  },
  {
    step: 2,
    icon: Calendar,
    title: "Set Your Opening Date",
    description: "Add your planned opening date and we'll help build excitement leading up to your launch.",
    details: "You can update your opening date anytime. We understand that construction delays and permit issues can affect timelines.",
    color: "bg-green-100 text-green-600"
  },
  {
    step: 3,
    icon: Megaphone,
    title: "Build Your Community",
    description: "Attract followers and subscribers before you open to create a loyal customer base.",
    details: "Share special offers, behind-the-scenes updates, and connect with potential customers who are excited about your opening.",
    color: "bg-purple-100 text-purple-600"
  },
  {
    step: 4,
    icon: TrendingUp,
    title: "Launch Successfully",
    description: "Open with a built-in audience and ongoing visibility throughout your listing period.",
    details: "All listings stay active according to your tier benefits. Featured listings are based on availability, not subscription. Track your listing performance through your dashboard.",
    color: "bg-orange-100 text-orange-600"
  }
];

const LISTING_TIERS = [
  {
    name: "Free",
    price: "$0",
    duration: "One-time payment",
    features: [
      "Basic business listing",
      "Generic business description", 
      "Opening date display",
      "Category placement",
      "Mobile-friendly profile"
    ],
    color: "border-gray-200",
    popular: false
  },
  {
    name: "Enhanced", 
    price: "$9.99",
    duration: "One-time payment",
    features: [
      "Everything in Free",
      "Your custom business description",
      "Social media links",
      "Special offers section", 
      "Monthly stats email",
      "All business/event information unblocked"
    ],
    color: "border-blue-300",
    popular: true
  },
  {
    name: "Featured",
    price: "$29.99",
    duration: "One-time payment",
    features: [
      "Everything in Enhanced",
      "Featured badge and placement",
      "Homepage spotlight",
      "Newsletter inclusion",
      "**Available based on subcategory availability**",
      "Advanced dashboard",
      "Add 2 additional photos (5 photos total)"
    ],
    color: "border-yellow-400",
    popular: false
  }
];

const SUCCESS_STORIES = [
  {
    business: "Austin Coffee Roasters",
    category: "Food & Dining",
    result: "Built 500+ followers before opening",
    quote: "NextUpNearMe helped us connect with coffee lovers in Austin before we even opened our doors. We had a line around the block on day one!"
  },
  {
    business: "Brooklyn Vintage Market",
    category: "Retail",
    result: "Featured placement drove 200% more visitors",
    quote: "The featured listing was worth every penny. We got so much visibility and ended up selling out of our grand opening specials."
  },
  {
    business: "Dallas Wellness Center",
    category: "Health & Wellness",
    result: "Pre-booked 80% of opening week appointments",
    quote: "Being able to share our story and services before opening helped us start with a full schedule of clients ready to experience our services."
  }
];

export default function HowItWorksFull() {
  const [activeTab, setActiveTab] = useState("users");

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Back Navigation */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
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
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-white/20 p-4 rounded-full">
              <Play size={48} />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="how-it-works-title">
            How NextUpNearMe Works
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto" data-testid="how-it-works-subtitle">
            Connecting communities with upcoming businesses and events. Whether you're discovering new places or launching your own business, we make it simple and effective.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/list-business">
              <Button className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-4 text-lg font-semibold shadow-lg" data-testid="button-list-business-cta">
                List Your Business
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/city/all">
              <Button className="bg-teal-500 text-white hover:bg-teal-400 border-2 border-white px-8 py-4 text-lg font-semibold shadow-lg" data-testid="button-browse-city-cta">
                Browse Your City
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Tab Navigation */}
      <section className="py-8 bg-gray-50 border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
              <TabsTrigger value="users" data-testid="tab-users">For Users</TabsTrigger>
              <TabsTrigger value="businesses" data-testid="tab-businesses">For Businesses</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsContent value="users" className="space-y-12">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="users-steps-title">
                  For Community Members
                </h2>
                <p className="text-xl text-slate-custom max-w-2xl mx-auto">
                  Discover and connect with upcoming businesses and events in your city
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {STEPS_FOR_USERS.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <Card key={index} className="border-2 hover:shadow-lg transition-shadow" data-testid={`user-step-${step.step}`}>
                      <CardHeader className="text-center">
                        <div className={`w-16 h-16 ${step.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                          <Icon size={32} />
                        </div>
                        <div className="flex items-center justify-center space-x-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            Step {step.step}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl text-dark-navy">{step.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-custom mb-3">{step.description}</p>
                        <p className="text-sm text-slate-400">{step.details}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="businesses" className="space-y-12">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="business-steps-title">
                  For Business Owners
                </h2>
                <p className="text-xl text-slate-custom max-w-2xl mx-auto">
                  Build excitement and community before your business opens
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {STEPS_FOR_BUSINESSES.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <Card key={index} className="border-2 hover:shadow-lg transition-shadow" data-testid={`business-step-${step.step}`}>
                      <CardHeader className="text-center">
                        <div className={`w-16 h-16 ${step.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                          <Icon size={32} />
                        </div>
                        <div className="flex items-center justify-center space-x-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            Step {step.step}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl text-dark-navy">{step.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-custom mb-3">{step.description}</p>
                        <p className="text-sm text-slate-400">{step.details}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Listing Tiers */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="listing-tiers-title">
              Choose Your Listing Tier
            </h2>
            <p className="text-xl text-slate-custom max-w-2xl mx-auto mb-2">
              One-time payment packages that best fit your business needs and budget
            </p>
            <p className="text-sm text-slate-400 max-w-2xl mx-auto">
              All listings active from posted date until 30 days after opening (events until event day)
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {LISTING_TIERS.map((tier, index) => (
              <Card 
                key={index} 
                className={`relative ${tier.color} ${tier.popular ? 'ring-2 ring-blue-500' : ''}`}
                data-testid={`tier-${tier.name.toLowerCase()}`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-blue-500 text-white">
                      <Star size={12} className="mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl text-dark-navy">{tier.name}</CardTitle>
                  <div className="text-3xl font-bold text-primary-blue">{tier.price}</div>
                  <CardDescription>{tier.duration}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {tier.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start space-x-2">
                        <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-slate-custom">
                          {feature.includes("Available based on subcategory availability") ? (
                            <strong>{feature.replace("**", "").replace("**", "")}</strong>
                          ) : (
                            feature
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <Link href="/list-business">
                      <Button 
                        className={`w-full ${tier.popular ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                        variant={tier.popular ? "default" : "outline"}
                        data-testid={`button-select-${tier.name.toLowerCase()}`}
                      >
                        Choose {tier.name}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Listing Duration Information */}
          <div className="max-w-4xl mx-auto mt-12 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-center mb-4">
              <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <h3 className="text-xl font-semibold text-dark-navy">Listing Duration Policy</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Building className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium text-dark-navy mb-2">Businesses</h4>
                <p className="text-slate-custom">
                  Listed from submission date until <strong>30 days after your opening date</strong>
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium text-dark-navy mb-2">Events</h4>
                <p className="text-slate-custom">
                  Listed from submission date until <strong>the day after your event date</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-accent text-dark-navy">
              <Sparkles size={14} className="mr-1" />
              Success Stories
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="success-stories-title">
              Real Results from Real Businesses
            </h2>
            <p className="text-xl text-slate-custom max-w-2xl mx-auto">
              See how NextUpNearMe has helped businesses launch successfully and build lasting communities
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {SUCCESS_STORIES.map((story, index) => (
              <Card key={index} className="bg-white border-2 hover:shadow-lg transition-shadow" data-testid={`success-story-${index}`}>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-lg text-dark-navy">{story.business}</CardTitle>
                    <Badge variant="outline" className="text-xs">{story.category}</Badge>
                  </div>
                  <div className="text-green-600 font-semibold text-sm">{story.result}</div>
                </CardHeader>
                <CardContent>
                  <blockquote className="text-slate-custom italic">
                    "{story.quote}"
                  </blockquote>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-blue text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="cta-title">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of businesses and community members who are already part of the NextUpNearMe network
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/list-business">
              <Button className="bg-white text-primary-blue hover:bg-gray-100" data-testid="button-final-list-business">
                <Building size={20} className="mr-2" />
                List Your Business
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-primary-blue" data-testid="button-browse-listings">
                <Search size={20} className="mr-2" />
                Browse Listings
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
}