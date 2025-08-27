import React, { useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ArrowLeft, Star, Calendar, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Business {
  id: string;
  name: string;
  category: string;
  city: string;
  state: string;
  tier: 'free' | 'tier2' | 'tier3';
}

export default function UpgradeSuccess() {
  const [match, params] = useRoute('/upgrade-success');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [business, setBusiness] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Get query parameters
  const urlParams = new URLSearchParams(window.location.search);
  const businessId = urlParams.get('businessId');
  const tier = urlParams.get('tier') as 'tier2' | 'tier3';
  const sessionId = urlParams.get('session_id');

  useEffect(() => {
    if (!businessId || !tier || !sessionId) {
      toast({
        title: "Invalid Request",
        description: "Missing payment information. Redirecting to home.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }

    // First, fetch business data with payment confirmation
    const confirmPaymentAndFetchBusiness = async () => {
      try {
        console.log('Confirming payment and fetching business...');
        
        // Fetch business with payment confirmation parameters
        const businessResponse = await fetch(`/api/businesses/${businessId}?confirmPayment=true&sessionId=${sessionId}&tier=${tier}`);
        
        if (!businessResponse.ok) {
          throw new Error('Business not found');
        }
        
        const businessData = await businessResponse.json();
        setBusiness(businessData);
        
        // Check if upgrade was successful
        if (businessData.tier === tier) {
          toast({
            title: "Payment Confirmed!",
            description: `Your business has been upgraded to ${tier === 'tier2' ? 'Enhanced' : 'Featured'} tier.`,
          });
        } else {
          // If tier hasn't updated, show warning but don't fail
          console.warn('Tier update may still be processing');
          toast({
            title: "Payment Processed",
            description: "Your payment was successful. Upgrade may take a few moments to reflect.",
          });
        }

      } catch (error: any) {
        console.error('Payment confirmation failed:', error);
        toast({
          title: "Failed to confirm upgrade",
          description: error.message || "Please contact support if payment was processed.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    confirmPaymentAndFetchBusiness();
  }, [businessId, tier, sessionId, setLocation, toast]);

  const getTierInfo = (tierLevel: string) => {
    switch (tierLevel) {
      case 'tier2':
        return {
          name: 'Enhanced Listing',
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
        };
      case 'tier3':
        return {
          name: 'Featured Listing',
          price: '$29.99',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          features: [
            'All Enhanced features',
            'Homepage spotlight placement',
            'Business dashboard access',
            'Up to 5 photos',
            'Monthly performance emails',
            'Priority placement in all searches'
          ]
        };
      default:
        return null;
    }
  };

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

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">Failed to confirm upgrade</p>
            <Button onClick={() => setLocation('/')} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Return Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tierInfo = getTierInfo(tier);
  const currentTierInfo = getTierInfo(business.tier);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-600">Your listing has been upgraded successfully</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upgrade Confirmation */}
          <Card className="border-green-200 border-2">
            <CardHeader>
              <CardTitle className="text-green-600 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Upgrade Complete
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{business.name}</h3>
                  <p className="text-gray-600">{business.city}, {business.state}</p>
                </div>
                
                <div className="flex items-center justify-between py-3 border-t border-b">
                  <span className="text-gray-600">Previous Tier:</span>
                  <Badge variant="outline">Free Listing</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">New Tier:</span>
                  <Badge className={tier === 'tier2' ? 'bg-blue-600 text-white' : 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white'}>
                    {tierInfo?.name} - {tierInfo?.price}
                  </Badge>
                </div>

                {business.tier === tier ? (
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-green-800 text-sm">
                      ✓ Your business tier has been successfully updated!
                    </p>
                  </div>
                ) : (
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <p className="text-yellow-800 text-sm">
                      ⏳ Tier update is being processed. It may take a few minutes to reflect.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* New Features */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="w-5 h-5 mr-2 text-yellow-500" />
                Your New Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {tierInfo?.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* What's Next */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              What's Next?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold">Immediate Benefits</h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Your listing now appears higher in search results</li>
                  <li>• Contact information is now visible to customers</li>
                  <li>• You'll be included in monthly email digests</li>
                  {tier === 'tier3' && (
                    <>
                      <li>• Access to your business dashboard</li>
                      <li>• Featured placement on homepage</li>
                    </>
                  )}
                </ul>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold">Email Confirmation</h4>
                <p className="text-sm text-gray-600">
                  A confirmation email with your receipt and upgrade details has been sent to your business email address.
                </p>
                {tier === 'tier3' && (
                  <p className="text-sm text-gray-600">
                    You'll also receive dashboard login credentials within 24 hours.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Button 
            onClick={() => setLocation(`/businesses/${business.id}`)}
            className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white"
            data-testid="view-listing"
          >
            View Your Listing
          </Button>
          
          {tier === 'tier3' && (
            <Button 
              onClick={async () => {
                // Try to auto-login for Featured tier businesses
                try {
                  const loginResponse = await fetch('/api/business/auto-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ businessId: business?.id, sessionId })
                  });
                  
                  if (loginResponse.ok) {
                    const loginData = await loginResponse.json();
                    // Store token for authentication
                    localStorage.setItem("business_token", loginData.token);
                    localStorage.setItem("business_info", JSON.stringify(loginData.business));
                    setLocation('/business/dashboard');
                  } else {
                    // Fallback to regular login
                    setLocation('/business/login');
                  }
                } catch (error) {
                  console.error('Auto-login failed:', error);
                  setLocation('/business/login');
                }
              }}
              variant="outline"
              data-testid="access-dashboard"
            >
              Access Dashboard
            </Button>
          )}
          
          <Button 
            onClick={() => setLocation('/')}
            variant="outline"
            data-testid="return-home"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
}