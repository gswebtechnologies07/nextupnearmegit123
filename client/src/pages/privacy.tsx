import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function Privacy() {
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl font-bold text-dark-navy mb-8" data-testid="privacy-title">
          Privacy Policy
        </h1>
        <div className="text-sm text-slate-custom mb-8">
          Last updated: {new Date().toLocaleDateString()}
        </div>

        <div className="prose prose-lg max-w-none space-y-8">
          <section data-testid="information-collection">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Information We Collect</h2>
            <p className="text-slate-custom mb-4">
              At NextUpNearMe, we collect information you provide directly to us, such as when you:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>Subscribe to our weekly digest</li>
              <li>Create a business listing</li>
              <li>Contact us for support</li>
              <li>Browse our website</li>
            </ul>
          </section>

          <section data-testid="information-use">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">How We Use Your Information</h2>
            <p className="text-slate-custom mb-4">We use the information we collect to:</p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>Send you weekly updates about new businesses and events</li>
              <li>Process and display business listings</li>
              <li>Improve our services and user experience</li>
              <li>Respond to your questions and provide customer support</li>
              <li>Analyze usage patterns to enhance our platform</li>
            </ul>
          </section>

          <section data-testid="information-sharing">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Information Sharing</h2>
            <p className="text-slate-custom mb-4">
              We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>To comply with legal obligations</li>
              <li>To protect our rights and the safety of our users</li>
              <li>With service providers who assist us in operating our platform</li>
            </ul>
          </section>

          <section data-testid="cookies">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Cookies and Tracking</h2>
            <p className="text-slate-custom mb-4">
              We use cookies and similar tracking technologies to enhance your browsing experience and analyze site usage. 
              You can control cookie settings through your browser preferences.
            </p>
          </section>

          <section data-testid="data-security">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Data Security</h2>
            <p className="text-slate-custom mb-4">
              We implement appropriate security measures to protect your personal information against unauthorized access, 
              alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure.
            </p>
          </section>

          <section data-testid="your-rights">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Your Rights</h2>
            <p className="text-slate-custom mb-4">You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of inaccurate information</li>
              <li>Request deletion of your personal information</li>
              <li>Unsubscribe from our communications at any time</li>
            </ul>
          </section>

          <section data-testid="contact-info">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Contact Us</h2>
            <p className="text-slate-custom mb-4">
              If you have questions about this Privacy Policy or our data practices, please contact us at:
            </p>
            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-slate-custom">
                Email: privacy@nextupearne.com<br/>
                Address: 123 Discovery Lane, Innovation City, IC 12345<br/>
                Phone: (555) 123-4567
              </p>
            </div>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}