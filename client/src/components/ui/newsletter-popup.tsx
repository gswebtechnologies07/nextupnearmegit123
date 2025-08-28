import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Mail } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function NewsletterPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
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
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-sm" data-testid="newsletter-popup">
      <Card className="border-2 border-num-teal shadow-2xl bg-white animate-slide-up">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="bg-num-teal rounded-full p-2">
                <Mail className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-black text-sm">Get Free Monthly Updates</h4>
                <p className="text-xs text-gray-600">Never miss new openings in your city</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-6 w-6 p-0 hover:bg-gray-100"
              data-testid="button-close-popup"
            >
              <X size={14} className="text-gray-500" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="popup-name" className="text-xs text-gray-700">Your Name</Label>
              <Input
                id="popup-name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-sm border-gray-300 focus:border-num-teal mt-1"
                data-testid="input-popup-name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="popup-email" className="text-xs text-gray-700">Email Address</Label>
              <Input
                id="popup-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-sm border-gray-300 focus:border-num-teal mt-1"
                data-testid="input-popup-email"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="popup-city" className="text-xs text-gray-700">Your City</Label>
              <Input
                id="popup-city"
                type="text"
                placeholder="Enter your city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="text-sm border-gray-300 focus:border-num-teal mt-1"
                data-testid="input-popup-city"
                required
              />
            </div>
            
            <div className="flex gap-2 pt-2">
              <Button
                type="submit"
                disabled={isSubmitting || !name || !email || !city}
                className="bg-num-teal hover:bg-num-dark-teal text-white text-sm px-4 py-2 flex-1"
                data-testid="button-popup-subscribe"
              >
                {isSubmitting ? "Subscribing..." : "Subscribe"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 text-sm px-3 py-2"
                data-testid="button-popup-dismiss"
              >
                Later
              </Button>
            </div>
          </form>

          <p className="text-xs text-gray-500 mt-2 text-center">
            Monthly digest • Unsubscribe anytime
          </p>
        </CardContent>
      </Card>
    </div>
  );
}