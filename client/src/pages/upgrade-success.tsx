import React, { useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Home, ArrowRight, Star, TrendingUp, Mail, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function UpgradeSuccess() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [business, setBusiness] = useState<any>(null);

  // Parse URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const businessId = urlParams.get('businessId');
  const tier = urlParams.get('tier') as 'tier2' | 'tier3';

  useEffect(() => {
    if (!businessId || !tier) {
      toast({
        title: "Invalid Request",
        description: "Missing business or tier information.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }

    // Fetch updated business details
    const fetchBusiness = async () => {
      try {
        const response = await fetch(`/api/businesses/${businessId}`);
        if (response.ok) {
          const businessData = await response.json();
          setBusiness(businessData);
        }
      } catch (error) {
        console.error('Failed to fetch business details:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBusiness();
  }, [businessId, tier, setLocation, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Confirming your upgrade...</p>
        </div>
      </div>
    );
  }

  const tierDetails = {
    tier2: {
      name: 'Enhanced',
      price: '$9.99',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      features: [
        'Contact information display',
        'Business description & images',
        'Interactive map location',
        'Email digest inclusion',
        'Priority ranking above free listings'
      ]
    },
    tier3: {
      name: 'Featured',
      price: '$29.99',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      features: [
        'All Enhanced features included',
        'Top subcategory ranking',
        'Homepage priority section',
        'Opening day spotlight blast',
        'Full analytics dashboard',
        'Featured badge display'
      ]
    }
  };

  const currentTier = tierDetails[tier];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upgrade Successful!</h1>
          <p className="text-gray-600 text-lg">Your listing has been upgraded to {currentTier.name}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upgrade Summary */}
          <Card className={`${currentTier.borderColor} border-2 ${currentTier.bgColor}`}>
            <CardHeader>
              <CardTitle className={`flex items-center ${currentTier.color}`}>
                <Star className="w-5 h-5 mr-2" />
                {currentTier.name} Listing Active
              </CardTitle>
              <CardDescription>
                Your business is now receiving premium benefits
              </CardDescription>
            </CardHeader>
            <CardContent>
              {business && (
                <div className="mb-6">
                  <h3 className="font-semibold text-lg">{business.name}</h3>
                  <p className="text-gray-600">{business.city}, {business.state}</p>
                  <Badge className={tier === 'tier3' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white mt-2' : 'bg-blue-600 text-white mt-2'}>
                    {currentTier.name} - {currentTier.price}
                  </Badge>
                </div>
              )}

              <h4 className="font-semibold mb-3 text-gray-900">Your New Benefits:</h4>
              <ul className="space-y-2">
                {currentTier.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  What Happens Next?
                </CardTitle>
                <CardDescription>
                  Your upgraded listing is now live and optimized
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                    <span className="text-teal-600 font-semibold text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Listing Updated</h4>
                    <p className="text-sm text-gray-600">Your business now appears with premium features and higher ranking</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                    <span className="text-teal-600 font-semibold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Email Confirmation</h4>
                    <p className="text-sm text-gray-600">You'll receive a confirmation email with upgrade details</p>
                  </div>
                </div>

                {tier === 'tier3' && (
                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                      <span className="text-yellow-600 font-semibold text-sm">3</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Dashboard Access</h4>
                      <p className="text-sm text-gray-600">Access your analytics dashboard and performance metrics</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                    <span className="text-teal-600 font-semibold text-sm">{tier === 'tier3' ? '4' : '3'}</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Increased Visibility</h4>
                    <p className="text-sm text-gray-600">Watch for increased visits and customer engagement</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                onClick={() => setLocation('/')}
                className="w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white"
                data-testid="button-view-listing"
              >
                <Home className="w-4 h-4 mr-2" />
                View Your Listing
              </Button>

              {tier === 'tier3' && (
                <Button 
                  onClick={() => setLocation('/business/dashboard')}
                  variant="outline"
                  className="w-full"
                  data-testid="button-dashboard"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Access Dashboard
                </Button>
              )}

              <Button 
                onClick={() => setLocation('/contact')}
                variant="ghost"
                className="w-full"
                data-testid="button-contact-support"
              >
                <Mail className="w-4 h-4 mr-2" />
                Contact Support
              </Button>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <Card className="mt-8">
          <CardContent className="p-6">
            <div className="text-center">
              <h3 className="font-semibold text-gray-900 mb-2">Need Help Getting Started?</h3>
              <p className="text-gray-600 mb-4">
                Our team is here to help you maximize your listing's potential
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button 
                  onClick={() => setLocation('/how-it-works')}
                  variant="outline"
                  data-testid="button-how-it-works"
                >
                  Learn How It Works
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button 
                  onClick={() => setLocation('/faq')}
                  variant="outline"
                  data-testid="button-faq"
                >
                  View FAQ
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}