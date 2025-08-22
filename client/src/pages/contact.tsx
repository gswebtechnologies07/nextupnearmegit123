import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Clock } from "lucide-react";
import PageBackNav from "@/components/ui/page-back-nav";
import ContactForm from "@/components/forms/contact-form";

export default function Contact() {
  const [defaultInquiryType, setDefaultInquiryType] = useState("");

  // Check URL parameters for pre-selected inquiry type
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get('type');
    if (type === 'advertising') {
      setDefaultInquiryType('advertising');
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Navigation */}
      <PageBackNav />
      
      {/* Header */}
      <div className="bg-num-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="contact-title">
              Contact Us
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto" data-testid="contact-subtitle">
              Have questions about NextUpNearMe? We're here to help business owners and community members connect.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Send us a message</CardTitle>
                <CardDescription>
                  Fill out the form below and we'll get back to you as soon as possible.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContactForm 
                  defaultInquiryType={defaultInquiryType}
                  onSuccess={() => {
                    // Form submission handled by ContactForm component
                  }}
                />
              </CardContent>
            </Card>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Get in Touch</CardTitle>
                <CardDescription>
                  Choose the best way to reach us
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Mail className="text-num-teal" size={20} />
                  <div>
                    <p className="font-medium">Email Support</p>
                    <p className="text-sm text-gray-600">Use the contact form</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Clock className="text-num-teal" size={20} />
                  <div>
                    <p className="font-medium">Response Time</p>
                    <p className="text-sm text-gray-600">Within 24 hours</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <MapPin className="text-num-teal" size={20} />
                  <div>
                    <p className="font-medium">Service Areas</p>
                    <p className="text-sm text-gray-600">Portland, Seattle, Austin, Denver, Atlanta, and more</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm">How do I list my business?</h4>
                    <p className="text-sm text-gray-600">Click "List Your Business" in the navigation to get started with our simple three-step process.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">What are featured listings?</h4>
                    <p className="text-sm text-gray-600">Featured listings appear at the top of search results and include enhanced visibility and premium features.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">How do I update my listing?</h4>
                    <p className="text-sm text-gray-600">Use the Business Login to access your dashboard and manage your listing details.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}