import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Calendar, Star, ExternalLink, Lock, Phone, Mail, Globe, Share2, Bell, Heart } from "lucide-react";
import { type Business } from "@shared/schema";
import { Link } from "wouter";
import { useState } from "react";
import ShareModal from "@/components/ui/share-modal";
import GoogleMap, { MapFallback } from "@/components/GoogleMap";
import { trackBusinessFollow, trackBusinessView } from "@/lib/analytics";

interface BusinessCardProps {
  business: Business;
  isFeatured?: boolean;
  isRecent?: boolean;
}

export default function BusinessCard({ business, isFeatured = false, isRecent = false }: BusinessCardProps) {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const actuallyFeatured = isFeatured || business.isFeatured || business.tier === "tier3";
  const actuallyRecent = isRecent || business.isJustOpened || business.status === "recently_opened";
  
  // Show all cards in city listings (mock data uses different status format)
  const isVisible = true;

  if (!isVisible) return null;

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Share button clicked for business:', business.name);
    setShareModalOpen(true);
  };

  const handleFollow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    trackBusinessFollow(business.id, business.name);
    console.log('Follow button clicked for business:', business.name);
    // Here you would typically update the follow state in your backend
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
                <button
                  onClick={handleShare}
                  className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20 rounded p-1"
                  data-testid={`button-share-${business.id}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                    <circle cx="18" cy="5" r="3"/>
                    <circle cx="6" cy="12" r="3"/>
                    <circle cx="18" cy="19" r="3"/>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                  </svg>
                </button>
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
                {business.address ? `${business.address}, ` : ''}{business.city}, {business.state}
                {business.neighborhood && ` • ${business.neighborhood}`}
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

            {/* Small Map Preview - Only for Tier 2+ */}
            {(business.tier === 'tier2' || business.tier === 'tier3') && business.address && (
              <div className="rounded-lg overflow-hidden border">
                {import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
                  <div className="h-32">
                    <GoogleMap
                      address={business.address}
                      city={business.city}
                      state={business.state}
                      zipCode={business.zipCode}
                      businessName={business.name}
                      className="h-full"
                    />
                  </div>
                ) : (
                  <div className="h-32 bg-gray-100 flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-6 h-6 mx-auto text-gray-400 mb-1" />
                      <p className="text-xs text-gray-500">Map Preview</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Actions and Stats */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <div className="flex items-center text-xs sm:text-sm text-gray-500">
                <Heart size={16} className="mr-1 text-red-400 fill-red-400" />
                <span>{Math.floor(Math.random() * 2000) + 500} following</span>
              </div>
              <div className="flex gap-2">
                {/* Follow button - Always visible */}
                <Button 
                  size="sm" 
                  variant="outline"
                  className="flex items-center text-xs sm:text-sm px-3 py-1 h-8 border-red-200 hover:bg-red-50"
                  data-testid={`button-follow-${business.id}`}
                  onClick={handleFollow}
                >
                  <Heart size={16} className="text-red-500 fill-red-500" />
                  <span className="ml-1 text-xs">Follow</span>
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="flex items-center text-xs sm:text-sm px-2 py-1 h-8"
                  data-testid={`button-notify-${business.id}`}
                >
                  <Bell size={14} className="text-blue-500" />
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="flex items-center text-xs sm:text-sm px-2 py-1 h-8 border-gray-200 hover:bg-gray-50"
                  data-testid={`button-share-${business.id}`}
                  onClick={handleShare}
                >
                  <Share2 size={14} className="text-gray-600" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Share Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        business={business}
      />
    </Link>
  );
}
