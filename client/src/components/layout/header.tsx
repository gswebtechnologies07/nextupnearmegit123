import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50" data-testid="header-main">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center space-x-2" data-testid="logo-container">
                <div className="bg-primary-blue text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
                  NUM
                </div>
                <span className="text-xl font-bold text-dark-navy">NextUpNearMe</span>
              </div>
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <a href="#" className="text-slate-custom hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="nav-browse">
                Browse
              </a>
              <a href="#" className="text-slate-custom hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="nav-just-opened">
                Just Opened
              </a>
              <a href="#" className="text-slate-custom hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="nav-how-it-works">
                How It Works
              </a>
            </div>
          </div>
          
          {/* CTA Buttons */}
          <div className="flex items-center space-x-3">
            <Button 
              className="bg-accent-lime hover:bg-green-400 text-dark-navy font-semibold"
              data-testid="button-list-for-free"
            >
              List for Free
            </Button>
            <Button 
              variant="ghost" 
              className="text-slate-custom hover:text-primary-blue"
              data-testid="button-login"
            >
              Login
            </Button>
          </div>
          
          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden" data-testid="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
              <a href="#" className="text-slate-custom hover:text-primary-blue block px-3 py-2 text-base font-medium">
                Browse
              </a>
              <a href="#" className="text-slate-custom hover:text-primary-blue block px-3 py-2 text-base font-medium">
                Just Opened
              </a>
              <a href="#" className="text-slate-custom hover:text-primary-blue block px-3 py-2 text-base font-medium">
                How It Works
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
