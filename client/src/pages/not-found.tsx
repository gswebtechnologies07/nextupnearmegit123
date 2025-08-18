import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Home, Search, MapPin, ArrowLeft, HelpCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import CitySearch from "@/components/ui/city-search";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const [showSearch, setShowSearch] = useState(false);

  const handleCitySelect = (city: any) => {
    if (city.isActive) {
      setLocation(`/city/${city.name.toLowerCase()}`);
    } else {
      const citySlug = city.name.toLowerCase().replace(/\s+/g, '-');
      setLocation(`/city/${citySlug}/coming-soon`);
    }
  };

  const popularPages = [
    { name: "Austin, TX", path: "/city/austin", icon: "🏙️" },
    { name: "Denver, CO", path: "/city/denver", icon: "🏔️" },
    { name: "Portland, OR", path: "/city/portland", icon: "🌲" },
    { name: "Food & Drink", path: "/categories?category=food-drink", icon: "🍕" },
    { name: "Retail & Shopping", path: "/categories?category=retail", icon: "🛍️" },
    { name: "How It Works", path: "/how-it-works", icon: "❓" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-num-black text-white py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-6xl sm:text-8xl font-bold text-num-teal mb-6" data-testid="error-code">
            404
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" data-testid="error-title">
            Page Not Found
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-2xl mx-auto" data-testid="error-subtitle">
            Sorry, we couldn't find the page you're looking for. But don't worry - there are plenty of exciting businesses and events to discover!
          </p>
          
          {/* Quick Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/">
              <Button 
                className="bg-num-teal hover:bg-num-dark-teal text-white px-6 py-3 text-lg font-semibold"
                data-testid="button-home"
              >
                <Home size={20} className="mr-2" />
                Go Home
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => setShowSearch(!showSearch)}
              className="bg-white text-num-black hover:bg-gray-100 border-white px-6 py-3 text-lg font-semibold"
              data-testid="button-search"
            >
              <Search size={20} className="mr-2" />
              Search Cities
            </Button>
          </div>

          {/* City Search */}
          {showSearch && (
            <div className="mt-8 max-w-md mx-auto" data-testid="city-search-404">
              <CitySearch
                onCitySelect={handleCitySelect}
                placeholder="Search for your city..."
                buttonText="Go"
                className="w-full"
              />
            </div>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Popular Pages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="text-num-teal mr-2" size={24} />
                Popular Destinations
              </CardTitle>
              <CardDescription>
                Check out these popular cities and categories
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {popularPages.map((page, index) => (
                <Link key={index} href={page.path}>
                  <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group" data-testid={`popular-page-${index}`}>
                    <span className="text-2xl">{page.icon}</span>
                    <span className="font-medium group-hover:text-gray-800 transition-colors">
                      {page.name}
                    </span>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Help & Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <HelpCircle className="text-num-teal mr-2" size={24} />
                Need Help?
              </CardTitle>
              <CardDescription>
                Find answers or get in touch with our team
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Link href="/faq">
                  <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group" data-testid="link-faq">
                    <span className="text-2xl">❓</span>
                    <div>
                      <div className="font-medium group-hover:text-gray-800 transition-colors">
                        Frequently Asked Questions
                      </div>
                      <div className="text-sm text-gray-600">
                        Find quick answers to common questions
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/contact">
                  <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group" data-testid="link-contact">
                    <span className="text-2xl">💬</span>
                    <div>
                      <div className="font-medium group-hover:text-gray-800 transition-colors">
                        Contact Support
                      </div>
                      <div className="text-sm text-gray-600">
                        Get help from our team
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/list-business">
                  <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group" data-testid="link-list-business">
                    <span className="text-2xl">🏪</span>
                    <div>
                      <div className="font-medium group-hover:text-gray-800 transition-colors">
                        List Your Business
                      </div>
                      <div className="text-sm text-gray-600">
                        Add your upcoming business or event
                      </div>
                    </div>
                  </div>
                </Link>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-3">
                  Looking for something specific? Try browsing by category or search for your city.
                </p>
                <div className="flex space-x-2">
                  <Link href="/categories">
                    <Button variant="outline" size="sm" data-testid="button-categories">
                      Browse Categories
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button variant="outline" size="sm" data-testid="button-browse-cities">
                      Browse Cities
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16 p-8 bg-white rounded-2xl border border-gray-200">
          <h2 className="text-2xl font-bold text-num-black mb-4">
            Discover What's Coming to Your City
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            NextUpNearMe helps you find exciting new businesses and events before they open. Join thousands of locals who never miss the next big thing in their city.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button className="bg-num-teal hover:bg-num-dark-teal text-white px-8 py-3" data-testid="button-explore">
                Start Exploring
              </Button>
            </Link>
            <Link href="/how-it-works">
              <Button variant="outline" className="px-8 py-3" data-testid="button-learn-more-404">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}