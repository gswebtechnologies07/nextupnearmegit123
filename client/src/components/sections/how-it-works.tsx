import { Plus, Users, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  {
    number: 1,
    icon: Plus,
    title: "List your business or event for free",
    description: "Add your upcoming business or event in less than 2 minutes. It's completely free to start."
  },
  {
    number: 2,
    icon: Users,
    title: "Locals discover and follow your listing",
    description: "People searching for new openings find you and sign up for notifications."
  },
  {
    number: 3,
    icon: Rocket,
    title: "Show up strong on opening day",
    description: "Your followers get notified when you open, bringing customers from day one."
  }
];

export default function HowItWorks() {
  return (
    <section className="py-16 bg-gray-50" data-testid="how-it-works-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-dark-navy mb-4" data-testid="how-it-works-title">
            How it works
          </h2>
          <p className="text-xl text-slate-custom" data-testid="how-it-works-description">
            Simple steps to get discovered and build your audience
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8" data-testid="how-it-works-steps">
          {steps.map((step, index) => (
            <div key={index} className="text-center" data-testid={`step-${index + 1}`}>
              <div className="w-20 h-20 bg-primary-blue rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white" data-testid={`step-number-${index + 1}`}>
                  {step.number}
                </span>
              </div>
              <div className="mb-4">
                <step.icon className="text-4xl text-primary-blue mx-auto" size={48} />
              </div>
              <h3 className="text-xl font-bold text-dark-navy mb-3" data-testid={`step-title-${index + 1}`}>
                {step.title}
              </h3>
              <p className="text-slate-custom" data-testid={`step-description-${index + 1}`}>
                {step.description}
              </p>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Button 
            className="bg-primary-blue hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors"
            data-testid="button-list-business-how-it-works"
          >
            List a Business or Event for Free
          </Button>
        </div>
      </div>
    </section>
  );
}
