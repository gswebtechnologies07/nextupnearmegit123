import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bell, CheckCircle, MapPin, X } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface NewsletterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
}



export default function NewsletterModal({ 
  open, 
  onOpenChange, 
  title = "Be the First to Know",
  description = "Get free monthly updates about new businesses and events in your city."
}: NewsletterModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { toast } = useToast();

  // Fetch city suggestions
  const { data: locationSuggestions = [] } = useQuery({
    queryKey: ['/api/search/locations', city],
    enabled: city.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Filter and limit suggestions
  const suggestions = useMemo(() => {
    if (!city || city.length < 2) return [];
    return locationSuggestions.slice(0, 5);
  }, [locationSuggestions, city]);

  const subscribeToNewsletter = useMutation({
    mutationFn: async (data: { name: string; email: string; city: string }) => {
      const response = await apiRequest("POST", "/api/monthly-digest", data);
      return response.json();
    },
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "Successfully subscribed!",
        description: "You'll receive monthly updates about new businesses in your area on the 1st of each month.",
      });
    },
    onError: () => {
      toast({
        title: "Subscription failed",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email && city) {
      subscribeToNewsletter.mutate({ name, email, city });
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    setName("");
    setEmail("");
    setCity("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto" data-testid="newsletter-modal">
        {!isSuccess ? (
          <>
            <DialogHeader>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Bell className="text-primary" size={24} />
                  <DialogTitle className="text-xl">{title}</DialogTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="h-6 w-6 p-0 hover:bg-gray-100"
                  data-testid="button-newsletter-close-x"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <DialogDescription>
                {description}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  data-testid="input-newsletter-name"
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-newsletter-email"
                />
              </div>
              
              <div className="relative">
                <Label htmlFor="city">Preferred City</Label>
                <Input
                  id="city"
                  type="text"
                  placeholder="Enter your city"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  required
                  data-testid="input-newsletter-city"
                />
                
                {/* City Suggestions */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                    {suggestions.map((suggestion: any, index: number) => (
                      <button
                        key={index}
                        type="button"
                        className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center"
                        onClick={() => {
                          setCity(suggestion.formatted_address || suggestion.description || suggestion.place_name);
                          setShowSuggestions(false);
                        }}
                      >
                        <MapPin size={16} className="text-gray-400 mr-2 flex-shrink-0" />
                        <span className="text-sm">
                          {suggestion.formatted_address || suggestion.description || suggestion.place_name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="w-full sm:flex-1 order-2 sm:order-1"
                  data-testid="button-newsletter-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="w-full sm:flex-1 bg-primary hover:bg-primary/90 order-1 sm:order-2"
                  disabled={subscribeToNewsletter.isPending || !name || !email || !city}
                  data-testid="button-newsletter-subscribe"
                >
                  {subscribeToNewsletter.isPending ? "Subscribing..." : "Get Notified"}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-6" data-testid="newsletter-success">
            <CheckCircle className="mx-auto text-green-500 mb-4" size={48} />
            <DialogTitle className="text-xl text-green-700 mb-2">
              You're all set!
            </DialogTitle>
            <DialogDescription>
              Welcome to NextUpNearMe! You'll receive your first monthly digest soon with exciting new businesses and events in {city}.
            </DialogDescription>
            <Button
              onClick={handleClose}
              className="mt-4 bg-primary hover:bg-primary/90"
              data-testid="button-newsletter-close"
            >
              Great!
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}