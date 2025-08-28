import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Star, Crown, Shield } from "lucide-react";

interface TierComparisonProps {
  onSelectTier?: (tier: 'free' | 'tier2' | 'tier3') => void;
  showPricing?: boolean;
  currentTier?: 'free' | 'tier2' | 'tier3';
  city?: string;
  category?: string;
}

export default function TierComparison({ onSelectTier, showPricing = true, currentTier, city, category }: TierComparisonProps) {
  const [pricingData, setPricingData] = useState({
    tier2: { name: 'Enhanced', price: '$9.99' },
    tier3: { name: 'Featured', price: '$29.99' }
  });
  
  const [featuredAvailable, setFeaturedAvailable] = useState(true); // Default to available

  // Check Featured availability when city and category are provided
  useEffect(() => {
    if (city && category) {
      const checkFeaturedAvailability = async () => {
        try {
          const response = await fetch(`/api/featured-availability/${encodeURIComponent(city)}/${encodeURIComponent(category)}`);
          const data = await response.json();
          setFeaturedAvailable(data.available);
          console.log(`Featured availability check for ${city}/${category}:`, data);
        } catch (error) {
          console.error('Failed to check Featured availability:', error);
          // Default to available on error to prevent hiding unnecessarily
          setFeaturedAvailable(true);
        }
      };
      
      checkFeaturedAvailability();
    }
  }, [city, category]);

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const response = await fetch('/api/admin/pricing-config');
        const configs = await response.json();
        
        const tier2Config = configs.find((config: any) => config.tier === 'tier2');
        const tier3Config = configs.find((config: any) => config.tier === 'tier3');
        
        setPricingData({
          tier2: {
            name: tier2Config?.name || 'Enhanced',
            price: tier2Config ? `$${(tier2Config.price / 100).toFixed(2)}` : '$9.99'
          },
          tier3: {
            name: tier3Config?.name || 'Featured', 
            price: tier3Config ? `$${(tier3Config.price / 100).toFixed(2)}` : '$29.99'
          }
        });
      } catch (error) {
        console.error('Failed to fetch pricing:', error);
      }
    };
    
    fetchPricing();
  }, []);
  const features = [
    {
      feature: "Listing on Platform",
      free: true,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Opening Date Display",
      free: true,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Category & Subcategory Tagging",
      free: "Backend tagging",
      tier2: "Backend tagging",
      tier3: "Backend tagging",
    },
    {
      feature: "City-Level Visibility",
      free: true,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Ranking Priority",
      free: "Below paid listings",
      tier2: "Below Featured, above Free",
      tier3: "Top of subcategory",
    },
    {
      feature: "Contact Information Display",
      free: false,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Business Description",
      free: false,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Images / Logo Upload",
      free: false,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Map Location",
      free: "Static tag only",
      tier2: true,
      tier3: true,
    },
    {
      feature: "Interactive Map",
      free: false,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Homepage Placement",
      free: false,
      tier2: false,
      tier3: "Priority section",
    },
    {
      feature: "Weekly Stat Report",
      free: false,
      tier2: true,
      tier3: true,
    },
    {
      feature: "Newsletter Featured",
      free: false,
      tier2: false,
      tier3: "Priority placement",
    },
    {
      feature: "Opening Day Spotlight Blast",
      free: false,
      tier2: false,
      tier3: true,
    },
    {
      feature: "Analytics Dashboard",
      free: false,
      tier2: false,
      tier3: "Full metrics",
    },
    {
      feature: "Badge Display",
      free: false,
      tier2: false,
      tier3: true,
    },
  ];

  const renderFeatureValue = (value: boolean | string) => {
    if (typeof value === 'boolean') {
      return value ? (
        <Check className="w-4 h-4 text-green-600" />
      ) : (
        <X className="w-4 h-4 text-gray-400" />
      );
    }
    return <span className="text-xs text-gray-600">{value}</span>;
  };

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Listing Tier</h2>
        <p className="text-lg text-gray-600">Compare features and select the tier that best fits your business needs</p>
      </div>

      <div className={`grid gap-6 mb-8 ${featuredAvailable ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {/* Tier 1 - Free */}
        <Card className={`relative ${currentTier === 'free' ? 'ring-2 ring-primary' : ''}`}>
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-6 h-6 text-gray-600 mr-2" />
              <CardTitle className="text-xl">Tier 1 — Free</CardTitle>
            </div>
            {showPricing && (
              <div className="text-3xl font-bold text-gray-900">$0</div>
            )}
            <CardDescription>Basic listing to get started</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Basic platform listing</span>
              </div>
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Opening date display</span>
              </div>
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Category tagging</span>
              </div>
              <div className="flex items-center">
                <X className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-sm text-gray-500">No contact info</span>
              </div>
              <div className="flex items-center">
                <X className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-sm text-gray-500">No description</span>
              </div>
              <div className="flex items-center">
                <X className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-sm text-gray-500">No images/logo</span>
              </div>
            </div>
            {onSelectTier && (
              <Button 
                variant={currentTier === 'free' ? 'default' : 'outline'} 
                className="w-full mt-4"
                onClick={() => onSelectTier('free')}
                data-testid="button-select-free"
              >
                {currentTier === 'free' ? 'Current Plan' : 'Choose Free'}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Tier 2 - Basic Paid */}
        <Card className={`relative border-2 border-blue-500 ${currentTier === 'tier2' ? 'ring-2 ring-primary' : ''}`}>
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <Badge className="bg-blue-600 text-white px-3 py-1">Most Popular</Badge>
          </div>
          <CardHeader className="text-center pb-4 pt-6">
            <div className="flex items-center justify-center mb-2">
              <Star className="w-6 h-6 text-blue-600 mr-2" />
              <CardTitle className="text-xl">Tier 2 — Basic Paid</CardTitle>
            </div>
            {showPricing && (
              <div className="text-3xl font-bold text-gray-900">{pricingData.tier2.price}</div>
            )}
            <CardDescription>Enhanced listing with full features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">All Tier 1 features</span>
              </div>
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Contact information</span>
              </div>
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Business description</span>
              </div>
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Images & logo upload</span>
              </div>
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Interactive map</span>
              </div>
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">Weekly stat report</span>
              </div>
            </div>
            {onSelectTier && (
              <Button 
                variant={currentTier === 'tier2' ? 'default' : 'outline'} 
                className="w-full mt-4"
                onClick={() => onSelectTier('tier2')}
                data-testid="button-select-tier2"
              >
                {currentTier === 'tier2' ? 'Current Plan' : 'Choose Basic Paid'}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Tier 3 - Featured - Only show if available */}
        {featuredAvailable && (
        <Card className={`relative border-2 border-accent ${currentTier === 'tier3' ? 'ring-2 ring-primary' : ''}`}>
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center mb-2">
              <Crown className="w-6 h-6 text-accent mr-2" />
              <CardTitle className="text-xl">Tier 3 — Featured</CardTitle>
            </div>
            {showPricing && (
              <div className="text-3xl font-bold text-gray-900">{pricingData.tier3.price}</div>
            )}
            <CardDescription>Premium listing with exclusive benefits (based on available slots)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-sm">All Tier 2 features</span>
              </div>
              <div className="flex items-center">
                <Crown className="w-4 h-4 text-accent mr-2" />
                <span className="text-sm">Top subcategory ranking</span>
              </div>
              <div className="flex items-center">
                <Crown className="w-4 h-4 text-accent mr-2" />
                <span className="text-sm">Homepage priority section</span>
              </div>
              <div className="flex items-center">
                <Crown className="w-4 h-4 text-accent mr-2" />
                <span className="text-sm">Opening day spotlight blast</span>
              </div>
              <div className="flex items-center">
                <Crown className="w-4 h-4 text-accent mr-2" />
                <span className="text-sm">Full analytics dashboard</span>
              </div>
              <div className="flex items-center">
                <Crown className="w-4 h-4 text-accent mr-2" />
                <span className="text-sm">Featured badge display</span>
              </div>
              <div className="flex items-center">
                <Crown className="w-4 h-4 text-accent mr-2" />
                <span className="text-sm">Newsletter featured</span>
              </div>
            </div>
            {onSelectTier && (
              <Button 
                variant={currentTier === 'tier3' ? 'default' : 'outline'} 
                className="w-full mt-4 bg-accent hover:bg-accent/90"
                onClick={() => onSelectTier('tier3')}
                data-testid="button-select-tier3"
              >
                {currentTier === 'tier3' ? 'Current Plan' : 'Choose Featured'}
              </Button>
            )}
          </CardContent>
        </Card>
        )}
      </div>

      {/* Detailed Feature Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Feature Comparison</CardTitle>
          <CardDescription>See exactly what's included with each tier</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Feature / Benefit</th>
                  <th className="text-center py-3 px-4 font-medium">Tier 1 — Free</th>
                  <th className="text-center py-3 px-4 font-medium">Tier 2 — Basic Paid</th>
                  {featuredAvailable && (
                    <th className="text-center py-3 px-4 font-medium">Tier 3 — Featured</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {features.map((feature, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{feature.feature}</td>
                    <td className="py-3 px-4 text-center">{renderFeatureValue(feature.free)}</td>
                    <td className="py-3 px-4 text-center">{renderFeatureValue(feature.tier2)}</td>
                    {featuredAvailable && (
                      <td className="py-3 px-4 text-center">{renderFeatureValue(feature.tier3)}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}