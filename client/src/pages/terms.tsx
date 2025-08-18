import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function Terms() {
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
        <h1 className="text-4xl font-bold text-dark-navy mb-8" data-testid="terms-title">
          Terms & Conditions
        </h1>
        <div className="text-sm text-slate-custom mb-8">
          Last updated: {new Date().toLocaleDateString()}
        </div>

        <div className="prose prose-lg max-w-none space-y-8">
          <section data-testid="acceptance">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Acceptance of Terms</h2>
            <p className="text-slate-custom mb-4">
              By accessing and using NextUpNearMe, you accept and agree to be bound by the terms and provision of this agreement.
            </p>
          </section>

          <section data-testid="use-license">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Use License</h2>
            <p className="text-slate-custom mb-4">
              Permission is granted to temporarily use NextUpNearMe for personal, non-commercial transitory viewing only. This includes the license to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>Browse business listings and upcoming events</li>
              <li>Subscribe to weekly digest notifications</li>
              <li>Submit business or event listings</li>
              <li>Use our search and discovery features</li>
            </ul>
          </section>

          <section data-testid="prohibited-uses">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Prohibited Uses</h2>
            <p className="text-slate-custom mb-4">You may not use NextUpNearMe:</p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>For any unlawful purpose or to solicit others to perform unlawful acts</li>
              <li>To submit false, misleading, or fraudulent business information</li>
              <li>To violate any international, federal, provincial, or state regulations or laws</li>
              <li>To harass, abuse, insult, harm, defame, or impersonate others</li>
              <li>To spam or send unsolicited communications</li>
            </ul>
          </section>

          <section data-testid="user-content">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">User Content</h2>
            <p className="text-slate-custom mb-4">
              When you submit content to NextUpNearMe (business listings, reviews, etc.), you grant us a non-exclusive, 
              worldwide, royalty-free license to use, reproduce, and display that content on our platform. You represent 
              that you own or have the necessary rights to the content you submit.
            </p>
          </section>

          <section data-testid="business-listings">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Business Listings</h2>
            <p className="text-slate-custom mb-4">
              Business owners are responsible for providing accurate information about their establishments. 
              We reserve the right to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>Review and approve all business listings</li>
              <li>Remove listings that violate our guidelines</li>
              <li>Edit listings for clarity and consistency</li>
              <li>Feature or promote certain listings</li>
            </ul>
          </section>

          <section data-testid="payment-terms">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Payment Terms</h2>
            <p className="text-slate-custom mb-4">
              For paid listing upgrades:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-custom">
              <li>All fees are non-refundable unless otherwise specified</li>
              <li>Payments are processed securely through our payment partners</li>
              <li>Featured listings expire after the specified duration</li>
              <li>We reserve the right to change pricing with notice</li>
            </ul>
          </section>

          <section data-testid="disclaimer">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Disclaimer</h2>
            <p className="text-slate-custom mb-4">
              The information on NextUpNearMe is provided on an 'as is' basis. To the fullest extent permitted by law, 
              we disclaim all warranties, express or implied, including, but not limited to, implied warranties of 
              merchantability and fitness for a particular purpose.
            </p>
          </section>

          <section data-testid="limitations">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Limitations</h2>
            <p className="text-slate-custom mb-4">
              In no event shall NextUpNearMe or its suppliers be liable for any damages (including, without limitation, 
              damages for loss of data or profit, or due to business interruption) arising out of the use or inability 
              to use the materials on NextUpNearMe's website.
            </p>
          </section>

          <section data-testid="contact-info">
            <h2 className="text-2xl font-bold text-dark-navy mb-4">Contact Information</h2>
            <p className="text-slate-custom mb-4">
              If you have questions about these Terms & Conditions, please contact us:
            </p>
            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-slate-custom">
                Email: legal@nextupearne.com<br/>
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