import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Calendar, Star, ExternalLink, Lock, Phone, Mail, Globe, Share2 } from "lucide-react";
import { type Business } from "@shared/schema";
import { Link } from "wouter";
import { useState } from "react";

interface BusinessCardProps {
  business: Business;
  isFeatured?: boolean;
  isRecent?: boolean;
}

export default function BusinessCard({ business, isFeatured = false, isRecent = false }: BusinessCardProps) {
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const actuallyFeatured = isFeatured || business.isFeatured || business.tier === "tier3" || business.status === "active_featured";
  const actuallyRecent = isRecent || business.isJustOpened || business.status === "recently_opened";
  
  // Only show cards for active businesses
  const isVisible = ["active_free", "active_featured", "active_basic", "active_sponsored", "recently_opened"].includes(business.status);

  if (!isVisible) return null;

  const handleShare = (platform: string) => {
    const url = `${window.location.origin}/business/${business.id}`;
    const text = `Check out ${business.name} on NextUpNearMe! ${business.description ? business.description.substring(0, 100) + '...' : 'A great local business.'}`;
    
    const shareUrls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      email: `mailto:?subject=${encodeURIComponent(`Check out ${business.name}`)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    };

    if (shareUrls[platform]) {
      if (platform === 'email') {
        window.location.href = shareUrls[platform];
      } else {
        window.open(shareUrls[platform], '_blank', 'width=600,height=400');
      }
    }
    setShareDialogOpen(false);
  };

  return (
    <Link href={`/business/${business.id}`}>
      <Card className="group cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02]" data-testid={`business-card-${business.id}`}>
        <div className="relative">
          {/* Business Image - Enhanced for Tier 2+, basic for Free */}
          <div className="w-full h-48 bg-gradient-to-r from-gray-500 to-gray-600 relative overflow-hidden">
            {/* Images/Logo Upload - Only for Tier 2+ */}
            {(business.tier === 'tier2' || business.tier === 'tier3') && business.images && business.images.length > 0 ? (
              <img 
                src={business.images[0]} 
                alt={business.name}
                className="w-full h-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {/* Badge Display - Only for Tier 3 (Featured) */}
                  {actuallyFeatured && business.tier === 'tier3' && (
                    <Badge className="bg-yellow-500 text-yellow-900">
                      <Star className="w-3 h-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                  {actuallyRecent && (
                    <Badge className="bg-green-100 text-green-800">
                      Just Opened!
                    </Badge>
                  )}
                </div>
                <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
                  <DialogTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShareDialogOpen(true);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20 rounded p-1"
                      data-testid={`button-share-${business.id}`}
                    >
                      <Share2 className="w-4 h-4 text-white" />
                    </button>
                  </DialogTrigger>
                  <DialogContent onClick={(e) => e.stopPropagation()}>
                    <DialogHeader>
                      <DialogTitle>Share {business.name}</DialogTitle>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleShare('facebook')}
                        data-testid={`button-share-facebook-${business.id}`}
                      >
                        Facebook
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleShare('twitter')}
                        data-testid={`button-share-twitter-${business.id}`}
                      >
                        Twitter
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleShare('email')}
                        data-testid={`button-share-email-${business.id}`}
                      >
                        Email
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleShare('whatsapp')}
                        data-testid={`button-share-whatsapp-${business.id}`}
                      >
                        WhatsApp
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </div>
        
        <CardContent className="p-6">
          <div className="space-y-3">
            <div>
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors" data-testid={`business-name-${business.id}`}>
                {business.name}
              </h3>
              <p className="text-sm text-gray-600 font-medium" data-testid={`business-category-${business.id}`}>
                {business.category}
              </p>
            </div>
            
            <div className="flex items-center text-gray-500 text-sm">
              <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
              <span className="truncate" data-testid={`business-address-${business.id}`}>
                {business.city}, {business.state}
              </span>
            </div>
            
            {business.openingDate && (
              <div className="flex items-center text-gray-500 text-sm">
                <Calendar className="w-4 h-4 mr-1 flex-shrink-0" />
                <span>
                  {actuallyRecent ? "Opened recently" : 
                   new Date(business.openingDate) > new Date() ? 
                   `Opening ${new Date(business.openingDate).toLocaleDateString()}` : 
                   "Now Open"}
                </span>
              </div>
            )}
            
            {/* Description - Only for Tier 2+ (Basic Paid and Featured) */}
            {business.description && (business.tier === 'tier2' || business.tier === 'tier3') && (
              <p className="text-gray-600 text-sm line-clamp-2" data-testid={`business-description-${business.id}`}>
                {business.description}
              </p>
            )}
            
            {/* Contact Information Display - Only for Tier 2+ */}
            {(business.tier === 'tier2' || business.tier === 'tier3') && (business.phone || business.email || business.website) && (
              <div className="space-y-1">
                {business.phone && (
                  <div className="flex items-center text-gray-600 text-sm">
                    <Phone className="w-3 h-3 mr-2 flex-shrink-0" />
                    <span className="truncate">{business.phone}</span>
                  </div>
                )}
                {business.email && (
                  <div className="flex items-center text-gray-600 text-sm">
                    <Mail className="w-3 h-3 mr-2 flex-shrink-0" />
                    <span className="truncate">{business.email}</span>
                  </div>
                )}
                {business.website && (
                  <div className="flex items-center text-gray-600 text-sm">
                    <Globe className="w-3 h-3 mr-2 flex-shrink-0" />
                    <span className="truncate">{business.website}</span>
                  </div>
                )}
              </div>
            )}
            
            {/* Free Tier Restriction Notice - Only for Free listings */}
            {business.tier === 'free' && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <div className="flex items-center text-gray-600 text-sm">
                  <Lock className="w-3 h-3 mr-2 flex-shrink-0" />
                  <span>Contact details available with paid upgrade</span>
                </div>
              </div>
            )}
            
            {/* Special Offers - Only for Tier 2+ */}
            {business.specialOffers && (business.tier === 'tier2' || business.tier === 'tier3') && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-amber-800 text-sm font-medium">
                  🎉 {business.specialOffers}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
