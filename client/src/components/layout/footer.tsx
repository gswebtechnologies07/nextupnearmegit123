import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-dark-navy text-white py-16" data-testid="footer-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* About Section */}
          <div className="col-span-2">
            <div className="flex items-center space-x-2 mb-4" data-testid="footer-logo">
              <div className="bg-primary-blue text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
                NUM
              </div>
              <span className="text-xl font-bold">NextUpNearMe</span>
            </div>
            <p className="text-gray-300 mb-6 max-w-md" data-testid="footer-description">
              NextUpNearMe helps people find new businesses and events opening near them—city by city.
            </p>
            
            {/* Founder Photo and Bio */}
            <div className="bg-slate-800 p-4 rounded-xl mb-6" data-testid="founder-info">
              <div className="flex items-center mb-3">
                <img 
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100" 
                  alt="Founder headshot" 
                  className="w-12 h-12 rounded-full object-cover"
                  data-testid="founder-image"
                />
                <div className="ml-3">
                  <h4 className="font-semibold" data-testid="founder-title">About the Founder</h4>
                  <p className="text-gray-400 text-sm">Building community connections</p>
                </div>
              </div>
              <p className="text-gray-300 text-sm" data-testid="founder-quote">
                "I started NextUpNearMe because I believe local businesses deserve a spotlight before they open. Every new opening is a chance to strengthen our communities."
              </p>
            </div>
            
            {/* Social Links */}
            <div className="flex space-x-4" data-testid="social-links">
              <a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="social-twitter">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="social-facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="social-instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors" data-testid="social-linkedin">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div data-testid="footer-quick-links">
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-how-it-works">How It Works</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-just-opened">Just Opened</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-featured-listings">Featured Listings</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-browse-categories">Browse Categories</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-contact">Contact Us</a></li>
            </ul>
          </div>
          
          {/* Business Links */}
          <div data-testid="footer-business-links">
            <h3 className="text-lg font-semibold mb-4">For Businesses</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-list-free">List for Free</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-featured">Featured Listings</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-pricing">Pricing</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-success-stories">Success Stories</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors" data-testid="link-faq">FAQ</a></li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Footer */}
        <div className="border-t border-gray-700 mt-12 pt-8" data-testid="footer-bottom">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm" data-testid="footer-copyright">© 2025 NextUpNearMe. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0" data-testid="footer-legal-links">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors" data-testid="link-terms">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors" data-testid="link-privacy">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors" data-testid="link-contact-footer">Contact</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
