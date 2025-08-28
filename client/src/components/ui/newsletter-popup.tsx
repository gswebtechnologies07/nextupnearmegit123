import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Mail, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import CaptchaField from "@/components/ui/captcha-field";

export default function NewsletterPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if user has already dismissed or subscribed to newsletter
    const hasInteracted = localStorage.getItem('newsletter-popup-dismissed') || 
                         localStorage.getItem('newsletter-subscribed');
    
    if (!hasInteracted) {
      // Show popup after 10 seconds
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setIsDismissed(true);
    localStorage.setItem('newsletter-popup-dismissed', 'true');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !city.trim() || isSubmitting) return;
    
    if (!captchaVerified) {
      toast({
        title: "Security Check Required",
        description: "Please complete the math problem to verify you're human.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/monthly-digest", { 
        name: name.trim(),
        email: email.trim(),
        city: city.trim(),
        source: "popup"
      });
      
      toast({
        title: "Success!",
        description: "You've been subscribed to our monthly updates!",
      });
      
      localStorage.setItem('newsletter-subscribed', 'true');
      setIsVisible(false);
      setName("");
      setEmail("");
      setCity("");
    } catch (error: any) {
      // Log error safely without crashing Vite
      console.log("Newsletter signup error:", error.message);
      toast({
        title: "Oops!",
        description: error.message || "Failed to subscribe. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isVisible || isDismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm" data-testid="newsletter-popup">
      <Card className="border-2 border-teal-500 shadow-2xl bg-white animate-slide-up">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-teal-500 rounded-full p-2">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-gray-900">🎉 Get Free Monthly Updates</CardTitle>
                <p className="text-sm text-gray-600">Discover new businesses before everyone else!</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0 hover:bg-gray-100 rounded-full"
              data-testid="button-close-popup"
            >
              <X size={16} className="text-gray-500" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-3">
              <Input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 border-gray-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                data-testid="input-popup-name"
                required
              />
              
              <Input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 border-gray-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                data-testid="input-popup-email"
                required
              />
              
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Your city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-10 pl-10 border-gray-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                  data-testid="input-popup-city"
                  required
                />
              </div>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-lg">
              <CaptchaField
                onVerify={setCaptchaVerified}
                className="text-sm"
                data-testid="captcha-popup"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={isSubmitting || !name.trim() || !email.trim() || !city.trim() || !captchaVerified}
                className="bg-teal-600 hover:bg-teal-700 text-white font-semibold flex-1 h-10"
                data-testid="button-popup-subscribe"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Subscribing...</span>
                  </div>
                ) : (
                  "Get My Free Updates 🎉"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="text-gray-600 hover:text-gray-800 border-gray-300 px-4"
                data-testid="button-popup-dismiss"
              >
                Later
              </Button>
            </div>
          </form>

          <p className="text-xs text-gray-500 mt-3 text-center">
            Free forever • No spam • Unsubscribe anytime
          </p>
        </CardContent>
      </Card>
    </div>
  );
}