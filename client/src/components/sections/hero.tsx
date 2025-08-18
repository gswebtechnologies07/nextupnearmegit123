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
    
    // Check if city is launched (Austin, New York, Brooklyn, Manhattan for now)
    const launchedCities = ['austin', 'new york', 'brooklyn', 'manhattan'];
    const isLaunched = launchedCities.includes(city.name.toLowerCase());
    
    if (isLaunched) {
      // Navigate to city listings page
      setLocation(`/city/${city.name.toLowerCase()}`);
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
    <section className="bg-num-black text-white py-12 sm:py-16 lg:py-24" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight" data-testid="hero-title">
            Find new businesses and events <span className="text-white">coming soon</span> near you
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-300 mb-6 sm:mb-8 max-w-3xl mx-auto px-2" data-testid="hero-description">
            Be the first to discover new restaurants, stores, and events opening in your area. Get notified before they launch and never miss the next big thing in your city.
          </p>
          
          {/* Smart City Search */}
          <div className="max-w-2xl mx-auto mb-6 sm:mb-8 px-2" data-testid="hero-search-form">
            <CitySearch
              onCitySelect={handleCitySelect}
              placeholder="Enter ZIP Code or City (e.g., 10001 or Brooklyn)"
              buttonText="Search"
              className="w-full"
            />
          </div>
          
          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-2" data-testid="hero-cta-buttons">
            <Button
              onClick={handleWeeklyDigest}
              className="bg-num-teal hover:bg-num-dark-teal text-white px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold rounded-xl w-full sm:w-auto"
              data-testid="button-weekly-digest"
            >
              Get Weekly Updates
            </Button>
            <Button
              variant="outline"
              onClick={scrollToHowItWorks}
              className="px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold rounded-xl border-2 border-num-black bg-white text-num-black hover:bg-num-black hover:text-white w-full sm:w-auto"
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
