import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bell, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Business {
  id: string;
  name: string;
  city?: string;
  state?: string;
  location?: string;
}

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: Business;
}

export default function NotificationModal({ isOpen, onClose, business }: NotificationModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  // Pre-populate city from business data
  const businessLocation = business.location || (business.city && business.state ? `${business.city}, ${business.state}` : '');

  const notificationMutation = useMutation({
    mutationFn: async (data: { name: string; email: string; businessId: string }) => {
      return await apiRequest("POST", "/api/notifications", data);
    },
    onSuccess: () => {
      toast({
        title: "Notification Set!",
        description: `We'll notify you at ${email} when ${business.name} opens.`,
      });
      setName("");
      setEmail("");
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set up notification. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both your name and email address.",
        variant: "destructive",
      });
      return;
    }

    notificationMutation.mutate({
      name: name.trim(),
      email: email.trim(),
      businessId: business.id,
    });
  };

  const handleClose = () => {
    setName("");
    setEmail("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-num-teal" />
            Get Notified When {business.name} Opens
          </DialogTitle>
          <DialogDescription>
            We'll send you an email notification when this business opens so you don't miss out!
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Business Info */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-900">{business.name}</h4>
            {businessLocation && (
              <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                <MapPin className="w-3 h-3" />
                {businessLocation}
              </div>
            )}
          </div>

          {/* Name Input */}
          <div className="space-y-2">
            <Label htmlFor="notification-name">Your Name *</Label>
            <Input
              id="notification-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-testid="input-notification-name"
            />
          </div>

          {/* Email Input */}
          <div className="space-y-2">
            <Label htmlFor="notification-email">Email Address *</Label>
            <Input
              id="notification-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="input-notification-email"
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              data-testid="button-cancel-notification"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-num-teal hover:bg-num-teal/90 text-white"
              disabled={notificationMutation.isPending}
              data-testid="button-submit-notification"
            >
              {notificationMutation.isPending ? "Setting Up..." : "Notify Me"}
            </Button>
          </div>
        </form>

        <p className="text-xs text-gray-500 text-center mt-2">
          We'll only use your email to notify you about this business. No spam, ever.
        </p>
      </DialogContent>
    </Dialog>
  );
}