import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface NewsletterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
}

const CITIES = [
  "Atlanta, GA", "Austin, TX", "Boston, MA", "Chicago, IL", "Dallas, TX",
  "Denver, CO", "Houston, TX", "Los Angeles, CA", "Miami, FL", "New York, NY",
  "Philadelphia, PA", "Phoenix, AZ", "Portland, OR", "San Diego, CA", 
  "San Francisco, CA", "Seattle, WA", "Washington, DC"
];

export default function NewsletterModal({ 
  open, 
  onOpenChange, 
  title = "Be the First to Know",
  description = "Get weekly updates about new businesses and events in your city."
}: NewsletterModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const subscribeToNewsletter = useMutation({
    mutationFn: async (data: { name: string; email: string; city: string }) => {
      const response = await apiRequest("POST", "/api/weekly-digest", data);
      return response.json();
    },
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "Successfully subscribed!",
        description: "You'll receive weekly updates about new businesses in your area.",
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
      <DialogContent className="sm:max-w-md" data-testid="newsletter-modal">
        {!isSuccess ? (
          <>
            <DialogHeader>
              <div className="flex items-center space-x-2 mb-2">
                <Bell className="text-primary" size={24} />
                <DialogTitle className="text-xl">{title}</DialogTitle>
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
              
              <div>
                <Label htmlFor="city">Preferred City</Label>
                <Select value={city} onValueChange={setCity} required>
                  <SelectTrigger data-testid="select-newsletter-city">
                    <SelectValue placeholder="Select your city" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITIES.map((cityOption) => (
                      <SelectItem key={cityOption} value={cityOption}>
                        {cityOption}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1"
                  data-testid="button-newsletter-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary/90"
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
              Welcome to NextUpNearMe! You'll receive your first weekly digest soon with exciting new businesses and events in {city}.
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