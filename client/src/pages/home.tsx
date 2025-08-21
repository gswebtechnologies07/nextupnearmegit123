import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import Hero from "@/components/sections/hero";
import FeaturedListings from "@/components/sections/featured-listings";
import Categories from "@/components/sections/categories";
import JustOpened from "@/components/sections/just-opened";

import HowItWorks from "@/components/sections/how-it-works";
import MonthlyDigest from "@/components/sections/weekly-digest";
import FAQ from "@/components/sections/faq";
import TestimonialsSection from "@/components/sections/testimonials";

import ScrollToTop from "@/components/ui/scroll-to-top";
import { SEOTemplates } from "@/lib/seo";
import { FORMATTED_STATS } from "@shared/stats-config";

export default function Home() {
  const seoData = SEOTemplates.homepage();
  
  return (
    <div className="min-h-screen bg-white text-num-black relative">
      <SEOHead seoData={seoData} />
      <Header />
      <Hero />
      
      {/* Combined Stats & Market Opportunity */}
      <section className="bg-num-light-gray py-8 sm:py-12 border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-6">
            {/* Platform Stats */}
            <div className="text-center">
              <p className="text-num-medium-gray text-sm sm:text-base">
                <span className="font-semibold text-num-black">{FORMATTED_STATS.totalListings}</span> new businesses & events listed
                <span className="hidden sm:inline"> • </span>
                <br className="sm:hidden" />
                <span className="font-semibold text-num-black sm:ml-2">{FORMATTED_STATS.totalCities}</span> cities
                <span className="hidden sm:inline"> • </span>
                <br className="sm:hidden" />
                <span className="font-semibold text-num-black sm:ml-2">{FORMATTED_STATS.weeklySubscribers}</span> people getting monthly updates
              </p>
            </div>

            {/* Market Opportunity Script */}
            <div className="space-y-3 max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm text-num-medium-gray italic font-light leading-relaxed">
                Over <span className="font-medium text-num-black not-italic">5 million new businesses</span> opened in the US in 2023. 
                <span className="block text-xs text-gray-400 mt-1 not-italic">(US Census Bureau)</span>
              </p>
              <h3 className="text-lg sm:text-xl font-bold text-num-black">
                Stay ahead of the openings in your city
              </h3>
              <p className="text-sm sm:text-base text-num-medium-gray mb-8">
                Search your city today — it's always free
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-2xl mx-auto">
              <a
                href="/list-business"
                className="bg-num-teal hover:bg-num-dark-teal text-white px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-semibold rounded-xl w-full sm:w-auto flex items-center justify-center gap-2 transition-colors no-underline"
                data-testid="button-list-business"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                List New Business or Event for Free
              </a>
              <a
                href="/city-search"
                className="border-2 border-num-teal text-num-teal hover:bg-num-teal hover:text-white px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-semibold rounded-xl w-full sm:w-auto flex items-center justify-center gap-2 transition-colors no-underline"
                data-testid="button-browse-businesses"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Browse Businesses or Events for Free
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-white"><FeaturedListings /></div>
      <div className="bg-num-light-gray"><Categories /></div>
      <div className="bg-white"><JustOpened /></div>
      <div className="bg-num-light-gray"><TestimonialsSection /></div>
      <div className="bg-white"><HowItWorks /></div>
      <div className="bg-num-light-gray"><MonthlyDigest /></div>
      <div className="bg-white"><FAQ /></div>
      <Footer />
      <ScrollToTop />
    </div>
  );
}
