import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Cookie, X, Settings, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true, // Always required
    analytics: false,
    marketing: false
  });

  useEffect(() => {
    // Check if user has already made a choice
    const consentGiven = localStorage.getItem('cookie-consent');
    if (!consentGiven) {
      // Delay showing banner slightly for better UX
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Load saved preferences
      try {
        const savedPreferences = JSON.parse(localStorage.getItem('cookie-preferences') || '{}');
        setPreferences(prev => ({ ...prev, ...savedPreferences }));
      } catch (error) {
        console.error('Error loading cookie preferences:', error);
      }
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      analytics: true,
      marketing: true
    };
    setPreferences(allAccepted);
    savePreferences(allAccepted);
    setShowBanner(false);
  };

  const handleAcceptNecessary = () => {
    const necessaryOnly = {
      necessary: true,
      analytics: false,
      marketing: false
    };
    setPreferences(necessaryOnly);
    savePreferences(necessaryOnly);
    setShowBanner(false);
  };

  const handleSaveSettings = () => {
    savePreferences(preferences);
    setShowSettings(false);
    setShowBanner(false);
  };

  const savePreferences = (prefs: CookiePreferences) => {
    localStorage.setItem('cookie-consent', 'true');
    localStorage.setItem('cookie-preferences', JSON.stringify(prefs));
    
    // Here you would typically integrate with your analytics/marketing tools
    if (prefs.analytics) {
      // Enable analytics tracking
      console.log('Analytics enabled');
    }
    if (prefs.marketing) {
      // Enable marketing cookies
      console.log('Marketing cookies enabled');
    }
  };

  const togglePreference = (key: keyof CookiePreferences) => {
    if (key === 'necessary') return; // Cannot disable necessary cookies
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Cookie Banner */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white border-t-2 border-gray-200 shadow-2xl">
        <div className="max-w-6xl mx-auto">
          <Card className="p-6 border-0 shadow-none">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-num-teal/10 rounded-lg flex items-center justify-center">
                  <Cookie className="text-num-teal" size={20} />
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-black mb-2">
                  We use cookies to improve your experience
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  We use necessary cookies to make our site work. We'd also like to set optional analytics and marketing cookies to help us improve our website and show you relevant content. 
                  <button 
                    onClick={() => setShowSettings(true)}
                    className="text-num-teal hover:underline ml-1"
                    data-testid="link-cookie-settings"
                  >
                    Learn more about our cookie policy
                  </button>.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleAcceptAll}
                    className="bg-num-teal hover:bg-num-teal/90 text-white"
                    data-testid="button-accept-all-cookies"
                  >
                    Accept All
                  </Button>
                  <Button
                    onClick={handleAcceptNecessary}
                    variant="outline"
                    className="border-gray-300 text-black hover:bg-gray-50"
                    data-testid="button-accept-necessary-cookies"
                  >
                    Necessary Only
                  </Button>
                  <Button
                    onClick={() => setShowSettings(true)}
                    variant="ghost"
                    className="text-gray-600 hover:text-black"
                    data-testid="button-cookie-settings"
                  >
                    <Settings size={16} className="mr-2" />
                    Settings
                  </Button>
                </div>
              </div>
              
              <button
                onClick={() => setShowBanner(false)}
                className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600"
                data-testid="button-close-cookie-banner"
              >
                <X size={20} />
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* Cookie Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-black">Cookie Settings</DialogTitle>
            <DialogDescription>
              Choose which cookies you'd like to allow. You can change these settings anytime.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Necessary Cookies */}
            <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-black mb-1">Necessary Cookies</h4>
                <p className="text-sm text-gray-600">
                  Required for the website to function properly. Cannot be disabled.
                </p>
              </div>
              <div className="flex items-center ml-3">
                <Check className="text-num-teal" size={20} />
              </div>
            </div>

            {/* Analytics Cookies */}
            <div className="flex items-start justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-black mb-1">Analytics Cookies</h4>
                <p className="text-sm text-gray-600">
                  Help us understand how visitors interact with our website.
                </p>
              </div>
              <button
                onClick={() => togglePreference('analytics')}
                className={`ml-3 w-12 h-6 rounded-full border-2 transition-colors ${
                  preferences.analytics 
                    ? 'bg-num-teal border-num-teal' 
                    : 'bg-gray-200 border-gray-300'
                }`}
                data-testid="toggle-analytics-cookies"
              >
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  preferences.analytics ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Marketing Cookies */}
            <div className="flex items-start justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-black mb-1">Marketing Cookies</h4>
                <p className="text-sm text-gray-600">
                  Used to show you relevant ads and measure campaign effectiveness.
                </p>
              </div>
              <button
                onClick={() => togglePreference('marketing')}
                className={`ml-3 w-12 h-6 rounded-full border-2 transition-colors ${
                  preferences.marketing 
                    ? 'bg-num-teal border-num-teal' 
                    : 'bg-gray-200 border-gray-300'
                }`}
                data-testid="toggle-marketing-cookies"
              >
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  preferences.marketing ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSaveSettings}
              className="flex-1 bg-num-teal hover:bg-num-teal/90 text-white"
              data-testid="button-save-cookie-settings"
            >
              Save Preferences
            </Button>
            <Button
              onClick={() => setShowSettings(false)}
              variant="outline"
              className="border-gray-300"
              data-testid="button-cancel-cookie-settings"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}