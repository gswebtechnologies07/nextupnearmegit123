
import { useLocation } from "wouter";
import CitySearch from "@/components/ui/city-search";
import { HOME_PAGE_COPY } from "@shared/home-config";
import NewsletterPopup from "@/components/shared/newsletter-popup";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

export default function Hero() {
  const [, setLocation] = useLocation();

  const handleCitySelect = (city: { name: string; state: string; country: string }) => {
    console.log("Selected city:", city);
    
    // Check if city is launched 
    const launchedCities = ['austin', 'new york', 'brooklyn', 'manhattan', 'chicago', 'san francisco', 'miami', 'denver', 'atlanta', 'nashville', 'portland', 'cincinnati'];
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
          
          {/* Newsletter Signup CTA */}
          <div className="px-4 sm:px-2">
            <NewsletterPopup variant="homepage">
              <Button
                className="bg-num-teal hover:bg-teal-600 text-white px-6 py-3 text-sm sm:text-base font-medium rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl"
                data-testid="hero-newsletter-button"
              >
                <Mail className="w-4 h-4 mr-2" />
                Get Monthly Updates
              </Button>
            </NewsletterPopup>
            <p className="text-gray-400 text-xs sm:text-sm mt-2">
              Stay in the loop about new businesses and events in your city
            </p>
          </div>

        </div>
      </div>


    </section>
  );
}
