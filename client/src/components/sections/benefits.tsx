import { Eye, Bell, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const benefits = [
  {
    icon: Eye,
    title: "Be seen by locals ahead of opening day",
    description: "Get discovered by people actively looking for what's opening next in their neighborhood.",
    bgColor: "bg-blue-100",
    iconColor: "text-primary-blue"
  },
  {
    icon: Bell,
    title: "Followers get day-of and pre-opening reminders",
    description: "Build anticipation with automated notifications to interested locals.",
    bgColor: "bg-green-100",
    iconColor: "text-accent-lime"
  },
  {
    icon: Crown,
    title: "Top placement available in your business type",
    description: "Featured slots available when you're ready for maximum visibility.",
    bgColor: "bg-amber-100",
    iconColor: "text-amber-custom"
  }
];

export default function Benefits() {
  return (
    <section className="py-16 bg-white" data-testid="benefits-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-dark-navy mb-4" data-testid="benefits-title">
            Why list with NextUpNearMe?
          </h2>
          <p className="text-xl text-slate-custom" data-testid="benefits-description">
            Get discovered before you open and build your audience
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="benefits-grid">
          {benefits.map((benefit, index) => (
            <div key={index} className="text-center" data-testid={`benefit-${index}`}>
              <div className={`w-16 h-16 ${benefit.bgColor} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                <benefit.icon className={`text-2xl ${benefit.iconColor}`} size={32} />
              </div>
              <h3 className="text-xl font-bold text-dark-navy mb-3" data-testid={`benefit-title-${index}`}>
                {benefit.title}
              </h3>
              <p className="text-slate-custom" data-testid={`benefit-description-${index}`}>
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/list-business">
              <Button 
                className="bg-accent-lime hover:bg-green-400 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors w-full sm:w-auto"
                data-testid="button-list-business-benefits"
              >
                <span className="sm:hidden">List Free</span>
                <span className="hidden sm:inline">List Your New Business or Event for Free</span>
              </Button>
            </Link>
            <Link href="/pricing">
              <Button 
                variant="outline"
                className="border-2 border-accent-lime text-accent-lime hover:bg-accent-lime hover:text-dark-navy px-8 py-4 rounded-xl font-bold text-lg transition-colors w-full sm:w-auto"
                data-testid="button-learn-more-benefits"
              >
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
