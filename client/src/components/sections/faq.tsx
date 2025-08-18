import { useState } from "react";
import { ChevronDown, ChevronUp, ArrowRight } from "lucide-react";

const faqs = [
  {
    question: "How long do free listings stay live?",
    answer: "Until 30 days after your opening date. Events end the day after they're over."
  },
  {
    question: "Can I upgrade my listing later?",
    answer: "Yes. Tier 2 anytime; Tier 3 Featured only when a slot opens."
  },
  {
    question: "What does Notify Me do?",
    answer: "We'll email followers just before and on the opening/event day."
  }
];

export default function FAQ() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <section className="py-16 bg-white" data-testid="faq-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-dark-navy mb-4" data-testid="faq-title">
            Frequently asked questions
          </h2>
          <p className="text-xl text-slate-custom" data-testid="faq-description">
            Everything you need to know about listing on NextUpNearMe
          </p>
        </div>
        
        <div className="space-y-4" data-testid="faq-list">
          {faqs.map((faq, index) => (
            <div 
              key={index}
              className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
              data-testid={`faq-item-${index}`}
            >
              <button 
                className="w-full flex justify-between items-center text-left"
                onClick={() => toggleFaq(index)}
                data-testid={`faq-button-${index}`}
              >
                <h3 className="text-lg font-semibold text-dark-navy" data-testid={`faq-question-${index}`}>
                  {faq.question}
                </h3>
                {openFaq === index ? (
                  <ChevronUp className="text-slate-400" />
                ) : (
                  <ChevronDown className="text-slate-400" />
                )}
              </button>
              {openFaq === index && (
                <p className="text-slate-custom mt-3" data-testid={`faq-answer-${index}`}>
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </div>
        
        <div className="text-center mt-8">
          <a 
            href="#" 
            className="text-primary-blue hover:text-blue-600 font-semibold transition-colors inline-flex items-center"
            data-testid="link-all-faqs"
          >
            View all FAQs <ArrowRight className="ml-1 w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
