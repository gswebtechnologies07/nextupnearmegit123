import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function Terms() {
  useEffect(() => {
    document.title = "Terms & Conditions - NextUpNearMe";
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gray-50 border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link 
            href="/" 
            className="inline-flex items-center text-num-teal hover:text-num-dark-teal font-medium mb-4"
            data-testid="link-back-home"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-num-black">Terms & Conditions</h1>
          <p className="text-num-medium-gray mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="prose prose-lg max-w-none">
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Acceptance of Terms</h2>
              <p className="text-num-medium-gray mb-4">
                By accessing and using NextUpNearMe, you accept and agree to be bound by the terms 
                and provision of this agreement. If you do not agree to abide by the above, please 
                do not use this service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Use License</h2>
              <p className="text-num-medium-gray mb-4">
                Permission is granted to temporarily download one copy of the materials on NextUpNearMe 
                for personal, non-commercial transitory viewing only. This is the grant of a license, not a 
                transfer of title, and under this license you may not:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>Modify or copy the materials</li>
                <li>Use the materials for any commercial purpose or for any public display</li>
                <li>Attempt to reverse engineer any software contained on the website</li>
                <li>Remove any copyright or other proprietary notations from the materials</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Business Listings</h2>
              <p className="text-num-medium-gray mb-4">
                When you submit a business listing, you represent and warrant that:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>You have the right to list the business</li>
                <li>All information provided is accurate and current</li>
                <li>You will update information as needed</li>
                <li>You will not submit duplicate or spam listings</li>
                <li>You comply with all applicable laws and regulations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Payment Terms</h2>
              <p className="text-num-medium-gray mb-4">
                For paid listings and services:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>All payments are processed securely through Stripe</li>
                <li>Listings are active from posted date until 30 days after opening</li>
                <li>Payments are one-time fees, not recurring subscriptions</li>
                <li>Refunds may be considered on a case-by-case basis</li>
                <li>Prices may change with 30 days notice</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">User Content</h2>
              <p className="text-num-medium-gray mb-4">
                You retain ownership of content you submit, but grant us a license to use, display, 
                and distribute your content on our platform. You are responsible for ensuring your 
                content does not violate any laws or third-party rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Prohibited Uses</h2>
              <p className="text-num-medium-gray mb-4">
                You may not use our service:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>For any unlawful purpose or to solicit others to unlawful acts</li>
                <li>To violate any international, federal, provincial, or state regulations or laws</li>
                <li>To transmit or procure the sending of any advertising or promotional material</li>
                <li>To impersonate or attempt to impersonate another person or entity</li>
                <li>To engage in any other conduct that restricts or inhibits anyone's use or enjoyment of the website</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Disclaimer</h2>
              <p className="text-num-medium-gray mb-4">
                The materials on NextUpNearMe are provided on an 'as is' basis. NextUpNearMe makes no 
                warranties, expressed or implied, and hereby disclaim and negate all other warranties 
                including without limitation, implied warranties or conditions of merchantability, 
                fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Contact Information</h2>
              <p className="text-num-medium-gray mb-4">
                If you have any questions about these Terms & Conditions, please contact us at:
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-num-black font-medium">NextUpNearMe</p>
                <p className="text-num-medium-gray">Email: hello@nextupnearme.com</p>
                <p className="text-num-medium-gray">Phone: (555) 123-4567</p>
                <p className="text-num-medium-gray">Address: 123 Discovery Lane, Innovation City, IC 12345</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}