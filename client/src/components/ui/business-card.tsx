import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, ExternalLink } from "lucide-react";
import { type Business } from "@shared/schema";
import { Link } from "wouter";

interface BusinessCardProps {
  business: Business;
  isFeatured?: boolean;
  isRecent?: boolean;
}

export default function BusinessCard({ business, isFeatured = false, isRecent = false }: BusinessCardProps) {
  const actuallyFeatured = isFeatured || business.isFeatured || business.tier === "tier3" || business.status === "active_featured";
  const actuallyRecent = isRecent || business.isJustOpened || business.status === "recently_opened";
  
  // Only show cards for active businesses
  const isVisible = ["active_free", "active_featured", "active_basic", "active_sponsored", "recently_opened"].includes(business.status);

  if (!isVisible) return null;

  return (
    <Link href={`/business/${business.id}`}>
      <Card className="group cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02]" data-testid={`business-card-${business.id}`}>
        <div className="relative">
          {/* Business Image */}
          <div className="w-full h-48 bg-gradient-to-r from-blue-500 to-purple-600 relative overflow-hidden">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {actuallyFeatured && (
                    <Badge className="bg-gradient-to-r from-accent to-accent/80 text-white">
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
                <ExternalLink className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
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
            
            {business.description && (
              <p className="text-gray-600 text-sm line-clamp-2">
                {business.description}
              </p>
            )}
            
            {business.specialOffers && (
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
