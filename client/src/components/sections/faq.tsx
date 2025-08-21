import { useState } from "react";
import { ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const FAQ_ITEMS = [
  {
    question: "How does NextUpNearMe work?",
    answer: "NextUpNearMe connects locals with upcoming businesses and events in their city. Business owners list their upcoming openings, and community members can discover, follow, and get notified when they launch. It's completely free to browse and follow businesses."
  },
  {
    question: "Is it free to use NextUpNearMe?",
    answer: "Yes! Browsing businesses and subscribing to monthly updates is completely free. Business owners can also create a basic listing for free. We offer paid upgrades for enhanced visibility and premium features."
  },
  {
    question: "How do I know when a business actually opens?",
    answer: "Business owners update their opening dates as they get closer to launch. You'll receive notifications through our monthly digest, and businesses often share grand opening specials and events through their listings."
  },
  {
    question: "Can I list my business if I'm not opening soon?",
    answer: "We focus on businesses opening within the next 6 months, but you can list earlier to start building your community. The earlier you list, the more followers you can gather before opening day."
  },
  {
    question: "What types of businesses can be listed?",
    answer: "We welcome all types of local businesses: restaurants, retail stores, services, fitness centers, entertainment venues, and more. We also feature events like grand openings, pop-ups, and community celebrations."
  },
  {
    question: "How often do you send the monthly digest?",
    answer: "Our monthly digest is sent on the 1st of each month and includes the latest business openings, upcoming events, and entrepreneur spotlights in your selected city. You can unsubscribe anytime."
  },
  {
    question: "Can I follow businesses in multiple cities?",
    answer: "Currently, you can subscribe to monthly updates for one city, but you can browse and discover businesses in any city on our platform. We're working on multi-city subscriptions for frequent travelers."
  },
  {
    question: "What's the difference between the listing tiers?",
    answer: "Basic listings are free and include essential information. Enhanced listings ($9.99) add photos and detailed descriptions. Featured listings ($29.99) get homepage placement, newsletter inclusion, and social media promotion."
  }
];

export default function FAQ() {
  // Show first 4 FAQ items expanded by default
  const [openItems, setOpenItems] = useState<number[]>([0, 1, 2, 3]);

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  return (
    <section className="py-16" data-testid="faq-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-dark-navy mb-4" data-testid="faq-title">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-slate-custom" data-testid="faq-subtitle">
            Everything you need to know about NextUpNearMe
          </p>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.slice(0, 4).map((item, index) => (
            <div 
              key={index}
              className="bg-white rounded-xl border border-gray-200 shadow-sm"
              data-testid={`faq-item-${index}`}
            >
              <button
                onClick={() => toggleItem(index)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                data-testid={`faq-question-${index}`}
              >
                <h3 className="text-lg font-semibold text-dark-navy pr-4">
                  {item.question}
                </h3>
                {openItems.includes(index) ? (
                  <ChevronUp className="text-primary flex-shrink-0" size={24} />
                ) : (
                  <ChevronDown className="text-primary flex-shrink-0" size={24} />
                )}
              </button>
              
              {openItems.includes(index) && (
                <div className="px-6 pb-4">
                  <p className="text-slate-custom leading-relaxed" data-testid={`faq-answer-${index}`}>
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="space-y-4">
            <Link href="/faq">
              <Button 
                variant="outline" 
                className="inline-flex items-center space-x-2 mb-4"
                data-testid="button-view-more-faq"
              >
                <span>View More Questions</span>
                <ArrowRight size={16} />
              </Button>
            </Link>
            <div>
              <p className="text-slate-custom mb-4">
                Still have questions? We're here to help!
              </p>
              <Link href="/contact">
                <span className="inline-flex items-center text-num-teal hover:text-num-dark-teal font-semibold cursor-pointer" data-testid="link-contact-us">
                  Contact Us →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}