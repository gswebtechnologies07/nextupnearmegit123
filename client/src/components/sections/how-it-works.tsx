import { Plus, Users, Bell, Search, Clock, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";

const businessSteps = [
  {
    title: "Add your listing",
    description: "Create your business profile with photos, details, and opening date"
  },
  {
    title: "Reach local customers",
    description: "Connect with people actively looking for new places to visit"
  },
  {
    title: "Welcome new visitors",
    description: "Build excitement and followers before you even open your doors"
  }
];

const customerSteps = [
  {
    icon: Search,
    title: "Browse new openings",
    description: "Discover upcoming businesses and events in your area"
  },
  {
    icon: Bell,
    title: "Get notified about launches",
    description: "Never miss when your anticipated spots finally open"
  },
  {
    icon: Clock,
    title: "Be the first to know",
    description: "Get early access to grand openings and special events"
  }
];

export default function HowItWorks() {
  return (
    <section className="py-16 bg-gray-50" data-testid="how-it-works-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-dark-navy mb-8" data-testid="how-it-works-title">
            How It Works
          </h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-16" data-testid="how-it-works-columns">
          {/* For Businesses */}
          <div data-testid="businesses-column">
            <h3 className="text-2xl font-bold text-dark-navy mb-8" data-testid="businesses-title">
              For Businesses
            </h3>
            <div className="space-y-8">
              {businessSteps.map((step, index) => (
                <div key={index} data-testid={`business-step-${index}`}>
                  <h4 className="text-xl font-bold text-dark-navy mb-2" data-testid={`business-step-title-${index}`}>
                    {step.title}
                  </h4>
                  <p className="text-slate-custom" data-testid={`business-step-description-${index}`}>
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
          
          {/* For Customers */}
          <div data-testid="customers-column">
            <h3 className="text-2xl font-bold text-dark-navy mb-8" data-testid="customers-title">
              For Customers
            </h3>
            <div className="space-y-8">
              {customerSteps.map((step, index) => (
                <div key={index} className="flex items-start space-x-4" data-testid={`customer-step-${index}`}>
                  <div className="bg-primary-blue p-3 rounded-full flex-shrink-0">
                    <step.icon className="text-white w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-dark-navy mb-2" data-testid={`customer-step-title-${index}`}>
                      {step.title}
                    </h4>
                    <p className="text-slate-custom" data-testid={`customer-step-description-${index}`}>
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex justify-center space-x-4 mt-12">
          <Button 
            className="bg-primary-blue hover:bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            data-testid="button-list-business"
          >
            List Your Business for Free
          </Button>
          <Button 
            variant="outline"
            className="border-primary-blue text-primary-blue hover:bg-primary-blue hover:text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            data-testid="button-get-notified"
          >
            Get Notified About New Openings
          </Button>
        </div>
      </div>
    </section>
  );
}
