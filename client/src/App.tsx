import { Switch, Route, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { useAnalytics } from "@/hooks/useAnalytics";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import CookieConsent from "@/components/ui/cookie-consent";
import AnalyticsProvider from "@/components/analytics/AnalyticsProvider";

import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import BrowseCategories from "@/pages/browse-categories";
import About from "@/pages/about";
import Contact from "@/pages/contact";
import ListBusiness from "@/pages/list-business";

import SearchPage from "@/pages/search";
import ComingSoonPage from "@/pages/coming-soon";
import CityListings from "@/pages/city-listings";
import HowItWorks from "@/pages/how-it-works";
import HowItWorksFull from "@/pages/how-it-works-full";
import AdminEmails from "@/pages/admin-emails";
import AdminConsole from "@/pages/admin-console";
import AdminLogin from "@/pages/admin-login";
import AdminResetPassword from "@/pages/admin-reset-password";
import AdminCreateAccount from "@/pages/admin-create-account";
import AdminSettings from "@/pages/admin-settings";
import AdminSeedCategories from "@/pages/admin-seed-categories";
import SeedProduction from "@/pages/seed-production";

import BusinessProfile from "@/pages/business-profile";
import FAQ from "@/pages/faq";
import BusinessLogin from "@/pages/business-login";
import BusinessResetPassword from "@/pages/business-reset-password";
import BusinessDashboard from "@/pages/business-dashboard";
import Pricing from "@/pages/pricing";

import TestimonialsPage from "@/pages/testimonials";
import Advertising from "@/pages/advertising";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import UpgradeSuccess from "@/pages/upgrade-success";
import AnalyticsTest from "@/pages/analytics-test";
import JustOpenedPage from "@/pages/just-opened";
import AllFeaturedListings from "@/pages/all-featured-listings";
import BusinessDetail from "@/pages/business-detail";
import PaymentSuccessModal from "@/components/PaymentSuccessModal";
import NewsletterLandingPage from "@/pages/newsletter";
import NewsletterThankYou from "@/pages/newsletter-thank-you";
import NewsletterPreview from "@/pages/newsletter-preview";
import BusinessLanding from "@/pages/business-landing";

function Router() {
  const [location] = useLocation();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentModalData, setPaymentModalData] = useState<{
    tierName: string;
    amount: string;
    businessId: string;
  } | null>(null);
  
  // Track page views for analytics
  useAnalytics();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  // Handle payment success redirect from Stripe
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const payment = urlParams.get('payment');
    const tier = urlParams.get('tier');
    const businessId = urlParams.get('businessId');
    
    if (payment === 'success' && tier && businessId) {
      // Show success modal
      const tierName = tier === 'tier2' ? 'Enhanced' : 'Featured';
      const amount = tier === 'tier2' ? '$9.99' : '$29.99';
      
      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
      
      // Set modal data and show after a short delay
      setTimeout(() => {
        setPaymentModalData({ tierName, amount, businessId });
        setShowPaymentModal(true);
      }, 800);
    }
  }, []);

  return (
    <>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/categories" component={BrowseCategories} />
        <Route path="/categories/:categorySlug" component={BrowseCategories} />
        <Route path="/browse-categories" component={BrowseCategories} />
        <Route path="/about" component={About} />
        <Route path="/contact" component={Contact} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/list-business" component={ListBusiness} />
        
        {/* Newsletter Landing Pages */}
        <Route path="/newsletter" component={NewsletterLandingPage} />
        <Route path="/newsletter/thank-you" component={NewsletterThankYou} />
        <Route path="/newsletter/preview" component={NewsletterPreview} />
        
        {/* Business Landing Page */}
        <Route path="/business-landing" component={BusinessLanding} />

      <Route path="/search" component={SearchPage} />
      <Route path="/city/:cityName" component={CityListings} />
      <Route path="/coming-soon" component={ComingSoonPage} />
      <Route path="/just-opened" component={JustOpenedPage} />
      <Route path="/how-it-works" component={HowItWorksFull} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/reset-password" component={AdminResetPassword} />
      <Route path="/admin/create-account" component={AdminCreateAccount} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/seed-categories" component={AdminSeedCategories} />
      <Route path="/admin" component={AdminConsole} />
      <Route path="/admin/dashboard" component={AdminConsole} />
      <Route path="/admin/emails" component={AdminEmails} />
      <Route path="/admin/seed-production" component={SeedProduction} />

      <Route path="/business/login" component={BusinessLogin} />
      <Route path="/business/reset-password" component={BusinessResetPassword} />
      <Route path="/business/dashboard" component={BusinessDashboard} />
      <Route path="/business/:id" component={BusinessDetail} />
      <Route path="/faq" component={FAQ} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/share-story" component={TestimonialsPage} />
      <Route path="/testimonials" component={TestimonialsPage} />
      <Route path="/advertising" component={Advertising} />
      <Route path="/upgrade-success" component={UpgradeSuccess} />
      <Route path="/analytics-test" component={AnalyticsTest} />
      <Route path="/just-opened" component={JustOpenedPage} />
      <Route path="/featured-listings" component={AllFeaturedListings} />
      <Route component={NotFound} />
    </Switch>

    {/* Payment Success Modal */}
    {paymentModalData && (
      <PaymentSuccessModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        tierName={paymentModalData.tierName}
        amount={paymentModalData.amount}
        businessId={paymentModalData.businessId}
      />
    )}
  </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AnalyticsProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
          <CookieConsent />
        </TooltipProvider>
      </AnalyticsProvider>
    </QueryClientProvider>
  );
}

export default App;
