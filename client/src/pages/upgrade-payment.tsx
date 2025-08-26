import React, { useState, useEffect } from 'react';
import { useLocation, useRoute } from 'wouter';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ArrowLeft, CreditCard, Clock, Star, MapPin, Globe, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface Business {
  id: string;
  name: string;
  category: string;
  city: string;
  state: string;
  tier: 'free' | 'tier2' | 'tier3';
  description?: string | null;
}

const CheckoutForm = ({ business, selectedTier }: { business: Business, selectedTier: 'tier2' | 'tier3' }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }
    
    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/upgrade-success?businessId=${business.id}&tier=${selectedTier}`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    }
    
    setIsLoading(false);
  };

  // Get dynamic pricing and tier names
  const [tierInfo, setTierInfo] = useState({
    name: selectedTier === 'tier2' ? 'Enhanced' : 'Featured',
    price: selectedTier === 'tier2' ? '$9.99' : '$29.99',
    color: selectedTier === 'tier2' ? 'bg-blue-600' : 'bg-gradient-to-r from-yellow-400 to-yellow-600'
  });

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const response = await fetch('/api/admin/pricing-config');
        const configs = await response.json();
        const config = configs.find((c: any) => c.tier === selectedTier);
        
        if (config) {
          setTierInfo({
            name: config.name,
            price: `$${(config.price / 100).toFixed(2)}`,
            color: selectedTier === 'tier2' ? 'bg-blue-600' : 'bg-gradient-to-r from-yellow-400 to-yellow-600'
          });
        }
      } catch (error: any) {
        console.error('Failed to fetch pricing:', error);
      }
    };
    
    fetchPricing();
  }, [selectedTier]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="font-semibold text-lg mb-4">Upgrade Summary</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">{business.name}</p>
            <p className="text-sm text-gray-600">{business.city}, {business.state}</p>
          </div>
          <Badge className={`${tierInfo.color} text-white`}>
            {tierInfo.name} - {tierInfo.price}
          </Badge>
        </div>
      </div>

      <PaymentElement />
      
      <Button 
        type="submit" 
        disabled={!stripe || isLoading}
        className="w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white"
        data-testid="button-complete-payment"
      >
        <CreditCard className="w-4 h-4 mr-2" />
        {isLoading ? 'Processing...' : `Complete Payment - ${tierInfo.price}`}
      </Button>
    </form>
  );
};

export default function UpgradePayment() {
  const [match, params] = useRoute('/upgrade-payment/:businessId/:tier');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [business, setBusiness] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const businessId = params?.businessId;
  const tier = params?.tier as 'tier2' | 'tier3';

  useEffect(() => {
    if (!businessId || !tier || !['tier2', 'tier3'].includes(tier)) {
      toast({
        title: "Invalid Request",
        description: "Missing or invalid business or tier information.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }

    // Fetch business details and create payment intent
    const initializePayment = async () => {
      try {
        console.log('Initializing payment for business:', businessId, 'tier:', tier);
        
        // First get business details
        const businessRes = await fetch(`/api/businesses/${businessId}`);
        console.log('Business fetch response status:', businessRes.status);
        
        if (!businessRes.ok) {
          const errorText = await businessRes.text();
          console.error('Business fetch error:', errorText);
          throw new Error(`Business not found: ${errorText}`);
        }
        
        const businessData = await businessRes.json();
        console.log('Business data loaded:', businessData.name);
        setBusiness(businessData);

        // Create payment intent
        // Get dynamic pricing from server
        const pricingResponse = await fetch('/api/admin/pricing-config');
        const pricingConfigs = await pricingResponse.json();
        const tierConfig = pricingConfigs.find((config: any) => config.tier === tier);
        const amount = tierConfig ? tierConfig.price : (tier === 'tier2' ? 999 : 2999); // Amount in cents
        console.log('Creating payment intent for amount (cents):', amount);
        console.log('Making fetch request to /api/create-payment-intent...');
        
        const requestBody = {
          businessId,
          tier,
          amount
        };
        console.log('Request body:', requestBody);
        
        const paymentRes = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });
        
        console.log('Fetch completed, got response object');

        console.log('Payment intent response status:', paymentRes.status);
        console.log('Payment intent response ok:', paymentRes.ok);
        
        if (!paymentRes.ok) {
          const errorText = await paymentRes.text();
          console.error('Payment intent error:', errorText);
          throw new Error(`Failed to create payment intent: ${errorText}`);
        }

        console.log('About to parse JSON response...');
        const data = await paymentRes.json();
        console.log('Payment intent response data:', data);
        console.log('Payment intent created successfully, client secret length:', data.clientSecret?.length);
        
        if (!data.clientSecret) {
          console.error('No clientSecret in response:', data);
          throw new Error('Payment setup failed - no client secret received');
        }
        
        setClientSecret(data.clientSecret);
      } catch (error) {
        console.error('Failed to create payment intent:', error);
        toast({
          title: "Payment Error", 
          description: `Failed to process upgrade payment. Please try again.`,
          variant: "destructive",
        });
        // Don't redirect immediately, let user try again
      } finally {
        setIsLoading(false);
      }
    };

    initializePayment();
  }, [businessId, tier, setLocation, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Setting up payment...</p>
        </div>
      </div>
    );
  }

  if (!clientSecret || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">Payment setup failed</p>
            <p className="text-sm text-gray-600 mb-4">
              Client Secret: {clientSecret ? 'Present' : 'Missing'}<br/>
              Business: {business ? business.name : 'Missing'}<br/>
              Business ID: {businessId}<br/>
              Tier: {tier}
            </p>
            <div className="space-y-2">
              <Button onClick={() => window.location.reload()} className="w-full">
                Try Again
              </Button>
              <Button onClick={() => setLocation('/')} variant="outline" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tierDetails = {
    tier2: {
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
    },
    tier3: {
      name: 'Featured Listing',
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
        {/* Header */}
        <div className="mb-8">
          <Button 
            onClick={() => setLocation('/')} 
            variant="ghost" 
            className="mb-4"
            data-testid="button-back-home"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upgrade Your Listing</h1>
          <p className="text-gray-600">Boost your visibility and reach more customers</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tier Benefits */}
          <div className="space-y-6">
            <Card className={`${currentTier.borderColor} border-2 ${currentTier.bgColor}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className={currentTier.color}>
                    {currentTier.name}
                  </CardTitle>
                  <Badge variant="secondary" className="text-lg font-bold">
                    {currentTier.price}
                  </Badge>
                </div>
                <CardDescription>
                  Unlock premium features for maximum exposure
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {currentTier.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Business Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Your Business</CardTitle>
                <CardDescription>Preview of your listing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-teal-600 rounded-lg flex items-center justify-center mr-4">
                      <span className="text-white font-bold text-lg">
                        {business.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{business.name}</h3>
                      <p className="text-gray-600">{business.category}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{business.city}, {business.state}</span>
                  </div>

                  {business.description && (
                    <p className="text-gray-700 text-sm">{business.description}</p>
                  )}

                  <div className="pt-4 border-t">
                    <Badge className={tier === 'tier3' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white' : 'bg-blue-600 text-white'}>
                      Upgrading to {currentTier.name}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Complete Your Upgrade
                </CardTitle>
                <CardDescription>
                  Secure payment powered by Stripe
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Make SURE to wrap the form in <Elements> which provides the stripe context. */}
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckoutForm business={business} selectedTier={tier} />
                </Elements>
              </CardContent>
            </Card>

            {/* Security Notice */}
            <div className="mt-4 text-center text-sm text-gray-600">
              <p className="flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Secure 256-bit SSL encryption
              </p>
              <p className="mt-1">Your payment information is safe and secure</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}