import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, ArrowDown } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import CitySearch from "@/components/ui/city-search";
import NewsletterModal from "@/components/ui/newsletter-modal";

export default function Hero() {
  const [searchLocation, setSearchLocation] = useState("");
  const [email, setEmail] = useState("");
  const [showNewsletterModal, setShowNewsletterModal] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleCitySelect = (city: { name: string; state: string; country: string }) => {
    console.log("Selected city:", city);
    
    // List of active cities (in real app, this would come from API)
    const activeCities = [
      'Austin, TX', 'Miami, FL', 'Denver, CO', 'Seattle, WA', 'Atlanta, GA',
      'Nashville, TN', 'Portland, OR', 'Charlotte, NC', 'Raleigh, NC'
    ];
    
    const cityKey = `${city.name}, ${city.state}`;
    
    if (activeCities.includes(cityKey)) {
      // Navigate to city search results
      setLocation(`/search?city=${encodeURIComponent(cityKey)}`);
    } else {
      // Navigate to coming soon page
      const citySlug = city.name.toLowerCase().replace(/\s+/g, '-');
      setLocation(`/city/${citySlug}/coming-soon`);
    }
  };

  const handleWeeklyDigest = () => {
    setShowNewsletterModal(true);
  };

  const scrollToHowItWorks = () => {
    const element = document.getElementById('how-it-works');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-16 lg:py-24" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-dark-navy mb-6" data-testid="hero-title">
            Find new businesses and events <span className="text-primary-blue">coming soon</span> near you
          </h1>
          <p className="text-xl text-slate-custom mb-8 max-w-3xl mx-auto" data-testid="hero-description">
            Be the first to discover new restaurants, shops, and events opening in your area. Get notified before they launch and never miss the next big thing in your city.
          </p>
          
          {/* Smart City Search */}
          <div className="max-w-2xl mx-auto mb-8" data-testid="hero-search-form">
            <CitySearch
              onCitySelect={handleCitySelect}
              placeholder="Enter ZIP Code or City (e.g., 10001 or Brooklyn)"
              buttonText="Search"
              className="w-full"
            />
          </div>
          
          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center" data-testid="hero-cta-buttons">
            <Button
              onClick={handleWeeklyDigest}
              className="bg-primary hover:bg-primary/90 text-white px-8 py-4 text-lg font-semibold rounded-xl"
              data-testid="button-weekly-digest"
            >
              Get Weekly Updates
            </Button>
            <Button
              variant="outline"
              onClick={scrollToHowItWorks}
              className="px-8 py-4 text-lg font-semibold rounded-xl border-2 border-gray-200 hover:border-primary"
              data-testid="button-learn-more"
            >
              <ArrowDown className="w-4 h-4 mr-2" />
              Learn How It Works
            </Button>
          </div>
        </div>
      </div>

      {/* Newsletter Modal */}
      <NewsletterModal
        open={showNewsletterModal}
        onOpenChange={setShowNewsletterModal}
        title="Get Weekly Updates"
        description="Never miss new businesses and events in your city. Get our weekly digest delivered to your inbox."
      />
    </section>
  );
}
