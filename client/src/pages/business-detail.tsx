import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Phone, 
  Mail, 
  Globe, 
  Star,
  ArrowLeft,
  Share2,
  Heart,
  Navigation,
  Users,
  TrendingUp
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { PageSEO } from "@/components/seo/PageSEO";
import { LocalBusinessSchema, BreadcrumbSchema } from "@/components/seo/StructuredData";
import ShareModal from "@/components/ui/share-modal";
import type { Business } from "@shared/schema";

export default function BusinessDetail() {
  const [match, params] = useRoute("/business/:id");
  const [showShareModal, setShowShareModal] = useState(false);
  
  if (!match || !params?.id) {
    return <div>Business not found</div>;
  }

  const { data: business, isLoading, error } = useQuery({
    queryKey: ['/api/businesses', params.id],
    queryFn: () => apiRequest('GET', `/api/businesses/${params.id}`).then(res => res.json()),
    retry: 1
  });

  // Query related businesses in same category/city
  const { data: relatedBusinesses } = useQuery({
    queryKey: ['/api/businesses/related', params.id],
    queryFn: () => apiRequest('GET', `/api/businesses?category=${business?.category}&city=${business?.city}&limit=6`).then(res => res.json()),
    enabled: !!business
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-48 bg-gray-200 rounded"></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Business Not Found</h1>
          <p className="text-gray-600 mb-6">Sorry, we couldn't find the business you're looking for.</p>
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const seoTitle = `${business.name} - ${business.category} in ${business.city}${business.state ? `, ${business.state}` : ''} | NextUpNearMe`;
  const seoDescription = business.description 
    ? `${business.description.substring(0, 150)}...` 
    : `Discover ${business.name}, a ${business.subcategory || business.category.toLowerCase()} ${business.status === 'recently_opened' ? 'recently opened' : 'opening soon'} in ${business.city}${business.state ? `, ${business.state}` : ''}. Get exclusive early access and updates.`;

  const breadcrumbs = [
    { name: "Home", url: "https://www.nextupnearme.com" },
    { name: business.city, url: `https://www.nextupnearme.com/all-cities/${business.city.toLowerCase().replace(' ', '-')}` },
    { name: business.category, url: `https://www.nextupnearme.com/categories/${business.category.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}` },
    { name: business.name, url: `https://www.nextupnearme.com/business/${business.id}` }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'recently_opened':
        return <Badge className="bg-green-100 text-green-800">Recently Opened</Badge>;
      case 'coming_soon':
        return <Badge className="bg-blue-100 text-blue-800">Coming Soon</Badge>;
      case 'featured':
        return <Badge className="bg-purple-100 text-purple-800">Featured</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTierBadge = (tier: number) => {
    if (tier === 3) return <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">Featured</Badge>;
    if (tier === 2) return <Badge className="bg-blue-100 text-blue-800">Enhanced</Badge>;
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageSEO 
        title={seoTitle}
        description={seoDescription}
        canonical={`https://www.nextupnearme.com/business/${business.id}`}
        image={business.images?.[0] || `https://www.nextupnearme.com/og-image.png`}
        keywords={`${business.name}, ${business.category}, ${business.subcategory || ''}, ${business.city}, ${business.state || ''}, opening soon, new business`}
      />
      <LocalBusinessSchema business={business} />
      <BreadcrumbSchema items={breadcrumbs} />
      
      <Header />

      {/* Hero Section */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
            <Link href="/" className="hover:text-teal-600">Home</Link>
            <span>/</span>
            <Link href={`/all-cities/${business.city.toLowerCase().replace(' ', '-')}`} className="hover:text-teal-600">
              {business.city}
            </Link>
            <span>/</span>
            <Link href={`/categories/${business.category.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`} className="hover:text-teal-600">
              {business.category}
            </Link>
            <span>/</span>
            <span className="text-gray-900">{business.name}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-start gap-4 mb-4">
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 flex-1">
                  {business.name}
                </h1>
                <div className="flex items-center gap-2">
                  {getTierBadge(business.tier)}
                  {getStatusBadge(business.status)}
                </div>
              </div>

              <div className="flex items-center gap-4 text-gray-600 mb-4">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{business.city}{business.state ? `, ${business.state}` : ''}</span>
                </div>
                {business.subcategory && (
                  <Badge variant="secondary" className="bg-gray-100">
                    {business.subcategory}
                  </Badge>
                )}
              </div>

              {business.openingDate && (
                <div className="flex items-center gap-2 text-gray-600 mb-6">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {business.status === 'recently_opened' ? 'Opened' : 'Opening'}: {' '}
                    {new Date(business.openingDate).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 lg:flex-shrink-0">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowShareModal(true)}
                data-testid="share-business"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Heart className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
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

            {/* Photos */}
            {business.images && business.images.length > 0 && business.tier >= 2 && (
              <Card>
                <CardHeader>
                  <CardTitle>Photos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {business.images.slice(0, business.tier === 3 ? 5 : 3).map((image, index) => (
                      <div key={index} className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={image}
                          alt={`${business.name} photo ${index + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Location & Contact */}
            <Card>
              <CardHeader>
                <CardTitle>Location & Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {business.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-gray-900">{business.address}</p>
                      <p className="text-gray-600">{business.city}{business.state ? `, ${business.state}` : ''} {business.zipCode}</p>
                    </div>
                  </div>
                )}
                
                {business.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <a href={`tel:${business.phone}`} className="text-teal-600 hover:underline">
                      {business.phone}
                    </a>
                  </div>
                )}

                {business.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <a href={`mailto:${business.email}`} className="text-teal-600 hover:underline">
                      {business.email}
                    </a>
                  </div>
                )}

                {business.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-gray-500" />
                    <a 
                      href={business.website} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-teal-600 hover:underline"
                    >
                      Visit Website
                    </a>
                  </div>
                )}

                {business.hours && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-gray-900 font-medium">Hours</p>
                      <p className="text-gray-600">{business.hours}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {business.address && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(`${business.address}, ${business.city}, ${business.state}`)}`)}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    Get Directions
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Follow Updates
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Get Notified
                </Button>
              </CardContent>
            </Card>

            {/* Related Businesses */}
            {relatedBusinesses && relatedBusinesses.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">More in {business.city}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {relatedBusinesses.slice(0, 3).map((related: Business) => (
                    <Link 
                      key={related.id} 
                      href={`/business/${related.id}`}
                      className="block p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                    >
                      <h4 className="font-medium text-gray-900 mb-1">{related.name}</h4>
                      <p className="text-sm text-gray-600">{related.subcategory}</p>
                      <div className="flex items-center gap-2 mt-2">
                        {related.tier === 3 && (
                          <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs">
                            Featured
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {related.status === 'recently_opened' ? 'Recently Opened' : 'Coming Soon'}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Footer />

      <ShareModal 
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        url={`https://www.nextupnearme.com/business/${business.id}`}
        title={`${business.name} - Opening Soon in ${business.city}`}
        description={seoDescription}
      />
    </div>
  );
}