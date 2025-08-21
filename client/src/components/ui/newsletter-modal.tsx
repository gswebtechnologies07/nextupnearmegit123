import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bell, CheckCircle, X } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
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
  title = "Get Your Monthly Newsletter",
  description = "Free. No spam. Unsubscribe anytime."
}: NewsletterModalProps) {
  const [email, setEmail] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const subscribeToNewsletter = useMutation({
    mutationFn: async (data: { email: string }) => {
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
    if (email) {
      subscribeToNewsletter.mutate({ email });
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    setEmail("");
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
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="email" className="text-base font-medium">Your Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-2 h-12 text-base"
                  data-testid="input-newsletter-email"
                />
              </div>
              
              <Button
                type="submit"
                className="w-full h-12 bg-primary hover:bg-primary/90 text-base font-medium"
                disabled={subscribeToNewsletter.isPending || !email}
                data-testid="button-newsletter-subscribe"
              >
                {subscribeToNewsletter.isPending ? "Subscribing..." : "Subscribe"}
              </Button>
              
              <div className="text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleClose}
                  className="text-gray-500 hover:text-gray-700"
                  data-testid="button-newsletter-cancel"
                >
                  Maybe later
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
              Welcome to NextUpNearMe! You'll receive your first monthly newsletter with exciting new businesses and events in your area.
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