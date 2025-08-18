import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Building, Calendar, Star } from "lucide-react";
import { useLocation } from "wouter";

export default function ListBusiness() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-white text-slate-custom">
      <Header />
      
      {/* Back Button */}
      <div className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            className="flex items-center space-x-2 text-slate-custom hover:text-primary"
            data-testid="button-back-home"
          >
            <ArrowLeft size={20} />
            <span>Back to Home</span>
          </Button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-dark-navy mb-6" data-testid="list-business-title">
            List Your Business or Event
          </h1>
          <p className="text-xl text-slate-custom mb-8" data-testid="list-business-subtitle">
            Get discovered before you open. Build excitement and gather followers for your upcoming business or event.
          </p>
          <Button 
            className="bg-primary hover:bg-primary/90 text-white px-8 py-4 text-lg font-semibold rounded-xl"
            data-testid="button-start-listing"
          >
            Start Your Free Listing
          </Button>
        </div>
      </section>

      {/* Listing Types */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy text-center mb-12" data-testid="listing-types-title">
            Choose Your Listing Type
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Business Listing */}
            <div className="bg-white border-2 border-gray-200 rounded-xl p-8 hover:border-primary/50 transition-colors">
              <div className="text-center">
                <Building className="mx-auto text-primary mb-4" size={48} />
                <h3 className="text-2xl font-bold text-dark-navy mb-4">Business Listing</h3>
                <p className="text-slate-custom mb-6">
                  New business, relocation, or expansion? Let locals know about your upcoming opening.
                </p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>• Restaurant, retail, services</li>
                  <li>• Grand openings & relocations</li>
                  <li>• Business expansions</li>
                  <li>• Franchise locations</li>
                </ul>
                <Button 
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-list-business"
                >
                  List Business
                </Button>
              </div>
            </div>
            
            {/* Event Listing */}
            <div className="bg-white border-2 border-gray-200 rounded-xl p-8 hover:border-primary/50 transition-colors">
              <div className="text-center">
                <Calendar className="mx-auto text-primary mb-4" size={48} />
                <h3 className="text-2xl font-bold text-dark-navy mb-4">Event Listing</h3>
                <p className="text-slate-custom mb-6">
                  Promote your upcoming event, festival, or special promotion to the community.
                </p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>• Community events & festivals</li>
                  <li>• Grand opening celebrations</li>
                  <li>• Special promotions</li>
                  <li>• Pop-up experiences</li>
                </ul>
                <Button 
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-list-event"
                >
                  List Event
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy text-center mb-12" data-testid="pricing-title">
            Choose Your Visibility Level
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Tier */}
            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="text-center">
                <h3 className="text-xl font-bold text-dark-navy mb-2">Basic Listing</h3>
                <div className="text-3xl font-bold text-dark-navy mb-4">FREE</div>
                <p className="text-slate-custom mb-6">Perfect for getting started</p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>✓ Basic listing information</li>
                  <li>✓ Opening date & location</li>
                  <li>✓ Contact details</li>
                  <li>✓ Search visibility</li>
                </ul>
                <Button 
                  variant="outline"
                  className="w-full"
                  data-testid="button-free-listing"
                >
                  Get Started Free
                </Button>
              </div>
            </div>
            
            {/* Tier 2 */}
            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="text-center">
                <h3 className="text-xl font-bold text-dark-navy mb-2">Enhanced Listing</h3>
                <div className="text-3xl font-bold text-primary mb-4">$9.99</div>
                <p className="text-slate-custom mb-6">Stand out from the crowd</p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>✓ Everything in Basic</li>
                  <li>✓ Multiple photos</li>
                  <li>✓ Detailed description</li>
                  <li>✓ Special offers section</li>
                  <li>✓ Higher search ranking</li>
                </ul>
                <Button 
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-enhanced-listing"
                >
                  Choose Enhanced
                </Button>
              </div>
            </div>
            
            {/* Tier 3 */}
            <div className="bg-primary/5 rounded-xl p-8 border-2 border-primary relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-primary text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center">
                  <Star size={16} className="mr-1" />
                  Most Popular
                </div>
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-dark-navy mb-2">Featured Listing</h3>
                <div className="text-3xl font-bold text-primary mb-4">$29.99</div>
                <p className="text-slate-custom mb-6">Maximum visibility & features</p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>✓ Everything in Enhanced</li>
                  <li>✓ Featured badge</li>
                  <li>✓ Homepage spotlight</li>
                  <li>✓ Newsletter inclusion</li>
                  <li>✓ Social media promotion</li>
                  <li>✓ Priority customer support</li>
                </ul>
                <Button 
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-featured-listing"
                >
                  Go Featured
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy text-center mb-12" data-testid="benefits-title">
            Why List With NextUpNearMe?
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👥</span>
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Build Community</h3>
              <p className="text-slate-custom">Connect with locals before you open</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📈</span>
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Generate Buzz</h3>
              <p className="text-slate-custom">Create excitement for your opening</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Reach Customers</h3>
              <p className="text-slate-custom">Target people actively looking for new places</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚀</span>
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Launch Strong</h3>
              <p className="text-slate-custom">Start with a built-in customer base</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}