import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import NewsletterModal from "@/components/ui/newsletter-modal";

export default function HeroCTAs() {
  const [showNewsletterModal, setShowNewsletterModal] = useState(false);

  const handleListBusiness = () => {
    window.location.href = "/list-business";
  };

  const handleBrowseBusinesses = () => {
    window.location.href = "/";
    // Scroll to search after navigation
    setTimeout(() => {
      const heroSection = document.querySelector('[data-testid="hero-section"]');
      if (heroSection) {
        heroSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleWeeklyDigest = () => {
    setShowNewsletterModal(true);
  };

  const scrollToHowItWorks = () => {
    const howItWorksSection = document.querySelector('[data-testid="how-it-works-section"]');
    if (howItWorksSection) {
      howItWorksSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white py-8 sm:py-12" data-testid="hero-ctas-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-8">
          {/* Main CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-2xl mx-auto">
            <Button
              onClick={handleListBusiness}
              className="bg-num-teal hover:bg-num-dark-teal text-white px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-semibold rounded-xl w-full sm:w-auto flex items-center justify-center gap-2"
              data-testid="button-list-business"
            >
              <Plus size={18} />
              List New Business or Event for Free
            </Button>
            <Button
              onClick={handleBrowseBusinesses}
              variant="outline"
              className="border-2 border-num-teal text-num-teal hover:bg-num-teal hover:text-white px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-semibold rounded-xl w-full sm:w-auto flex items-center justify-center gap-2"
              data-testid="button-browse-businesses"
            >
              <Search size={18} />
              Browse Businesses or Events for Free
            </Button>
          </div>

          {/* Secondary CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Button
              onClick={handleWeeklyDigest}
              variant="outline"
              className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 text-sm font-medium rounded-xl w-full sm:w-auto max-w-xs"
              data-testid="button-monthly-updates"
            >
              Get Free Monthly Updates
            </Button>
            <Button
              onClick={scrollToHowItWorks}
              variant="ghost" 
              className="text-gray-600 hover:text-gray-800 hover:bg-gray-50 px-6 py-3 text-sm font-medium rounded-xl w-full sm:w-auto max-w-xs"
              data-testid="button-how-it-works-cta"
            >
              How It Works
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