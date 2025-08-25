import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";
import Hero from "@/components/sections/hero";
import { PageSEO } from "@/components/seo/PageSEO";
import { WebsiteSchema } from "@/components/seo/StructuredData";
import FeaturedListings from "@/components/sections/featured-listings";
import Categories from "@/components/sections/categories";
import JustOpened from "@/components/sections/just-opened";

import HowItWorks from "@/components/sections/how-it-works";
import MonthlyDigest from "@/components/sections/weekly-digest";
import FAQ from "@/components/sections/faq";
import TestimonialsSection from "@/components/sections/testimonials";

import ScrollToTop from "@/components/ui/scroll-to-top";
import { SEOTemplates } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const seoData = SEOTemplates.homepage();
  
  // Fetch live admin stats - same endpoint as admin dashboard
  const { data: adminStats } = useQuery<{
    totalListings: number;
    featuredListings: number;
    totalCities: number;
  }>({
    queryKey: ['/api/admin/stats'],
    staleTime: 30000, // Cache for 30 seconds
    retry: 3
  });

  // Format stats for display with fallbacks
  const formatNumber = (num: number | undefined) => (num || 0).toLocaleString();
  const stats = {
    totalListings: formatNumber(adminStats?.totalListings),
    featuredBusinesses: formatNumber(adminStats?.featuredListings),
    totalCities: formatNumber(adminStats?.totalCities)
  };
  
  // Enhanced SEO data with real platform stats
  const homepageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "NextUpNearMe",
    "description": "Discover new and upcoming businesses and events in your city. Find restaurants, shops, and local happenings before they launch.",
    "url": "https://www.nextupnearme.com",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://www.nextupnearme.com/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    },
    "publisher": {
      "@type": "Organization",
      "name": "NextUpNearMe",
      "url": "https://www.nextupnearme.com"
    }
  };

  return (
    <div className="min-h-screen bg-white text-num-black relative">
      <PageSEO 
        title="NextUpNearMe - Discover What's Coming Near You"
        description="Discover new and upcoming businesses in your city. Find restaurants, shops, and local events before they launch. Featured businesses, real-time updates, local discovery platform."
        keywords="new businesses, upcoming events, local discovery, restaurant comings, shop comings, city events, business listings, local businesses"
        jsonLd={homepageJsonLd}
      />
      <WebsiteSchema 
        title="NextUpNearMe"
        description="Discover new and upcoming businesses and events in your city"
        url="https://www.nextupnearme.com"
      />
      <SEOHead seoData={seoData} />
      <Header />
      <Hero />
      
      {/* Combined Stats & Market Opportunity */}
      <section className="bg-num-light-gray py-10 sm:py-16 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-8">
            {/* Platform Stats - Clean Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="bg-white/60 rounded-lg p-4 sm:p-6">
                <div className="text-xl sm:text-2xl font-bold text-num-black">{stats.totalListings}</div>
                <div className="text-sm sm:text-base text-num-medium-gray mt-1">Total Listings</div>
              </div>
              <div className="bg-white/60 rounded-lg p-4 sm:p-6">
                <div className="text-xl sm:text-2xl font-bold text-num-black">{stats.featuredBusinesses}</div>
                <div className="text-sm sm:text-base text-num-medium-gray mt-1">Featured Listings</div>
              </div>
              <div className="bg-white/60 rounded-lg p-4 sm:p-6">
                <div className="text-xl sm:text-2xl font-bold text-num-black">{stats.totalCities}</div>
                <div className="text-sm sm:text-base text-num-medium-gray mt-1">Cities Covered</div>
              </div>
            </div>

            {/* Market Opportunity Script */}
            <div className="text-center space-y-4 max-w-3xl mx-auto">
              <div className="bg-white/80 rounded-xl p-6 sm:p-8">
                <p className="text-sm sm:text-base text-num-medium-gray italic font-light leading-relaxed mb-4">
                  Over <span className="font-semibold text-num-black not-italic">5 million new businesses</span> opened in the US in 2023
                  <span className="block text-xs text-gray-500 mt-2 not-italic">(US Census Bureau)</span>
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-num-black mb-3">
                  Stay ahead of what's coming in your city
                </h3>
                <p className="text-base sm:text-lg text-num-medium-gray mb-6">
                  Search your city today — it's always free
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <a
                    href="/city/all"
                    className="bg-num-teal hover:bg-num-dark-teal text-white px-8 py-4 text-base font-semibold rounded-xl w-full sm:w-auto flex items-center justify-center gap-2 transition-colors no-underline"
                    data-testid="button-browse-businesses"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Browse Upcoming Businesses and Events for Free
                  </a>
                  <a
                    href="/list-business"
                    className="border-2 border-num-teal text-num-teal hover:bg-num-teal hover:text-white px-8 py-4 text-base font-semibold rounded-xl w-full sm:w-auto flex items-center justify-center gap-2 transition-colors no-underline"
                    data-testid="button-list-business"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    List Your Business or Event for Free
                  </a>
                </div>
              </div>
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
