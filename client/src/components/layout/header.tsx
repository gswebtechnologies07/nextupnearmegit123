import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Search } from "lucide-react";
import { Link, useLocation } from "wouter";
import CitySearch from "@/components/ui/city-search";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [, setLocation] = useLocation();
  const [location] = useLocation();
  const [showStickySearch, setShowStickySearch] = useState(false);
  
  // Check if we're on the homepage
  const isHomepage = location === '/';
  
  useEffect(() => {
    if (!isHomepage) return;
    
    const handleScroll = () => {
      // Show sticky search when user scrolls past the hero section (roughly 300px)
      setShowStickySearch(window.scrollY > 300);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomepage]);
  
  const handleCitySelect = (city: { name: string; state: string; country: string } | string) => {
    const cityObj = typeof city === 'string' ? { name: city, state: '', country: '' } : city;
    
    // Check if city is launched (Austin, New York, Brooklyn, Manhattan for now)
    const launchedCities = ['austin', 'new york', 'brooklyn', 'manhattan'];
    const isLaunched = launchedCities.includes(cityObj.name.toLowerCase());
    
    if (isLaunched) {
      // Navigate to city listings page
      setLocation(`/city/${cityObj.name.toLowerCase()}`);
    } else {
      // Navigate to coming soon page
      const citySlug = cityObj.name.toLowerCase().replace(/\s+/g, '-');
      setLocation(`/city/${citySlug}/coming-soon`);
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 fixed top-0 left-0 right-0 z-[9999]" data-testid="header-main" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 }}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link href="/">
                <div className="flex items-center space-x-2 cursor-pointer" data-testid="logo-container">
                  <div className="bg-num-black text-white w-8 sm:w-10 h-8 sm:h-10 rounded-lg flex items-center justify-center font-bold text-sm sm:text-lg">
                    NUM
                  </div>
                  <span className="text-lg sm:text-xl font-bold text-num-black">
                    NextUp<span className="text-num-teal">NearMe</span>
                  </span>
                </div>
              </Link>
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-4">
              {isHomepage && showStickySearch ? (
                /* Sticky search bar - shows when scrolled on homepage, replaces navigation */
                <div className="relative max-w-sm">
                  <CitySearch 
                    onCitySelect={handleCitySelect}
                    placeholder="Enter city or ZIP code"
                    className="py-2 text-sm rounded-lg bg-gray-50 w-full"
                    showButton={false}
                    simpleMode={true}
                  />
                </div>
              ) : (
                /* Navigation links - visible when not showing sticky search */
                <div className="flex items-baseline space-x-4">
                  <Link href="/categories" className="text-num-medium-gray hover:text-num-black px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="nav-browse">
                    Browse
                  </Link>
                  <Link href="/city/all?filter=just-opened" className="text-num-medium-gray hover:text-num-black px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="nav-just-opened">
                    Just Opened
                  </Link>
                  <Link href="/how-it-works" className="text-num-medium-gray hover:text-num-black px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="nav-how-it-works">
                    How It Works
                  </Link>
                </div>
              )}
            </div>
          </div>
          
          {/* CTA Buttons */}
          <div className="hidden sm:flex items-center space-x-2 lg:space-x-3">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/business/login')}
              className="text-num-medium-gray hover:text-num-black text-sm lg:text-base px-2 lg:px-4"
              data-testid="button-business-login"
            >
              Business Login
            </Button>
            <Button 
              onClick={() => setLocation('/list-business')}
              className="bg-num-teal hover:bg-num-dark-teal text-white font-semibold text-sm lg:text-base px-3 lg:px-4 py-2"
              data-testid="button-list-for-free"
            >
              List for Free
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
              {isHomepage && showStickySearch ? (
                /* Mobile search when on homepage and scrolled - replaces navigation */
                <div className="mb-4">
                  <CitySearch 
                    onCitySelect={(city) => {
                      handleCitySelect(city);
                      setIsMenuOpen(false);
                    }}
                    placeholder="Enter city or ZIP code"
                    className="py-2 text-sm rounded-lg bg-gray-50 w-full"
                    showButton={false}
                    simpleMode={true}
                  />
                </div>
              ) : (
                /* Mobile navigation links - visible when not showing sticky search */
                <>
                  <Link href="/categories" className="text-num-medium-gray hover:text-num-black block px-3 py-2 text-base font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>
                    Browse
                  </Link>
                  <Link href="/city/all?filter=just-opened" className="text-num-medium-gray hover:text-num-black block px-3 py-2 text-base font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>
                    Just Opened
                  </Link>
                  <Link href="/how-it-works" className="text-num-medium-gray hover:text-num-black block px-3 py-2 text-base font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>
                    How It Works
                  </Link>
                </>
              )}
              <Button 
                onClick={() => {setLocation('/business/login'); setIsMenuOpen(false);}}
                variant="outline"
                className="w-full mt-4"
                data-testid="button-mobile-business-login"
              >
                Business Login
              </Button>
              <Button 
                onClick={() => {setLocation('/list-business'); setIsMenuOpen(false);}}
                className="bg-num-teal hover:bg-num-dark-teal text-white font-semibold w-full mt-2"
                data-testid="button-mobile-list-for-free"
              >
                List for Free
              </Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
