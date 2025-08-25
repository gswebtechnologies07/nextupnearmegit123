import React, { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import SEOHead from "@/components/layout/seo-head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Calendar, 
  Share2, 
  Bell, 
  Star,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Users,
  Flag,
  Navigation,
  Heart
} from "lucide-react";
import { SiFacebook, SiInstagram, SiX, SiLinkedin } from "react-icons/si";
import { type Business } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import ScrollToTop from "@/components/ui/scroll-to-top";
import { SEOTemplates } from "@/lib/seo";
import { LocalBusinessSchema } from "@/components/seo/StructuredData";
import ShareModal from "@/components/ui/share-modal";
import NotificationModal from "@/components/ui/notification-modal";
import GoogleMap, { MapFallback } from "@/components/GoogleMap";
import NewsletterPopup from "@/components/shared/newsletter-popup";

export default function BusinessProfile() {
  const { id } = useParams<{ id: string }>();
  const [location] = useLocation();
  const { toast } = useToast();
  
  // Check if coming from featured listings page
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const source = urlParams.get('source');
  const isFromFeatured = source === 'featured';
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [flagDialogOpen, setFlagDialogOpen] = useState(false);
  const [alertEmail, setAlertEmail] = useState("");
  const [flagReason, setFlagReason] = useState("");
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(0);

  // Fetch business data from API
  const { data: business, isLoading, error } = useQuery({
    queryKey: ['/api/businesses', id],
    queryFn: async () => {
      const response = await fetch(`/api/businesses/${id}`);
      if (!response.ok) {
        throw new Error('Business not found');
      }
      return response.json();
    },
    enabled: !!id
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/businesses/${id}/like`, {});
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentLikes(data.likeCount);
      setHasLiked(true);
      toast({
        title: "Thank you!",
        description: `You liked ${business?.name}!`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not like this business. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Fetch businesses for navigation (all or featured based on source)
  const { data: allBusinesses = [] } = useQuery({
    queryKey: ['/api/businesses', isFromFeatured ? 'featured' : 'all'],
    queryFn: async () => {
      const url = isFromFeatured ? '/api/businesses?isFeatured=true&limit=100' : '/api/businesses';
      const response = await fetch(url);
      return response.json();
    }
  });

  // Find current business index and get previous/next
  const currentIndex = Array.isArray(allBusinesses) ? allBusinesses.findIndex((b: any) => b.id === id) : -1;
  const previousBusiness = currentIndex > 0 && Array.isArray(allBusinesses) ? allBusinesses[currentIndex - 1] : null;
  const nextBusiness = currentIndex < (Array.isArray(allBusinesses) ? allBusinesses.length - 1 : 0) && Array.isArray(allBusinesses) ? allBusinesses[currentIndex + 1] : null;

  // Set initial like count when business data loads
  React.useEffect(() => {
    if (business?.likeCount !== undefined) {
      setCurrentLikes(business.likeCount);
    }
  }, [business?.likeCount]);

  // Disabled old mock data query
  const { data: businessData, isLoading: oldIsLoading } = useQuery({
    queryKey: ['/api/businesses_old', id],
    queryFn: () => {
      return null;
    },
    enabled: false,
  }) as { data: any, isLoading: boolean };

  // Generate SEO data for business profile
  const seoData = business ? 
    SEOTemplates.businessProfile(
      business.name || 'Business',
      business.city || 'Unknown City',
      business.category || 'Business',
      business.openingDate ? 
        (typeof business.openingDate === 'string' ? business.openingDate : business.openingDate.toISOString()) 
        : 'Coming Soon'
    ) : 
    {
      title: "Business Profile | NextUpNearMe",
      description: "Discover new businesses opening soon near you on NextUpNearMe.",
      keywords: "business profile, opening soon, new businesses"
    };

  const alertMutation = useMutation({
    mutationFn: (email: string) =>
      apiRequest('/api/featured-alerts', 'POST', { 
        businessId: id, 
        email,
        category: business?.category 
      }),
    onSuccess: () => {
      toast({
        title: "Alert set successfully!",
        description: "You'll be notified when a featured spot becomes available in this category.",
      });
      setAlertDialogOpen(false);
      setAlertEmail("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to set alert. Please try again.",
        variant: "destructive",
      });
    },
  });

  const flagMutation = useMutation({
    mutationFn: (reason: string) =>
      apiRequest(`/api/businesses/${id}/flag`, 'POST', { reason }),
    onSuccess: () => {
      toast({
        title: "Report submitted",
        description: "Thank you for reporting this listing. We'll review it shortly.",
      });
      setFlagDialogOpen(false);
      setFlagReason("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle business upgrade to tier 2 ($9.99)
  const handleUpgrade = async () => {
    if (!business) return;
    
    setIsUpgrading(true);
    try {
      // Create payment intent for $9.99 tier 2 upgrade
      const response = await apiRequest("POST", "/api/create-payment-intent", {
        businessId: business.id,
        tier: "tier2",
        amount: 9.99
      });
      
      const { clientSecret } = await response.json();
      
      // Redirect to payment page with client secret
      window.location.href = `/payment?client_secret=${clientSecret}&business_id=${business.id}&tier=tier2&amount=9.99`;
      
    } catch (error) {
      console.error("Error creating payment intent:", error);
      toast({
        title: "Payment Error",
        description: "Unable to start upgrade process. Please try again.",
        variant: "destructive"
      });
      setIsUpgrading(false);
    }
  };

  // Navigation data - simplified since we're using real data now
  const navigation = null; // Disable navigation for now as MOCK_LISTINGS is not defined

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  // Error state
  if (error || !business) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">The business you're looking for doesn't exist.</h1>
          <Link href="/" className="inline-flex items-center px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Link>
        </div>
      </div>
    );
  }

  // Utility functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return "bg-green-100 text-green-800";
      case "featured": return "bg-blue-100 text-blue-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "coming_soon": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTierDisplayName = (tier: string) => {
    switch (tier) {
      case "tier1":
      case "free": return "Free";
      case "tier2": return "Enhanced";
      case "tier3": return "Featured";
      default: return tier;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "tier1":
      case "free": return "bg-gray-100 text-gray-800";
      case "tier2": return "bg-blue-100 text-blue-800";
      case "tier3": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Format dates
  const formatDate = (dateString: string | Date) => {
    if (!dateString) return "Date TBD";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Business profile content starts here
  return (
    <>
      <SEOHead seoData={seoData} />
      {/* Add LocalBusiness structured data for enhanced SEO */}
      {business && <LocalBusinessSchema business={business} />}
      <ScrollToTop />

      <div className="min-h-screen bg-gray-50">
        {/* Header Section */}
        <div className="bg-white shadow-sm border-b sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Mobile Layout */}
            <div className="md:hidden">
              {/* Top Row - Back link and Report */}
              <div className="flex items-center justify-between h-14 border-b border-gray-100">
                <Link 
                  href={isFromFeatured ? '/featured-listings' : `/city/${business.city.toLowerCase()}`}
                  className="flex items-center text-num-black hover:text-gray-700 transition-colors text-sm"
                >
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  {isFromFeatured ? 'Back to Featured Listings' : `Back to ${business.city}`}
                </Link>
                
                <Button
                  variant="outline"  
                  size="sm"
                  onClick={() => setFlagDialogOpen(true)}
                  className="flex items-center text-red-600 hover:text-red-700 px-2"
                >
                  <Flag className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Bottom Row - Navigation */}
              <div className="flex items-center justify-center h-12">
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!previousBusiness}
                    asChild={!!previousBusiness}
                    className="flex items-center px-3"
                  >
                    {previousBusiness ? (
                      <Link href={`/business/${previousBusiness.id}${isFromFeatured ? '?source=featured' : ''}`}>
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Link>
                    ) : (
                      <>
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </>
                    )}
                  </Button>
                  
                  <span className="text-sm text-gray-500 px-2">
                    {currentIndex + 1} of {allBusinesses.length}
                  </span>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!nextBusiness}
                    asChild={!!nextBusiness}
                    className="flex items-center px-3"
                  >
                    {nextBusiness ? (
                      <Link href={`/business/${nextBusiness.id}${isFromFeatured ? '?source=featured' : ''}`}>
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <>
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Desktop Layout */}
            <div className="hidden md:flex items-center justify-between h-16">
              <Link 
                href={isFromFeatured ? '/featured-listings' : `/city/${business.city.toLowerCase()}`}
                className="flex items-center text-num-black hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {isFromFeatured ? 'Back to Featured Listings' : `Back to ${business.city} Listings`}
              </Link>
              
              {/* Navigation arrows for browsing between businesses */}
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!previousBusiness}
                  asChild={!!previousBusiness}
                  className="flex items-center"
                >
                  {previousBusiness ? (
                    <Link href={`/business/${previousBusiness.id}${isFromFeatured ? '?source=featured' : ''}`}>
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Link>
                  ) : (
                    <>
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </>
                  )}
                </Button>
                
                <span className="text-sm text-gray-500 px-2">
                  {currentIndex + 1} of {allBusinesses.length}
                </span>
                
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!nextBusiness}
                  asChild={!!nextBusiness}
                  className="flex items-center"
                >
                  {nextBusiness ? (
                    <Link href={`/business/${nextBusiness.id}${isFromFeatured ? '?source=featured' : ''}`}>
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <>
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
              
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"  
                  size="sm"
                  onClick={() => setFlagDialogOpen(true)}
                  className="flex items-center text-red-600 hover:text-red-700"
                >
                  <Flag className="mr-2 h-4 w-4" />
                  Report
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              {/* Business Header */}
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-3 sm:space-y-0">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <CardTitle className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                          {business.name}
                        </CardTitle>
                        {business.tier === "tier3" && (
                          <Badge className={getTierColor(business.tier)}>
                            Featured
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 text-gray-600">
                        <Badge className={getStatusColor(business.status)}>
                          {business.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                        {business.openingDate && (
                          <span className="flex items-center text-sm">
                            <Calendar className="mr-1 h-4 w-4" />
                            Opens {formatDate(business.openingDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3 sm:space-y-4">
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <span className="text-sm sm:text-base text-gray-700 leading-relaxed">
                      {business.address}, {business.city}, {business.state} {business.zipCode}
                    </span>
                  </div>
                  
                  {business.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                      <a href={`tel:${business.phone}`} className="text-sm sm:text-base text-gray-700 hover:text-primary transition-colors">{business.phone}</a>
                    </div>
                  )}
                  
                  {business.email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                      <a href={`mailto:${business.email}`} className="text-sm sm:text-base text-gray-700 hover:text-primary transition-colors break-all">{business.email}</a>
                    </div>
                  )}
                  
                  {business.website && (
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                      <a 
                        href={business.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm sm:text-base text-teal-600 hover:text-teal-700 transition-colors break-all"
                      >
                        {business.website}
                      </a>
                    </div>
                  )}
                  
                  {/* Social Media Links */}
                  {(business.socialMedia?.facebook || business.socialMedia?.instagram || business.socialMedia?.twitter || business.socialMedia?.linkedin) && (
                    <div className="pt-4 border-t border-gray-200">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">Follow Us</h4>
                      <div className="flex space-x-3 sm:space-x-4">
                        {business.socialMedia?.facebook && (
                          <a 
                            href={business.socialMedia.facebook.startsWith('http') ? business.socialMedia.facebook : `https://${business.socialMedia.facebook}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 transition-colors"
                            title="Facebook"
                          >
                            <SiFacebook size={20} className="sm:w-6 sm:h-6" />
                          </a>
                        )}
                        {business.socialMedia?.instagram && (
                          <a 
                            href={business.socialMedia.instagram.startsWith('http') ? business.socialMedia.instagram : `https://${business.socialMedia.instagram}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-pink-600 hover:text-pink-800 transition-colors"
                            title="Instagram"
                          >
                            <SiInstagram size={20} className="sm:w-6 sm:h-6" />
                          </a>
                        )}
                        {business.socialMedia?.twitter && (
                          <a 
                            href={business.socialMedia.twitter.startsWith('http') ? business.socialMedia.twitter : `https://${business.socialMedia.twitter}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-black hover:text-gray-700 transition-colors"
                            title="X (Twitter)"
                          >
                            <SiX size={24} />
                          </a>
                        )}
                        {business.socialMedia?.linkedin && (
                          <a 
                            href={business.socialMedia.linkedin.startsWith('http') ? business.socialMedia.linkedin : `https://${business.socialMedia.linkedin}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-700 hover:text-blue-900 transition-colors"
                            title="LinkedIn"
                          >
                            <SiLinkedin size={24} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Image Gallery - Tier 2+ Only */}
              {(business.tier === "tier2" || business.tier === "tier3") && (
                <Card>
                  <CardHeader>
                    <CardTitle>Photos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* All tier 2+ businesses: Horizontal scroll */}
                    <div className="flex overflow-x-auto gap-3 md:gap-4 pb-4">
                      <div className="flex gap-3 md:gap-4 min-w-max">
                        <div 
                          className="aspect-square bg-gradient-to-br from-teal-100 to-teal-50 rounded-lg flex items-center justify-center min-w-[100px] w-[100px] md:min-w-[120px] md:w-[120px] cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => {/* TODO: Add photo expansion modal */}}
                        >
                          <span className="text-3xl md:text-4xl">🏢</span>
                        </div>
                        <div 
                          className="aspect-square bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center min-w-[100px] w-[100px] md:min-w-[120px] md:w-[120px] cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => {/* TODO: Add photo expansion modal */}}
                        >
                          <span className="text-3xl md:text-4xl">📸</span>
                        </div>
                        <div 
                          className="aspect-square bg-gradient-to-br from-green-100 to-green-50 rounded-lg flex items-center justify-center min-w-[100px] w-[100px] md:min-w-[120px] md:w-[120px] cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => {/* TODO: Add photo expansion modal */}}
                        >
                          <span className="text-3xl md:text-4xl">✨</span>
                        </div>
                        {business.tier === "tier3" && (
                          <>
                            <div 
                              className="aspect-square bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg flex items-center justify-center min-w-[100px] w-[100px] md:min-w-[120px] md:w-[120px] cursor-pointer hover:scale-105 transition-transform"
                              onClick={() => {/* TODO: Add photo expansion modal */}}
                            >
                              <span className="text-3xl md:text-4xl">⭐</span>
                            </div>
                            <div 
                              className="aspect-square bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg flex items-center justify-center min-w-[100px] w-[100px] md:min-w-[120px] md:w-[120px] cursor-pointer hover:scale-105 transition-transform"
                              onClick={() => {/* TODO: Add photo expansion modal */}}
                            >
                              <span className="text-3xl md:text-4xl">🎯</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Description */}
              {business.description && (
                <Card>
                  <CardHeader>
                    <CardTitle>About {business.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 leading-relaxed">{business.description}</p>
                  </CardContent>
                </Card>
              )}

              {/* Map Section - Only for Tier 2+ */}
              {(business.tier === "tier2" || business.tier === "tier3") && (
                <Card>
                  <CardHeader>
                    <CardTitle>Location</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <GoogleMap 
                      address={`${business.address}, ${business.city}, ${business.state} ${business.zipCode}`}
                      businessName={business.name}
                    />
                  </CardContent>
                </Card>
              )}
              
              {/* Tier 1 Map Upgrade Prompt */}
              {business.tier === "free" && (
                <Card>
                  <CardContent className="text-center py-8">
                    <MapFallback 
                      businessName={business.name}
                      onUpgrade={handleUpgrade}
                      isUpgrading={isUpgrading}
                    />
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4 sm:space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 sm:space-y-3">
                  <Button
                    onClick={() => setNotificationModalOpen(true)}
                    className="w-full flex items-center justify-center bg-teal-500 hover:bg-teal-600 text-sm sm:text-base py-2 sm:py-3"
                  >
                    <Bell className="mr-1 sm:mr-2 h-4 w-4" />
                    Get Notified When Open
                  </Button>
                  
                  <Button
                    onClick={() => likeMutation.mutate()}
                    disabled={hasLiked || likeMutation.isPending}
                    variant="outline"
                    className="w-full flex items-center justify-center hover:bg-red-50 border-red-200 text-red-600 hover:text-red-700 text-sm sm:text-base py-2 sm:py-3"
                  >
                    <Heart className={`mr-1 sm:mr-2 h-4 w-4 ${hasLiked ? 'fill-red-500 text-red-500' : ''}`} />
                    {hasLiked ? 'Liked!' : 'Like'} ({currentLikes})
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => setShareModalOpen(true)}
                    className="w-full flex items-center justify-center text-sm sm:text-base py-2 sm:py-3"
                  >
                    <Share2 className="mr-1 sm:mr-2 h-4 w-4" />
                    Share This Business
                  </Button>
                  
                  <NewsletterPopup defaultCity={business?.city || ""} variant="inline">
                    <Button
                      variant="outline"
                      className="w-full flex items-center justify-center border-teal-600 text-teal-600 hover:bg-teal-50 text-sm sm:text-base py-2 sm:py-3"
                    >
                      <Mail className="mr-1 sm:mr-2 h-4 w-4" />
                      Monthly Newsletter
                    </Button>
                  </NewsletterPopup>
                </CardContent>
              </Card>

              {/* Business Category */}
              <Card>
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg">Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="secondary" className="text-xs sm:text-sm">
                    {business.category}
                  </Badge>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ShareModal 
        isOpen={shareModalOpen} 
        onClose={() => setShareModalOpen(false)}
        business={business}
      />
      
      <NotificationModal 
        isOpen={notificationModalOpen}
        onClose={() => setNotificationModalOpen(false)}
        business={business}
      />

      {/* Flag Dialog */}
      <Dialog open={flagDialogOpen} onOpenChange={setFlagDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report This Listing</DialogTitle>
            <DialogDescription>
              Help us maintain quality by reporting inaccurate information.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="flag-reason">Reason for reporting</Label>
              <Input
                id="flag-reason"
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                placeholder="Please describe the issue..."
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setFlagDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => flagMutation.mutate(flagReason)}
                disabled={!flagReason.trim() || flagMutation.isPending}
                className="bg-red-500 hover:bg-red-600"
              >
                {flagMutation.isPending ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
