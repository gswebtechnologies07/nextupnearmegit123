import { useState } from "react";
import { Link } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { PageSEO } from "@/components/seo/PageSEO";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Rocket, 
  Target, 
  Bell, 
  Star, 
  TrendingUp, 
  Users, 
  MapPin, 
  Calendar, 
  CheckCircle, 
  ArrowRight, 
  Building, 
  Crown, 
  Mail,
  Shield,
  Clock,
  Zap,
  Heart,
  Share2,
  Eye,
  ExternalLink
} from "lucide-react";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";

interface AdminStats {
  totalListings: number;
  liveListings: number;
  featuredListings: number;
  totalCities: number;
}

interface NewsletterStats {
  subscriber_count: number;
  send_frequency: string;
  spam_promise: string;
}

export default function BusinessLanding() {
  // Get stats for social proof
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // Get newsletter stats for subscriber count
  const { data: newsletterStats } = useQuery<NewsletterStats>({
    queryKey: ['/api/newsletter-stats'],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  return (
    <div className="min-h-screen bg-white text-num-black">
      <PageSEO 
        title="Get Customers Before You Open - List Your Business | NextUpNearMe"
        description="Showcase your new business to thousands of locals before you open. Build buzz, collect fans, and open to a crowd. List your business for free on NextUpNearMe."
        keywords="business listing, new business promotion, opening soon, business marketing, local customers, pre-launch buzz"
        canonical="https://www.nextupnearme.com/business-landing"
      />
      
      {/* Simplified Header for Business Landing */}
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
            
            {/* List for Free Button */}
            <Link href="/list-business">
              <Button 
                className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-2 rounded-lg"
                data-testid="button-list-for-free-header"
              >
                List for Free
              </Button>
            </Link>
          </div>
        </div>
      </header>
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-50 to-blue-50 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
              👉 Get Customers Before You<br />
              <span className="bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">Even Open Your Doors</span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto">
              Don't wait until launch day. NextUpNearMe helps you showcase your new business to thousands of locals searching for what's coming soon in your city. Build buzz, collect fans, and open to a crowd — all for free.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link href="/list-business?from=business-landing">
                <Button 
                  size="lg" 
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200"
                  data-testid="button-list-business-primary"
                >
                  <Building className="w-5 h-5 mr-2" />
                  List Your Business Free Today
                </Button>
              </Link>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 font-semibold text-lg px-8 py-4 rounded-xl"
                data-testid="button-see-how-it-works"
                onClick={() => {
                  document.getElementById('how-it-works')?.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                  });
                }}
              >
                See How It Works
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Proof & Social Validation Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-8">
              Join the Growing Community of Smart Business Owners
            </h2>
            
            {/* Stat Highlights */}
            {stats && newsletterStats ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-teal-600 mb-2">
                    {stats.totalListings.toLocaleString()}+
                  </div>
                  <div className="text-gray-600">New businesses listed already</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-blue-600 mb-2">
                    {newsletterStats.subscriber_count.toLocaleString()}+
                  </div>
                  <div className="text-gray-600">Customers subscribed for local updates</div>
                </div>
                <div className="text-center col-span-2 lg:col-span-1">
                  <div className="text-3xl lg:text-4xl font-bold text-green-600 mb-2">
                    {stats.totalCities}+
                  </div>
                  <div className="text-gray-600">Cities and growing fast</div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-teal-600 mb-2 animate-pulse">
                    Loading...
                  </div>
                  <div className="text-gray-600">New businesses listed already</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-blue-600 mb-2 animate-pulse">
                    Loading...
                  </div>
                  <div className="text-gray-600">Customers subscribed for local updates</div>
                </div>
                <div className="text-center col-span-2 lg:col-span-1">
                  <div className="text-3xl lg:text-4xl font-bold text-green-600 mb-2 animate-pulse">
                    Loading...
                  </div>
                  <div className="text-gray-600">Cities and growing fast</div>
                </div>
              </div>
            )}
          </div>

          {/* What Your Customers Will See */}
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">
              What Your Customers Will See
            </h3>
            <Card className="shadow-xl border-0 overflow-hidden">
              {/* Header with business info */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-teal-100 rounded-lg flex items-center justify-center">
                      <Building className="w-8 h-8 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">Luna Artisan Coffee</h3>
                      <p className="text-sm text-gray-600 mb-2">Opening February 15, 2025</p>
                      <div className="flex items-center gap-3">
                        <FaFacebook className="w-4 h-4 text-blue-600 cursor-pointer hover:text-blue-700" />
                        <FaInstagram className="w-4 h-4 text-pink-600 cursor-pointer hover:text-pink-700" />
                        <FaTwitter className="w-4 h-4 text-blue-400 cursor-pointer hover:text-blue-500" />
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-teal-100 text-teal-800 border-teal-200">
                    Featured
                  </Badge>
                </div>
              </div>
              
              {/* Image Gallery */}
              <div className="p-4 border-b bg-white">
                <p className="text-sm text-gray-600 mb-3">Photos</p>
                <div className="flex gap-2 overflow-x-auto">
                  <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                    <Building className="w-6 h-6 text-amber-600" />
                  </div>
                  <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-purple-100 to-violet-100 rounded-lg flex items-center justify-center">
                    <Star className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-rose-100 to-pink-100 rounded-lg flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-rose-600" />
                  </div>
                </div>
              </div>
              
              {/* Business Description */}
              <CardContent className="p-6">
                <p className="text-gray-700 mb-6 leading-relaxed">
                  Locally sourced, small-batch coffee roasted in-house with a focus on sustainability and community connection. We're bringing artisanal coffee culture to the heart of Portland with ethically sourced beans, handcrafted pastries, and a cozy atmosphere perfect for work or relaxation.
                </p>
                
                {/* Location with Map Preview */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-5 h-5 text-red-500" />
                      <span className="font-medium">432 Main Street, Portland, OR 97205</span>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View Map
                    </Button>
                  </div>
                  <div className="w-full h-32 bg-gradient-to-br from-green-200 via-blue-200 to-green-300 rounded-md flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-8 h-8 text-red-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 font-medium">Interactive Map Location</p>
                    </div>
                  </div>
                </div>
                
                {/* Action Icons */}
                <div className="flex items-center justify-center gap-6 pt-4 border-t">
                  <div className="flex flex-col items-center gap-2 cursor-pointer hover:text-red-500 transition-colors">
                    <div className="w-10 h-10 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center">
                      <Heart className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-gray-600">Save</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 cursor-pointer hover:text-blue-500 transition-colors">
                    <div className="w-10 h-10 bg-blue-100 hover:bg-blue-200 rounded-full flex items-center justify-center">
                      <Share2 className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-gray-600">Share</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 cursor-pointer hover:text-teal-500 transition-colors">
                    <div className="w-10 h-10 bg-teal-100 hover:bg-teal-200 rounded-full flex items-center justify-center">
                      <Bell className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-gray-600">Follow</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Why List With Us Section */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Why Businesses Choose NextUpNearMe
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-rocket-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Rocket className="w-8 h-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">🚀 Get Seen Early</h3>
                <p className="text-gray-600">Customers discover you weeks or months before your grand opening.</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">🎯 Targeted Local Exposure</h3>
                <p className="text-gray-600">Appear in searches by city, zip code, and category.</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">💌 Customer Alerts</h3>
                <p className="text-gray-600">Locals hit "Notify Me" and get reminded when you open.</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">⭐ Build Credibility</h3>
                <p className="text-gray-600">Appear alongside other upcoming businesses and events.</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">📈 Upsell Options</h3>
                <p className="text-gray-600">Boost visibility with Enhanced (Tier 2) or Featured (Tier 3) listings.</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 md:col-span-2 lg:col-span-1">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-teal-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">👥 Monthly Reach</h3>
                <p className="text-gray-600">Featured in our monthly newsletter to 800+ subscribers.</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Link href="/list-business?from=business-landing">
              <Button size="lg" className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-8 py-3">
                Start Free — Upgrade Anytime
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-white" id="how-it-works">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">Three simple steps to get customers before you open</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-teal-600">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">List Your Business</h3>
              <p className="text-gray-600">Takes just minutes. Name, opening date, type, and location.</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-blue-600">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Reach Locals Instantly</h3>
              <p className="text-gray-600">Your profile goes live for people searching in your city.</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-green-600">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Open Strong</h3>
              <p className="text-gray-600">Customers already know your name, your offer, and your launch date.</p>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link href="/list-business?from=business-landing">
              <Button size="lg" className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-8 py-3">
                <Building className="w-5 h-5 mr-2" />
                List My Business in Minutes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Tier Upsell Teaser */}
      <section className="py-16 bg-gradient-to-r from-teal-50 to-blue-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Want Even More Visibility?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 border-gray-200 shadow-lg">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building className="w-6 h-6 text-gray-600" />
                </div>
                <CardTitle className="text-xl text-gray-900">Tier 1 (Free)</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-4">Basic listing, shown in city & category.</p>
                <Badge variant="secondary" className="bg-gray-100 text-gray-700">Free Forever</Badge>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-300 shadow-lg transform scale-105">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl text-gray-900">Tier 2 (Enhanced)</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-4">Weekly email spotlight + extra visibility.</p>
                <Badge className="bg-blue-100 text-blue-800">Most Popular</Badge>
              </CardContent>
            </Card>

            <Card className="border-2 border-yellow-300 shadow-lg">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Crown className="w-6 h-6 text-yellow-600" />
                </div>
                <CardTitle className="text-xl text-gray-900">Tier 3 (Featured)</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-4">Top placement in your category + launch-day citywide shoutout.</p>
                <Badge className="bg-yellow-100 text-yellow-800">Premium</Badge>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Link href="/list-business?from=business-landing">
              <Button size="lg" className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-8 py-3">
                <Crown className="w-5 h-5 mr-2" />
                Claim Your Spot Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust & Security Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-8">
              Why You Can Trust NextUpNearMe
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                <p className="text-gray-700">Your listing is reviewed to ensure quality.</p>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                <p className="text-gray-700">No contracts, cancel anytime.</p>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                <p className="text-gray-700">Spam-free, customer-first experience.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call-To-Action */}
      <section className="py-16 bg-gradient-to-r from-teal-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Don't Open to an Empty Room.<br />
            Open With a Crowd.
          </h2>
          <p className="text-xl text-teal-100 mb-8">
            Join hundreds of smart business owners who built buzz before their grand opening.
          </p>
          <Link href="/list-business?from=business-landing">
            <Button 
              size="lg" 
              className="bg-white text-teal-600 hover:bg-gray-100 font-bold text-lg px-8 py-4 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200"
              data-testid="button-final-cta"
            >
              <Building className="w-5 h-5 mr-2" />
              List Your Business for Free Today
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}