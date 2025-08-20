import { useState } from "react";
import { Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { SOCIAL_MEDIA_LINKS } from "@shared/home-config";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  // Fetch static content from database
  const { data: staticContent } = useQuery<{
    company?: { name?: string; address_line_1?: string; address_line_2?: string; phone?: string; email?: string; website?: string };
    social?: { facebook_url?: string; instagram_url?: string; youtube_url?: string; twitter_url?: string };
    newsletter?: { title?: string; subtitle?: string; button_text?: string; placeholder_text?: string };
  }>({
    queryKey: ['/api/static-content'],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const subscribeToNewsletter = useMutation({
    mutationFn: async (email: string) => {
      try {
        const response = await apiRequest("/api/newsletter/subscribe", "POST", { email, city: "General" });
        return response;
      } catch (error: any) {
        console.error("Newsletter subscription error:", error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Successfully subscribed!",
        description: "You'll receive your first digest this Friday.",
      });
      setEmail("");
    },
    onError: (error: any) => {
      console.error("Newsletter subscription mutation error:", error);
      
      if (error.message && error.message.startsWith('409:')) {
        toast({
          title: "Already subscribed",
          description: "You're already receiving weekly updates.",
          variant: "destructive"
        });
      } else if (error.message && error.message.startsWith('422:')) {
        toast({
          title: "Successfully subscribed!",
          description: "You'll receive updates once our email system is fully configured.",
        });
        setEmail("");
      } else {
        toast({
          title: "Subscription failed",
          description: error.message || "Please try again later.",
          variant: "destructive"
        });
      }
    }
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      subscribeToNewsletter.mutate(email);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gray-100 text-num-medium-gray py-12 sm:py-16" data-testid="footer-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-12">
          {/* Navigation */}
          <div data-testid="footer-navigation">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-num-black">Navigation</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-num-medium-gray hover:text-num-teal transition-colors text-sm sm:text-base" data-testid="link-homepage">Homepage</Link></li>
              <li><Link href="/city/austin" className="text-num-medium-gray hover:text-num-teal transition-colors text-sm sm:text-base" data-testid="link-browse-city">Browse by City</Link></li>
              <li><Link href="/city/austin" className="text-num-medium-gray hover:text-num-teal transition-colors text-sm sm:text-base" data-testid="link-browse-category">Browse by Category</Link></li>
              <li><Link href="/city/austin" className="text-num-medium-gray hover:text-num-teal transition-colors text-sm sm:text-base" data-testid="link-events-promotions">Events & Promotions</Link></li>
              <li><Link href="/city/austin?filter=recently_opened" className="text-num-medium-gray hover:text-num-teal transition-colors text-sm sm:text-base" data-testid="link-just-opened">Just Opened</Link></li>
              <li><Link href="/faq" className="text-num-medium-gray hover:text-num-teal transition-colors text-sm sm:text-base" data-testid="link-faq">FAQ</Link></li>
            </ul>
          </div>
          
          {/* Businesses */}
          <div data-testid="footer-businesses">
            <h3 className="text-lg font-semibold mb-4 text-dark-navy">Businesses</h3>
            <ul className="space-y-2">
              <li><Link href="/list-business" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-list-business">List Your Business or Event</Link></li>
              <li><Link href="/business/login" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-business-login">Business Dashboard Login</Link></li>
              <li><Link href="/list-business" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-why-list">Why List With Us</Link></li>
              <li><Link href="/list-business" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-featured-listings-info">Featured Listings Info</Link></li>
              <li><Link href="/admin" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-contact-us">Contact Admin</Link></li>
            </ul>
          </div>
          
          {/* Resources */}
          <div data-testid="footer-resources">
            <h3 className="text-lg font-semibold mb-4 text-dark-navy">Resources</h3>
            <ul className="space-y-2">
              <li><Link href="/advertising" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-advertising">Advertising / Sponsorships</Link></li>
              <li><Link href="/" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-about">About Us</Link></li>
              <li><Link href="/" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-privacy-policy">Privacy Policy</Link></li>
              <li><Link href="/" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-terms-conditions">Terms & Conditions</Link></li>
              <li><Link href="/" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-cookie-policy">Cookie Policy</Link></li>
            </ul>
          </div>
          
          {/* Popular Categories */}
          <div data-testid="footer-popular-categories">
            <h3 className="text-lg font-semibold mb-4 text-dark-navy">Popular Categories</h3>
            <ul className="space-y-2">
              <li><Link href="/city/austin?category=Food & Dining" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-food-drink">Food & Drink</Link></li>
              <li><Link href="/city/austin?category=Retail" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-retail-stores">Retail & Stores</Link></li>
              <li><Link href="/city/austin?category=Health & Wellness" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-health-wellness">Health & Wellness</Link></li>
              <li><Link href="/city/austin?category=Beauty" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-beauty-grooming">Beauty & Grooming</Link></li>
            </ul>
          </div>
        </div>
        
        {/* Company Info & Newsletter */}
        <div className="border-t border-gray-200 pt-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
            {/* Company Info */}
            <div>
              <div className="flex items-center space-x-2 mb-4" data-testid="footer-logo">
                <div className="bg-num-black text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
                  NUM
                </div>
                <span className="text-xl font-bold text-dark-navy">
                  NextUp<span className="text-num-teal">NearMe</span>
                </span>
              </div>
              <div className="text-sm text-slate-custom mb-4" data-testid="company-address">
                <p>{staticContent?.company?.name || 'NextUpNearMe'}</p>
                <p>{staticContent?.company?.address_line_1 || '123 Discovery Lane'}</p>
                <p>{staticContent?.company?.address_line_2 || 'Innovation City, IC 12345'}</p>
              </div>
              <div className="text-sm text-slate-custom space-y-1" data-testid="company-contact">
                <p>{staticContent?.company?.phone || '(555) 123-4567'}</p>
                <p>{staticContent?.company?.email || 'hello@nextupnearme.com'}</p>
                <p>{staticContent?.company?.website || 'www.nextupnearme.com'}</p>
              </div>
              
              {/* Social Links */}
              <div className="flex space-x-4 mt-4" data-testid="social-links">
                <a 
                  href={staticContent?.social?.facebook_url || SOCIAL_MEDIA_LINKS.facebook} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-num-medium-gray hover:text-num-teal transition-colors" 
                  data-testid="social-facebook"
                  aria-label="Follow us on Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a 
                  href={staticContent?.social?.instagram_url || SOCIAL_MEDIA_LINKS.instagram} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-num-medium-gray hover:text-num-teal transition-colors" 
                  data-testid="social-instagram"
                  aria-label="Follow us on Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a 
                  href={staticContent?.social?.youtube_url || SOCIAL_MEDIA_LINKS.youtube} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-num-medium-gray hover:text-num-teal transition-colors" 
                  data-testid="social-youtube"
                  aria-label="Subscribe to our YouTube channel"
                >
                  <Youtube className="w-5 h-5" />
                </a>
                <a 
                  href={staticContent?.social?.twitter_url || SOCIAL_MEDIA_LINKS.twitter} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-num-medium-gray hover:text-num-teal transition-colors" 
                  data-testid="social-twitter"
                  aria-label="Follow us on Twitter"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              </div>
            </div>
            
            {/* Newsletter Signup */}
            <div className="max-w-md">
              <p className="text-dark-navy font-semibold mb-2" data-testid="newsletter-title">
                {staticContent?.newsletter?.title || 'Sign up to receive our weekly digest'}
              </p>
              {staticContent?.newsletter?.subtitle && (
                <p className="text-sm text-slate-custom mb-3" data-testid="newsletter-subtitle">
                  {staticContent.newsletter.subtitle}
                </p>
              )}
              <form onSubmit={handleSubscribe} className="flex space-x-2">
                <Input
                  type="email"
                  placeholder={staticContent?.newsletter?.placeholder_text || "Enter your email address"}
                  className="flex-1"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-newsletter-email"
                />
                <Button 
                  type="submit"
                  className="bg-dark-navy hover:bg-gray-700 text-white px-6"
                  disabled={subscribeToNewsletter.isPending}
                  data-testid="button-newsletter-subscribe"
                >
                  {subscribeToNewsletter.isPending ? "..." : (staticContent?.newsletter?.button_text || "Subscribe")}
                </Button>
              </form>
              <div className="mt-4 text-right">
                <button 
                  onClick={scrollToTop}
                  className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer" 
                  data-testid="link-back-to-top"
                >
                  ↑ Back to Top
                </button>
              </div>
            </div>
          </div>
          
          {/* Bottom Text */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-slate-custom" data-testid="footer-description">
              Opening Near Me helps you discover new businesses and events opening in your city.
            </p>
            <p className="text-sm text-slate-custom mt-2" data-testid="footer-tagline">
              Be the first to know about exciting restaurants, stores, services, and activities before
              they officially launch.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
