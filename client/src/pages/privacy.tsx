import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function Privacy() {
  useEffect(() => {
    document.title = "Privacy Policy - NextUpNearMe";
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
          <h1 className="text-3xl font-bold text-num-black">Privacy Policy</h1>
          <p className="text-num-medium-gray mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="prose prose-lg max-w-none">
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Information We Collect</h2>
              <p className="text-num-medium-gray mb-4">
                At NextUpNearMe, we collect information you provide directly to us, such as when you:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>Create a business listing</li>
                <li>Subscribe to our monthly newsletter</li>
                <li>Contact us for support</li>
                <li>Submit testimonials or feedback</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">How We Use Your Information</h2>
              <p className="text-num-medium-gray mb-4">
                We use the information we collect to:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>Provide, maintain, and improve our services</li>
                <li>Process business listings and payments</li>
                <li>Send you newsletters and updates (with your consent)</li>
                <li>Respond to your comments and questions</li>
                <li>Prevent fraudulent activity</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Information Sharing</h2>
              <p className="text-num-medium-gray mb-4">
                We do not sell, trade, or otherwise transfer your personal information to third parties, except:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>With your explicit consent</li>
                <li>To comply with legal obligations</li>
                <li>To protect our rights and property</li>
                <li>With service providers who help us operate our platform</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Data Security</h2>
              <p className="text-num-medium-gray mb-4">
                We implement appropriate security measures to protect your personal information against 
                unauthorized access, alteration, disclosure, or destruction.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Your Rights</h2>
              <p className="text-num-medium-gray mb-4">
                You have the right to:
              </p>
              <ul className="list-disc list-inside text-num-medium-gray space-y-2 ml-4">
                <li>Access your personal information</li>
                <li>Correct inaccurate information</li>
                <li>Delete your personal information</li>
                <li>Unsubscribe from our newsletters</li>
                <li>Object to processing of your information</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-num-black mb-4">Contact Us</h2>
              <p className="text-num-medium-gray mb-4">
                If you have any questions about this Privacy Policy, please contact us at:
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