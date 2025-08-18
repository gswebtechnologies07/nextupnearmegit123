import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Plus } from "lucide-react";
import { useLocation } from "wouter";

export default function FloatingCTA() {
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const threshold = 800;
      setIsVisible(scrolled > threshold);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <div 
      className={`fixed bottom-6 right-6 z-40 transition-all duration-300 ${
        isMinimized ? 'w-14 h-14' : 'w-auto'
      }`}
      data-testid="floating-cta"
    >
      {isMinimized ? (
        <Button
          onClick={() => setIsMinimized(false)}
          className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg"
          data-testid="button-expand-cta"
        >
          <Plus size={24} />
        </Button>
      ) : (
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 max-w-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-dark-navy" data-testid="cta-title">
              Ready to get started?
            </h3>
            <button
              onClick={() => setIsMinimized(true)}
              className="text-gray-400 hover:text-gray-600"
              data-testid="button-minimize-cta"
            >
              <X size={20} />
            </button>
          </div>
          
          <p className="text-slate-custom text-sm mb-4" data-testid="cta-description">
            Join thousands discovering what's next in their city
          </p>
          
          <div className="space-y-2">
            <Button
              onClick={() => setLocation('/browse-categories')}
              className="w-full bg-primary hover:bg-primary/90 text-white"
              data-testid="button-browse-businesses"
            >
              Browse Businesses
            </Button>
            <Button
              onClick={() => setLocation('/list-business')}
              variant="outline"
              className="w-full"
              data-testid="button-list-business"
            >
              List Your Business
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}