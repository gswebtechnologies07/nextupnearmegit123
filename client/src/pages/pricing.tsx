import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import TierComparison from "@/components/tier-comparison";
import PageBackNav from "@/components/ui/page-back-nav";
import { useLocation } from "wouter";
import ScrollToTop from "@/components/ui/scroll-to-top";

export default function Pricing() {
  const [, setLocation] = useLocation();

  const handleSelectTier = (tier: 'free' | 'tier2' | 'tier3') => {
    // Redirect to list business page with pre-selected tier
    setLocation(`/list-business?tier=${tier}`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-custom">
      <Header />
      
      {/* Back Navigation */}
      <PageBackNav />
      
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="pricing-title">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-slate-custom mb-8">
            Choose the perfect tier for your business listing needs
          </p>
          <p className="text-lg text-gray-600">
            Get discovered by locals before you even open your doors
          </p>
        </div>
      </section>

      {/* Tier Comparison */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TierComparison onSelectTier={handleSelectTier} showPricing={true} />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-gray-600">Everything you need to know about our pricing tiers</p>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">What's the difference between the tiers?</h3>
              <p className="text-gray-600">
                Free listings provide basic visibility with name and opening date only. Basic Paid ($9.99) unlocks contact information, descriptions, images, and interactive maps. Featured ($29.99) adds top ranking, homepage placement, analytics dashboard, and opening day spotlight.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">When do I need to pay?</h3>
              <p className="text-gray-600">
                Payment is required upfront for Basic Paid and Featured tiers. Your listing goes live immediately after payment. Free listings require admin approval before going live (typically 24-48 hours).
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Can I upgrade my listing later?</h3>
              <p className="text-gray-600">
                Yes! You can upgrade from Free to Basic Paid or Featured, or from Basic Paid to Featured at any time. Contact our support team to process upgrades for existing listings.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">What's included in the analytics dashboard?</h3>
              <p className="text-gray-600">
                Featured tier businesses get access to a comprehensive dashboard showing views, clicks, visitor engagement, referral sources, and performance metrics. You'll also receive login credentials to manage your listing.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">How long do listings stay active?</h3>
              <p className="text-gray-600">
                All tiers stay active for 30 days after your opening date. Featured listings can extend visibility beyond 30 days and get priority placement in search results and email digests throughout their lifecycle.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
}