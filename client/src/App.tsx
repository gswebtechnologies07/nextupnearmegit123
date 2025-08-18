import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import CookieConsent from "@/components/ui/cookie-consent";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import BrowseCategories from "@/pages/browse-categories";
import About from "@/pages/about";
import Contact from "@/pages/contact";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import ListBusiness from "@/pages/list-business";
import CitySearch from "@/pages/city-search";
import SearchPage from "@/pages/search";
import CityComingSoonPage from "@/pages/city-coming-soon";
import CityListings from "@/pages/city-listings";
import HowItWorks from "@/pages/how-it-works";
import HowItWorksFull from "@/pages/how-it-works-full";
import AdminConsole from "@/pages/admin";
import AdminEmails from "@/pages/admin-emails";
import BusinessProfile from "@/pages/business-profile";
import FAQ from "@/pages/faq";
import BusinessLogin from "@/pages/business-login";
import BusinessDashboard from "@/pages/business-dashboard";
import Pricing from "@/pages/pricing";
import ShareStory from "@/pages/share-story";
import Advertising from "@/pages/advertising";
import UpgradePayment from "@/pages/upgrade-payment";
import UpgradeSuccess from "@/pages/upgrade-success";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/categories" component={BrowseCategories} />
      <Route path="/browse-categories" component={BrowseCategories} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/list-business" component={ListBusiness} />
      <Route path="/city-search" component={CitySearch} />
      <Route path="/search" component={SearchPage} />
      <Route path="/city/:cityName" component={CityListings} />
      <Route path="/city/:cityName/coming-soon" component={CityComingSoonPage} />
      <Route path="/how-it-works" component={HowItWorksFull} />
      <Route path="/admin" component={AdminConsole} />
      <Route path="/admin/emails" component={AdminEmails} />
      <Route path="/business/login" component={BusinessLogin} />
      <Route path="/business/dashboard" component={BusinessDashboard} />
      <Route path="/business/:id" component={BusinessProfile} />
      <Route path="/faq" component={FAQ} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/share-story" component={ShareStory} />
      <Route path="/advertising" component={Advertising} />
      <Route path="/upgrade-payment/:businessId/:tier" component={UpgradePayment} />
      <Route path="/upgrade-success" component={UpgradeSuccess} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <CookieConsent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
