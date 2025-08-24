import { Search, Bell, MapPin, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Link } from "wouter";

export default function HowItWorks() {
  const [, setLocation] = useLocation();

  return (
    <section id="how-it-works" className="py-12 sm:py-16" data-testid="how-it-works-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-num-black mb-3 sm:mb-4 px-2" data-testid="how-it-works-title">
            How NextUpNearMe Works
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-num-medium-gray max-w-3xl mx-auto px-2" data-testid="how-it-works-subtitle">
            Discover and connect with new businesses before they open their doors
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-start mb-12 sm:mb-16">
          {/* For Locals */}
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-num-black mb-4 sm:mb-6" data-testid="locals-title">
              For Locals & Community Members
            </h3>
            <div className="space-y-4 sm:space-y-6">
              <div className="flex items-start space-x-3 sm:space-x-4" data-testid="step-search">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-num-teal/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Search className="text-num-teal" size={18} />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-semibold text-num-black mb-1 sm:mb-2">1. Search Your City</h4>
                  <p className="text-num-medium-gray text-sm sm:text-base">Enter your city or ZIP code to discover what's coming to your neighborhood.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 sm:space-x-4" data-testid="step-discover">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-num-teal/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="text-num-teal" size={18} />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-semibold text-num-black mb-1 sm:mb-2">2. Discover New Places</h4>
                  <p className="text-num-medium-gray text-sm sm:text-base">Browse upcoming restaurants, stores, services, and events opening near you.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 sm:space-x-4" data-testid="step-follow">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-num-teal/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bell className="text-gray-600" size={16} />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-semibold text-num-black mb-1 sm:mb-2">3. Get Notified</h4>
                  <p className="text-num-medium-gray text-sm sm:text-base">Subscribe to monthly updates and be the first to know when they open.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 sm:space-x-4" data-testid="step-experience">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-num-teal/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Star className="text-num-teal" size={18} />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-semibold text-num-black mb-1 sm:mb-2">4. Be First to Experience</h4>
                  <p className="text-num-medium-gray text-sm sm:text-base">Enjoy grand opening specials and become part of the early community.</p>
                </div>
              </div>
            </div>
          </div>

          {/* For Business Owners */}
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-num-black mb-4 sm:mb-6" data-testid="business-owners-title">
              For Business Owners & Entrepreneurs
            </h3>
            <div className="space-y-4 sm:space-y-6">
              <div className="flex items-start space-x-4" data-testid="step-list">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-accent font-bold text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-dark-navy mb-2">1. List Your Business</h4>
                  <p className="text-slate-custom">Create a free listing for your upcoming business, relocation, or expansion.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4" data-testid="step-build-community">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-accent font-bold text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-dark-navy mb-2">2. Build Your Community</h4>
                  <p className="text-slate-custom">Connect with potential customers and gather followers before you open.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4" data-testid="step-generate-buzz">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-accent font-bold text-lg">3</span>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-dark-navy mb-2">3. Generate Buzz</h4>
                  <p className="text-slate-custom">Share updates, special offers, and opening day details with your audience.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4" data-testid="step-launch-strong">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-accent font-bold text-lg">4</span>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-dark-navy mb-2">4. Launch Strong</h4>
                  <p className="text-slate-custom">Open your doors with a built-in customer base and community support.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-white rounded-2xl p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-dark-navy mb-4" data-testid="cta-title">
            Ready to Get Started?
          </h3>
          <p className="text-slate-custom mb-6">
            Join thousands of locals discovering what's next in their city
          </p>
          <div className="space-y-4">
            <Link href="/how-it-works">
              <Button 
                variant="outline" 
                className="inline-flex items-center space-x-2 mb-4"
                data-testid="button-view-more-how-it-works"
              >
                <span>Learn More About How It Works</span>
                <ArrowRight size={16} />
              </Button>
            </Link>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => setLocation('/search')}
                className="bg-primary hover:bg-primary/90 text-white px-8 py-3 text-lg font-semibold"
                data-testid="button-browse-businesses"
              >
                Browse Upcoming Businesses and Events
              </Button>
              <Button 
                variant="outline"
                onClick={() => setLocation('/list-business')}
                className="px-8 py-3 text-lg font-semibold border-2"
                data-testid="button-list-your-business"
              >
                List Your Business or Event
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}