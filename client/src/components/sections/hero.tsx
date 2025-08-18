import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Hero() {
  const [searchLocation, setSearchLocation] = useState("");
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchLocation.trim()) {
      toast({
        title: "Please enter a location",
        description: "Enter a city or ZIP code to search for upcoming businesses",
        variant: "destructive",
      });
      return;
    }
    
    // TODO: Implement search functionality
    toast({
      title: "Search coming soon!",
      description: `Searching for businesses in ${searchLocation}`,
    });
  };

  const handleWeeklyDigest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({
        title: "Please enter your email",
        description: "We need your email address to send you weekly updates",
        variant: "destructive",
      });
      return;
    }
    
    // TODO: Implement weekly digest signup
    toast({
      title: "Coming soon!",
      description: "Weekly digest signup will be available soon",
    });
  };

  return (
    <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-16 lg:py-24" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-dark-navy mb-6" data-testid="hero-title">
            Find new businesses and events <span className="text-primary-blue">coming soon</span> near you
          </h1>
          <p className="text-xl text-slate-custom mb-8 max-w-3xl mx-auto" data-testid="hero-description">
            Be the first to discover and try new restaurants, shops, services, and events opening in your city.
          </p>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8" data-testid="hero-search-form">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-slate-400" />
              </div>
              <Input
                type="text"
                placeholder="Enter city or ZIP to see what's next near you"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="w-full pl-12 pr-32 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-primary-blue focus:outline-none transition-colors"
                data-testid="input-search-location"
              />
              <Button
                type="submit"
                className="absolute right-2 top-2 bg-primary-blue hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                data-testid="button-search"
              >
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
            <p className="text-sm text-slate-400 mt-2">No spam. Unsubscribe anytime.</p>
          </form>
          
          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center" data-testid="hero-cta-buttons">
            <form onSubmit={handleWeeklyDigest} className="flex flex-col sm:flex-row gap-4">
              <Input
                type="email"
                placeholder="Enter your email for weekly updates"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary-blue"
                data-testid="input-email-digest"
              />
              <Button
                type="submit"
                className="bg-accent-lime hover:bg-green-400 text-dark-navy px-8 py-3 rounded-xl font-bold text-lg transition-colors whitespace-nowrap"
                data-testid="button-weekly-digest"
              >
                Get Weekly Digest
              </Button>
            </form>
            <Button
              variant="outline"
              className="border-2 border-primary-blue text-primary-blue hover:bg-primary-blue hover:text-white px-8 py-3 rounded-xl font-semibold transition-colors"
              data-testid="button-list-business"
            >
              List your business or event for free
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
