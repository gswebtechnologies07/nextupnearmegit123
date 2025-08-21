import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, ArrowDown } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import CitySearch from "@/components/ui/city-search";
import NewsletterModal from "@/components/ui/newsletter-modal";
import { HOME_PAGE_COPY } from "@shared/home-config";

export default function Hero() {
  const [searchLocation, setSearchLocation] = useState("");
  const [email, setEmail] = useState("");
  const [showNewsletterModal, setShowNewsletterModal] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleCitySelect = (city: { name: string; state: string; country: string }) => {
    console.log("Selected city:", city);
    
    // Check if city is launched 
    const launchedCities = ['austin', 'new york', 'brooklyn', 'manhattan', 'chicago', 'san francisco', 'miami', 'denver', 'atlanta'];
    const isLaunched = launchedCities.includes(city.name.toLowerCase());
    
    if (isLaunched) {
      // Navigate to city listings page
      const citySlug = city.name.toLowerCase().replace(/\s+/g, '-');
      setLocation(`/city/${citySlug}`);
    } else {
      // Store the searched city name for the coming soon page
      localStorage.setItem('searchedCityName', city.name);
      setLocation(`/coming-soon`);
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
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight px-4 sm:px-2" data-testid="hero-title">
            {HOME_PAGE_COPY.hero.title}
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 mb-6 sm:mb-8 max-w-3xl mx-auto px-4 sm:px-2 leading-relaxed" data-testid="hero-description">
            {HOME_PAGE_COPY.hero.subtitle}
          </p>
          
          {/* Smart City Search */}
          <div className="max-w-2xl mx-auto mb-6 sm:mb-8 px-4 sm:px-2" data-testid="hero-search-form">
            <CitySearch
              onCitySelect={handleCitySelect}
              placeholder={HOME_PAGE_COPY.hero.searchPlaceholder}
              buttonText="Search"
              className="w-full"
              noDefault={true}
            />
          </div>
          
          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4 sm:px-2" data-testid="hero-cta-buttons">
            <Button
              onClick={handleWeeklyDigest}
              className="bg-num-teal hover:bg-num-dark-teal text-white px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base lg:text-lg font-semibold rounded-xl w-full sm:w-auto max-w-xs sm:max-w-none"
              data-testid="button-weekly-digest"
            >
              {HOME_PAGE_COPY.hero.weeklyDigestButton}
            </Button>
            <Button
              variant="outline"
              onClick={scrollToHowItWorks}
              className="border-2 border-white text-white hover:bg-white hover:text-num-black px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base lg:text-lg font-semibold rounded-xl bg-transparent w-full sm:w-auto max-w-xs sm:max-w-none"
              data-testid="button-how-it-works"
            >
              <ArrowDown size={16} className="mr-1 sm:mr-2" />
              {HOME_PAGE_COPY.hero.learnMoreButton}
            </Button>
          </div>
        </div>
      </div>

      {/* Newsletter Modal */}
      <NewsletterModal
        open={showNewsletterModal}
        onOpenChange={setShowNewsletterModal}
        title="Get Free Monthly Updates"
        description="Never miss new businesses and events in your city. Get our monthly newsletter delivered to your inbox on the 1st of each month."
      />
    </section>
  );
}
