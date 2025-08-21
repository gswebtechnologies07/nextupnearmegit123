import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import Hero from "@/components/sections/hero";
import FeaturedListings from "@/components/sections/featured-listings";
import Categories from "@/components/sections/categories";
import JustOpened from "@/components/sections/just-opened";
import FeaturedSpotlight from "@/components/sections/featured-spotlight";
import HowItWorks from "@/components/sections/how-it-works";
import MonthlyDigest from "@/components/sections/weekly-digest";
import FAQ from "@/components/sections/faq";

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
      
      {/* Stats Band */}
      <section className="bg-num-light-gray py-6 sm:py-8 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-num-medium-gray text-sm sm:text-base lg:text-lg">
              <span className="font-semibold text-num-black">{FORMATTED_STATS.totalListings}</span> new businesses & events listed
              <span className="hidden sm:inline"> • </span>
              <br className="sm:hidden" />
              <span className="font-semibold text-num-black sm:ml-2">{FORMATTED_STATS.totalCities}</span> cities
              <span className="hidden sm:inline"> • </span>
              <br className="sm:hidden" />
              <span className="font-semibold text-num-black sm:ml-2">{FORMATTED_STATS.weeklySubscribers}</span> people getting monthly updates
            </p>
          </div>
        </div>
      </section>

      <div className="bg-white"><FeaturedListings /></div>
      <div className="bg-num-light-gray"><Categories /></div>
      <div className="bg-white"><JustOpened /></div>
      <div className="bg-num-light-gray"><FeaturedSpotlight /></div>
      <div className="bg-white"><HowItWorks /></div>
      <div className="bg-num-light-gray"><MonthlyDigest /></div>
      <div className="bg-white"><FAQ /></div>
      <Footer />
      <ScrollToTop />
    </div>
  );
}
