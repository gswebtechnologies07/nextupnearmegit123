import { Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Footer() {
  return (
    <footer className="bg-gray-100 text-slate-custom py-16" data-testid="footer-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Navigation */}
          <div data-testid="footer-navigation">
            <h3 className="text-lg font-semibold mb-4 text-dark-navy">Navigation</h3>
            <ul className="space-y-2">
              <li><a href="/" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-homepage">Homepage</a></li>
              <li><a href="/city" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-browse-city">Browse by City</a></li>
              <li><a href="/categories" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-browse-category">Browse by Category</a></li>
              <li><a href="/events" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-events-promotions">Events & Promotions</a></li>
              <li><a href="/just-opened" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-just-opened">Just Opened</a></li>
              <li><a href="/faq" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-faq">FAQ</a></li>
            </ul>
          </div>
          
          {/* Businesses */}
          <div data-testid="footer-businesses">
            <h3 className="text-lg font-semibold mb-4 text-dark-navy">Businesses</h3>
            <ul className="space-y-2">
              <li><a href="/list" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-list-business">List Your Business or Event</a></li>
              <li><a href="/why-list" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-why-list">Why List With Us</a></li>
              <li><a href="/featured-info" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-featured-listings-info">Featured Listings Info</a></li>
              <li><a href="/contact" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-contact-us">Contact Us</a></li>
            </ul>
          </div>
          
          {/* Resources */}
          <div data-testid="footer-resources">
            <h3 className="text-lg font-semibold mb-4 text-dark-navy">Resources</h3>
            <ul className="space-y-2">
              <li><a href="/advertising" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-advertising">Advertising / Sponsorships</a></li>
              <li><a href="/about" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-about">About Us</a></li>
              <li><a href="/privacy" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-privacy-policy">Privacy Policy</a></li>
              <li><a href="/terms" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-terms-conditions">Terms & Conditions</a></li>
            </ul>
          </div>
          
          {/* Popular Categories */}
          <div data-testid="footer-popular-categories">
            <h3 className="text-lg font-semibold mb-4 text-dark-navy">Popular Categories</h3>
            <ul className="space-y-2">
              <li><a href="/category/food-drink" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-food-drink">Food & Drink</a></li>
              <li><a href="/category/retail" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-retail-shopping">Retail & Shopping</a></li>
              <li><a href="/category/health" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-health-wellness">Health & Wellness</a></li>
              <li><a href="/category/beauty" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="link-beauty-grooming">Beauty & Grooming</a></li>
            </ul>
          </div>
        </div>
        
        {/* Company Info & Newsletter */}
        <div className="border-t border-gray-200 pt-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
            {/* Company Info */}
            <div>
              <div className="flex items-center space-x-2 mb-4" data-testid="footer-logo">
                <div className="bg-primary-blue text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
                  NUM
                </div>
                <span className="text-xl font-bold text-dark-navy">Opening Near Me</span>
              </div>
              <div className="text-sm text-slate-custom mb-4" data-testid="company-address">
                <p>Opening near Me</p>
                <p>123 Discovery Lane</p>
                <p>Innovation City, IC 12345</p>
              </div>
              <div className="text-sm text-slate-custom space-y-1" data-testid="company-contact">
                <p>(555) 123-4567</p>
                <p>openingnearme@email.com</p>
                <p>www.openingnearme.com</p>
              </div>
              
              {/* Social Links */}
              <div className="flex space-x-4 mt-4" data-testid="social-links">
                <a href="#" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="social-facebook">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="#" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="social-instagram">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="text-slate-custom hover:text-primary-blue transition-colors" data-testid="social-youtube">
                  <Youtube className="w-5 h-5" />
                </a>
              </div>
            </div>
            
            {/* Newsletter Signup */}
            <div className="max-w-md">
              <p className="text-dark-navy font-semibold mb-2" data-testid="newsletter-title">
                Sign up to receive our weekly digest
              </p>
              <div className="flex space-x-2">
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1"
                  data-testid="input-newsletter-email"
                />
                <Button 
                  className="bg-dark-navy hover:bg-gray-700 text-white px-6"
                  data-testid="button-newsletter-subscribe"
                >
                  Subscribe
                </Button>
              </div>
              <div className="mt-4 text-right">
                <a 
                  href="#" 
                  className="text-xs text-slate-400 hover:text-slate-600 transition-colors" 
                  data-testid="link-back-to-top"
                >
                  ↑ Back to Top
                </a>
              </div>
            </div>
          </div>
          
          {/* Bottom Text */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-slate-custom" data-testid="footer-description">
              Opening Near Me helps you discover new businesses and events opening in your city.
            </p>
            <p className="text-sm text-slate-custom mt-2" data-testid="footer-tagline">
              Be the first to know about exciting restaurants, shops, services, and activities before
              they officially launch.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
