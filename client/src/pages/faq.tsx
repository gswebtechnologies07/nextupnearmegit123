import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import PageBackNav from "@/components/ui/page-back-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MessageCircle, HelpCircle, Users, Building, Calendar, Star, Mail } from "lucide-react";
import { Link } from "wouter";
import ScrollToTop from "@/components/ui/scroll-to-top";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: "general" | "businesses" | "events" | "listings" | "account" | "billing";
  popular?: boolean;
}

const FAQ_DATA: FAQItem[] = [
  // General Questions
  {
    id: "what-is-nextupnearme",
    question: "What is NextUpNearMe?",
    answer: "NextUpNearMe is a local discovery platform that helps you find upcoming businesses and events in your city. We highlight places that are about to open, recently opened, relocating, or expanding, so you can be among the first to discover new experiences in your area.",
    category: "general",
    popular: true
  },
  {
    id: "how-does-it-work",
    question: "How does NextUpNearMe work?",
    answer: "Simply enter your city or ZIP code to see what's opening near you. Browse by category, check out featured listings, or sign up for our monthly digest to get updates delivered to your inbox on the 1st of each month. Business owners can also list their upcoming openings to build excitement before launch.",
    category: "general",
    popular: true
  },
  {
    id: "which-cities",
    question: "Which cities are available on NextUpNearMe?",
    answer: "We're currently live in Austin, New York, Brooklyn, and Manhattan, with more cities launching soon. If your city isn't available yet, you'll see a 'Coming Soon' page where you can join the waitlist to be notified when we launch in your area.",
    category: "general"
  },
  {
    id: "weekly-digest",
    question: "What's included in the monthly digest?",
    answer: "Our monthly digest, sent on the 1st of each month, includes the latest businesses and events opening in your city, featured listings, recently opened spots, upcoming events, and special promotions. It's your go-to source for discovering what's new in your neighborhood.",
    category: "general",
    popular: true
  },
  {
    id: "free-to-use",
    question: "Is NextUpNearMe free to use?",
    answer: "Yes! NextUpNearMe is completely free for users. You can browse listings, sign up for our monthly digest, and discover new businesses and events at no cost. We make money through business listing fees and featured placements.",
    category: "general"
  },

  // Business Questions
  {
    id: "list-my-business",
    question: "How do I list my business on NextUpNearMe?",
    answer: "Click 'List Your Business' and choose from three tiers: Free (basic listing), Enhanced ($9.99 for additional features), or Featured ($29.99 for premium placement). Fill out your business details, select your opening date, and we'll help build excitement before your launch.",
    category: "businesses",
    popular: true
  },
  {
    id: "listing-tiers",
    question: "What are the different listing tiers?",
    answer: "Free listings include basic business info and location. Enhanced ($9.99) adds photos, detailed descriptions, social media links, and special offers. Featured ($29.99) includes everything plus priority placement, featured badge, and extended visibility.",
    category: "businesses"
  },
  {
    id: "how-long-listed",
    question: "How long will my business be listed?",
    answer: "All listings stay on the site for 30 days after opened. You get a dashboard to manage your listing during this time. Featured listings are based on availability, not subscription - only one business per subcategory can be featured at a time.",
    category: "businesses"
  },
  {
    id: "edit-listing",
    question: "Can I edit my listing after submission?",
    answer: "Yes, you can update your listing information through our admin interface or by contacting our support team. Changes to opening dates, descriptions, and contact information can be made at any time.",
    category: "businesses"
  },
  {
    id: "featured-benefits",
    question: "What are the benefits of a featured listing?",
    answer: "Featured listings appear at the top of category searches, get a special badge, and receive priority placement in our monthly digest. Featured spots are based on availability, not subscription - only one business per subcategory can be featured at a time, ensuring maximum visibility. You get a dashboard to manage your listing.",
    category: "businesses"
  },

  // Events Questions
  {
    id: "list-events",
    question: "Can I list events and promotions?",
    answer: "Absolutely! NextUpNearMe supports events, grand opening celebrations, special promotions, and temporary activations. Events follow the same three-tier system as businesses with options for enhanced visibility.",
    category: "events"
  },
  {
    id: "event-duration",
    question: "How long do events stay listed?",
    answer: "Events are automatically removed after their end date. Single-day events stay visible for 24 hours after the event. Multi-day events remain listed through their entire duration plus one additional day.",
    category: "events"
  },
  {
    id: "recurring-events",
    question: "Can I list recurring events?",
    answer: "Yes, for recurring events like weekly markets or monthly promotions, you can create multiple listings or contact our team to set up a recurring schedule that automatically manages your event visibility.",
    category: "events"
  },

  // Listings Questions
  {
    id: "approval-process",
    question: "How long does the approval process take?",
    answer: "Most listings are reviewed and approved within 24-48 hours. We verify business information and ensure listings meet our quality standards. You'll receive an email notification once your listing is live.",
    category: "listings"
  },
  {
    id: "listing-rejected",
    question: "What if my listing gets rejected?",
    answer: "If your listing is rejected, we'll email you with specific reasons and suggestions for improvement. Common issues include incomplete information, invalid addresses, or businesses that don't meet our opening criteria. You can resubmit after making corrections.",
    category: "listings"
  },
  {
    id: "update-opening-date",
    question: "What if my opening date changes?",
    answer: "Opening dates can be updated at any time through your listing dashboard or by contacting support. We understand that construction delays and permit issues can affect timelines, so we're flexible with date changes.",
    category: "listings"
  },

  // Account Questions
  {
    id: "create-account",
    question: "Do I need an account to use NextUpNearMe?",
    answer: "No account is needed to browse listings or sign up for our weekly digest. However, business owners need to provide contact information when submitting listings for verification and communication purposes.",
    category: "account"
  },
  {
    id: "unsubscribe-digest",
    question: "How do I unsubscribe from the weekly digest?",
    answer: "Every weekly digest email includes an unsubscribe link at the bottom. Click it to immediately stop receiving emails. You can also contact our support team if you need assistance with your subscription.",
    category: "account"
  },

  // Billing Questions
  {
    id: "payment-methods",
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards (Visa, MasterCard, American Express, Discover) and PayPal. Payment is processed securely through our payment partner, and you'll receive a receipt via email.",
    category: "billing"
  },
  {
    id: "refund-policy",
    question: "What's your refund policy?",
    answer: "If your business doesn't open as planned or you need to cancel your listing before it goes live, we offer full refunds. Once your listing is active, refunds are evaluated on a case-by-case basis. Contact our support team to discuss your situation.",
    category: "billing"
  },
  {
    id: "upgrade-listing",
    question: "Can I upgrade my listing after submission?",
    answer: "You can upgrade from Free to Enhanced at any time. Featured listings are limited to one per subcategory and only become available when the current featured business's spot opens up. You can join the waitlist to be notified when Featured spots become available.",
    category: "billing"
  }
];

const CATEGORY_INFO = {
  general: { label: "General", icon: HelpCircle, color: "bg-blue-100 text-blue-800" },
  businesses: { label: "For Businesses", icon: Building, color: "bg-green-100 text-green-800" },
  events: { label: "Events", icon: Calendar, color: "bg-purple-100 text-purple-800" },
  listings: { label: "Listings", icon: Star, color: "bg-yellow-100 text-yellow-800" },
  account: { label: "Account", icon: Users, color: "bg-indigo-100 text-indigo-800" },
  billing: { label: "Billing", icon: Mail, color: "bg-red-100 text-red-800" }
};

export default function FAQ() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // SEO data for FAQ page
  const seoData = {
    title: "FAQ - Frequently Asked Questions | NextUpNearMe",
    description: "Get answers to frequently asked questions about NextUpNearMe. Learn how to find new businesses, list your business, and discover opening soon events.",
    keywords: "NextUpNearMe FAQ, help, questions, business listings, new openings, how to use",
    canonical: "https://www.nextupnearme.com/faq/",
    schema: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQ_DATA.slice(0, 10).map(faq => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    }
  };

  const filteredFAQs = FAQ_DATA.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const popularFAQs = FAQ_DATA.filter(faq => faq.popular);

  return (
    <div className="min-h-screen bg-white">
      <SEOHead seoData={seoData} />
      <Header />
      
      {/* Back Navigation */}
      <PageBackNav />
      
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary-blue to-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-white/20 p-4 rounded-full">
              <HelpCircle size={48} />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="faq-title">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto" data-testid="faq-subtitle">
            Find answers to common questions about NextUpNearMe, from discovering new businesses to listing your own upcoming opening.
          </p>
          
          {/* Search */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <Input
              type="text"
              placeholder="Search for answers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 py-3 text-gray-900 bg-white border-0 shadow-lg"
              data-testid="input-faq-search"
            />
          </div>
        </div>
      </section>

      {/* Category Filters */}
      <section className="py-8 bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              onClick={() => setSelectedCategory("all")}
              className="rounded-full"
              data-testid="filter-all"
            >
              All Questions ({FAQ_DATA.length})
            </Button>
            {Object.entries(CATEGORY_INFO).map(([key, info]) => {
              const Icon = info.icon;
              const count = FAQ_DATA.filter(faq => faq.category === key).length;
              return (
                <Button
                  key={key}
                  variant={selectedCategory === key ? "default" : "outline"}
                  onClick={() => setSelectedCategory(key)}
                  className="rounded-full"
                  data-testid={`filter-${key}`}
                >
                  <Icon size={16} className="mr-2" />
                  {info.label} ({count})
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Questions */}
      {selectedCategory === "all" && !searchTerm && (
        <section className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <Badge className="mb-4 bg-accent text-dark-navy">
                <Star size={14} className="mr-1" />
                Most Popular
              </Badge>
              <h2 className="text-3xl font-bold text-dark-navy" data-testid="popular-questions-title">
                Popular Questions
              </h2>
              <p className="text-slate-custom mt-2">
                The questions we get asked most often
              </p>
            </div>
            
            <Accordion type="single" collapsible className="space-y-4">
              {popularFAQs.map((faq) => {
                const categoryInfo = CATEGORY_INFO[faq.category];
                return (
                  <AccordionItem
                    key={faq.id}
                    value={faq.id}
                    className="bg-white border border-gray-200 rounded-lg px-6"
                    data-testid={`popular-faq-${faq.id}`}
                  >
                    <AccordionTrigger className="text-left hover:no-underline py-6">
                      <div className="flex items-start space-x-3">
                        <Badge className={`${categoryInfo.color} text-xs`}>
                          {categoryInfo.label}
                        </Badge>
                        <span className="font-semibold text-dark-navy">{faq.question}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-slate-custom pb-6 leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
        </section>
      )}

      {/* All Questions */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-dark-navy" data-testid="all-questions-title">
              {selectedCategory === "all" ? "All Questions" : CATEGORY_INFO[selectedCategory as keyof typeof CATEGORY_INFO]?.label || "Questions"}
            </h2>
            <p className="text-slate-custom mt-2">
              {filteredFAQs.length} question{filteredFAQs.length !== 1 ? 's' : ''} found
              {searchTerm && ` for "${searchTerm}"`}
            </p>
          </div>

          {filteredFAQs.length > 0 ? (
            <Accordion type="single" collapsible className="space-y-4">
              {filteredFAQs.map((faq) => {
                const categoryInfo = CATEGORY_INFO[faq.category];
                const Icon = categoryInfo.icon;
                return (
                  <AccordionItem
                    key={faq.id}
                    value={faq.id}
                    className="bg-white border border-gray-200 rounded-lg px-6"
                    data-testid={`faq-${faq.id}`}
                  >
                    <AccordionTrigger className="text-left hover:no-underline py-6">
                      <div className="flex items-start space-x-3">
                        <Icon size={20} className="text-gray-400 mt-1 flex-shrink-0" />
                        <div>
                          <Badge className={`${categoryInfo.color} text-xs mb-2`}>
                            {categoryInfo.label}
                          </Badge>
                          <div className="font-semibold text-dark-navy">{faq.question}</div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-slate-custom pb-6 ml-11 leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <MessageCircle size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-dark-navy mb-2">
                  No questions found
                </h3>
                <p className="text-slate-custom mb-6">
                  Try adjusting your search terms or browse different categories.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("all");
                  }}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* Contact Support */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <MessageCircle size={48} className="mx-auto text-primary-blue mb-6" />
            <h2 className="text-3xl font-bold text-dark-navy mb-4" data-testid="contact-support-title">
              Still have questions?
            </h2>
            <p className="text-slate-custom mb-8 max-w-2xl mx-auto">
              Can't find what you're looking for? Our support team is here to help you get the most out of NextUpNearMe.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/admin">
                <Button className="bg-primary-blue hover:bg-blue-600" data-testid="button-contact-support">
                  Contact Support
                </Button>
              </Link>
              <Link href="/list-business">
                <Button variant="outline" data-testid="button-list-business-cta">
                  List Your Business
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
}