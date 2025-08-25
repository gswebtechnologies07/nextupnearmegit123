import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Share2, Bell, Building, MapPin, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SEOHead from "@/components/layout/seo-head";

interface FeaturedBusiness {
  id: string;
  name: string;
  category: string;
  city: string;
  state: string;
  openingDate: string;
  tier: string;
  isFeatured: boolean;
  listingType: 'business' | 'event';
  eventDate?: string;
  eventEndDate?: string;
  image?: string;
  description?: string;
}

export default function AllFeaturedListings() {
  const [, setLocation] = useLocation();

  // Fetch all featured businesses and events
  const { data: featuredListings = [], isLoading } = useQuery<FeaturedBusiness[]>({
    queryKey: ['/api/businesses', 'all-featured'],
    queryFn: async () => {
      const response = await fetch('/api/businesses?isFeatured=true&limit=100');
      const data = await response.json();
      return data;
    }
  });

  const handleGoBack = () => {
    setLocation('/');
  };

  // SEO data for the page
  const seoData = {
    title: "All Featured Listings - NextUpNearMe",
    description: "Discover premium businesses and events with enhanced visibility across all cities",
    keywords: "featured businesses, premium listings, events, NextUpNearMe",
    canonical: "https://www.nextupnearme.com/featured-listings",
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Featured Listings",
      "description": "Premium businesses and events with enhanced visibility",
      "url": "https://www.nextupnearme.com/featured-listings"
    }
  };

  if (isLoading) {
    return (
      <>
        <SEOHead seoData={seoData} />
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-white via-teal-50/30 to-indigo-50/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleGoBack}
                className="flex items-center gap-2"
                data-testid="button-back"
              >
                <ArrowLeft size={16} />
                Back
              </Button>
            </div>

            {/* Loading Grid */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-num-black mb-4">
                All Featured Listings
              </h1>
              <p className="text-lg text-num-medium-gray">
                Loading featured businesses and events...
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse bg-white rounded-2xl shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <div className="h-8 bg-gray-200 rounded flex-1"></div>
                      <div className="h-8 w-8 bg-gray-200 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <SEOHead seoData={seoData} />
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-white via-teal-50/30 to-indigo-50/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGoBack}
              className="flex items-center gap-2"
              data-testid="button-back"
            >
              <ArrowLeft size={16} />
              Back
            </Button>
          </div>

          {/* Page Title */}
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-num-black mb-4" data-testid="page-title">
              All Featured Listings ({featuredListings.length})
            </h1>
            <p className="text-lg text-num-medium-gray max-w-2xl mx-auto">
              Discover premium businesses and events with enhanced visibility across all cities
            </p>
          </div>

          {/* Featured Listings Grid */}
          {featuredListings.length === 0 ? (
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl flex items-center justify-center">
                <div className="text-4xl">⭐</div>
              </div>
              <h3 className="text-2xl font-bold text-dark-navy mb-3">
                No Featured Listings Yet
              </h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                Featured listings will appear here when businesses upgrade to premium tiers for enhanced visibility.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="featured-listings-grid">
              {featuredListings.map((listing) => (
                <Card 
                  key={listing.id} 
                  className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 overflow-hidden cursor-pointer"
                  data-testid={`featured-listing-card-${listing.id}`}
                >
                  <CardContent className="p-0">
                    {/* Image/Icon Header */}
                    <div className="h-40 bg-gradient-to-br from-teal-50 to-indigo-50 flex items-center justify-center relative">
                      <div className="text-5xl">
                        {listing.image || (listing.listingType === 'event' ? '🎉' : '🏢')}
                      </div>
                      {/* Featured Badge */}
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-orange-500 text-white font-medium px-2 py-1 text-xs">
                          Featured
                        </Badge>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      {/* Business Info */}
                      <div className="mb-4">
                        <h3 className="font-bold text-lg text-num-black mb-2 line-clamp-1" data-testid={`business-name-${listing.id}`}>
                          {listing.name}
                        </h3>
                        
                        {/* Category Badge */}
                        <Badge variant="secondary" className="mb-3 bg-gray-100 text-gray-700">
                          {listing.category}
                        </Badge>

                        {/* Location */}
                        <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
                          <MapPin size={14} />
                          <span data-testid={`business-location-${listing.id}`}>
                            {listing.city}{listing.state ? `, ${listing.state}` : ''}
                          </span>
                        </div>

                        {/* Date Info */}
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Calendar size={14} />
                          <span>
                            {listing.listingType === 'event' 
                              ? `Event: ${listing.eventDate ? new Date(listing.eventDate).toLocaleDateString() : 'TBD'}`
                              : `Opening: ${listing.openingDate ? new Date(listing.openingDate).toLocaleDateString() : 'Soon'}`
                            }
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      {listing.description && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                          {listing.description}
                        </p>
                      )}

                      {/* Action Icons */}
                      <div className="flex items-center justify-center gap-8 pt-4 pb-2" data-testid={`business-actions-${listing.id}`}>
                        <button
                          className="flex flex-col items-center gap-1 text-gray-500 hover:text-red-500 transition-colors"
                          data-testid={`button-like-${listing.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            // Handle like action
                          }}
                        >
                          <Heart size={18} />
                          <span className="text-xs">Like</span>
                        </button>
                        
                        <button
                          className="flex flex-col items-center gap-1 text-gray-500 hover:text-blue-500 transition-colors"
                          data-testid={`button-share-${listing.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            // Handle share action
                          }}
                        >
                          <Share2 size={18} />
                          <span className="text-xs">Share</span>
                        </button>
                        
                        <button
                          className="flex flex-col items-center gap-1 text-gray-500 hover:text-yellow-500 transition-colors"
                          data-testid={`button-notify-${listing.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            // Handle notify action
                          }}
                        >
                          <Bell size={18} />
                          <span className="text-xs">Notify</span>
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Summary Stats */}
          <div className="mt-12 text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
              <Building size={16} className="text-gray-400" />
              <span>
                Showing {featuredListings.length} featured {featuredListings.length === 1 ? 'listing' : 'listings'}
              </span>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}