import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bell, Share } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Business } from "@shared/schema";

interface BusinessCardProps {
  business: Business;
  isFeatured?: boolean;
  isRecent?: boolean;
}

export default function BusinessCard({ business, isFeatured = false, isRecent = false }: BusinessCardProps) {
  const [isNotified, setIsNotified] = useState(false);
  const { toast } = useToast();

  const handleNotifyMe = async () => {
    try {
      // TODO: Replace with actual user email or prompt for email
      const email = "user@example.com";
      
      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: business.id,
          email: email,
        }),
      });

      if (response.ok) {
        setIsNotified(true);
        toast({
          title: "Notification set!",
          description: "You'll be notified when this business opens.",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Failed to set notification",
          description: error.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: business.name,
        text: `Check out ${business.name} opening soon in ${business.city}`,
        url: window.location.origin + `/businesses/${business.id}`,
      });
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.origin + `/businesses/${business.id}`);
      toast({
        title: "Link copied!",
        description: "Business link copied to clipboard.",
      });
    }
  };

  const getStatusBadge = () => {
    // Priority order: Featured > Just Opened > Opening Soon
    if (isFeatured || business.isFeatured || business.tier === 3) {
      return <span className="bg-accent-lime text-dark-navy px-3 py-1 rounded-full text-sm font-semibold">✨ Featured</span>;
    }
    if (isRecent || business.isJustOpened) {
      return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">Just Opened</span>;
    }
    if (business.openingDate) {
      const openingDate = new Date(business.openingDate);
      const now = new Date();
      if (openingDate > now) {
        return <span className="bg-amber-custom text-white px-3 py-1 rounded-full text-sm font-semibold">Opening Soon</span>;
      }
    }
    return null;
  };

  const getOpeningText = () => {
    if (business.isJustOpened) {
      return <p className="text-green-600 font-semibold mb-4">Opened recently</p>;
    }
    if (business.openingDate) {
      const openingDate = new Date(business.openingDate);
      const now = new Date();
      if (openingDate > now) {
        return <p className="text-primary-blue font-semibold mb-4">Opening {openingDate.toLocaleDateString()}</p>;
      }
    }
    return <p className="text-slate-500 font-semibold mb-4">Opening date TBA</p>;
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
      data-testid={`business-card-${business.id}`}
    >
      {/* Placeholder image - in production, use business.images[0] */}
      <img 
        src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400" 
        alt={business.name}
        className="w-full h-48 object-cover"
        data-testid={`business-image-${business.id}`}
      />
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          {getStatusBadge()}
        </div>
        
        <h3 className="text-xl font-bold text-dark-navy mb-2" data-testid={`business-name-${business.id}`}>
          {business.name}
        </h3>
        <p className="text-slate-custom mb-2" data-testid={`business-category-${business.id}`}>
          {business.category}
        </p>
        <p className="text-slate-500 mb-4" data-testid={`business-address-${business.id}`}>
          {business.address}, {business.city}, {business.state}
        </p>
        
        {getOpeningText()}
        
        <div className="flex gap-3">
          <Button
            onClick={handleNotifyMe}
            disabled={isNotified}
            className={`flex-1 ${
              isNotified 
                ? "bg-green-500 hover:bg-green-500" 
                : "bg-primary-blue hover:bg-blue-600"
            } text-white py-2 px-4 rounded-lg font-semibold transition-colors`}
            data-testid={`button-notify-${business.id}`}
          >
            <Bell className="w-4 h-4 mr-2" />
            {isNotified ? "Notified!" : "Notify Me"}
          </Button>
          <Button
            variant="outline"
            onClick={handleShare}
            className="bg-gray-100 hover:bg-gray-200 text-slate-custom py-2 px-4 rounded-lg transition-colors"
            data-testid={`button-share-${business.id}`}
          >
            <Share className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
