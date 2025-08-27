import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { DollarSign, Settings, Save, AlertCircle } from "lucide-react";

interface PricingConfig {
  id: string;
  tier: 'tier2' | 'tier3';
  name: string;
  price: number; // in cents
  description: string;
  features: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function PricingConfiguration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current pricing configuration
  const { data: pricingConfigs, isLoading } = useQuery({
    queryKey: ['/api/admin/pricing-config'],
    queryFn: () => apiRequest('GET', '/api/admin/pricing-config').then(r => r.json()),
  });

  // Initialize form states
  const [tier2Config, setTier2Config] = useState({
    name: 'Enhanced',
    price: 9.99,
    description: 'Enhanced listing with premium features',
    features: ['Custom description', 'Contact info display', 'Social media links', 'Monthly stats email']
  });

  const [tier3Config, setTier3Config] = useState({
    name: 'Featured',
    price: 29.99,
    description: 'Featured listing with top placement and advanced dashboard',
    features: ['All Enhanced features', 'Advanced dashboard', '5 photos total', 'Homepage spotlight', 'Featured placement']
  });

  // Update form states when data loads
  React.useEffect(() => {
    if (pricingConfigs) {
      const tier2 = pricingConfigs.find((config: PricingConfig) => config.tier === 'tier2');
      const tier3 = pricingConfigs.find((config: PricingConfig) => config.tier === 'tier3');
      
      if (tier2) {
        setTier2Config({
          name: tier2.name,
          price: tier2.price / 100, // Convert from cents
          description: tier2.description,
          features: tier2.features || []
        });
      }
      
      if (tier3) {
        setTier3Config({
          name: tier3.name,
          price: tier3.price / 100, // Convert from cents
          description: tier3.description,
          features: tier3.features || []
        });
      }
    }
  }, [pricingConfigs]);

  // Update pricing mutation
  const updatePricingMutation = useMutation({
    mutationFn: async ({ tier, config }: { tier: 'tier2' | 'tier3', config: any }) => {
      return apiRequest('PUT', `/api/admin/pricing-config/${tier}`, config).then(r => r.json());
    },
    onSuccess: () => {
      toast({
        title: "Pricing Updated",
        description: "Pricing configuration has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/pricing-config'] });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update pricing configuration",
        variant: "destructive",
      });
    },
  });

  const handleUpdateTier2 = () => {
    updatePricingMutation.mutate({
      tier: 'tier2',
      config: tier2Config
    });
  };

  const handleUpdateTier3 = () => {
    updatePricingMutation.mutate({
      tier: 'tier3',
      config: tier3Config
    });
  };

  const handleFeaturesChange = (tier: 'tier2' | 'tier3', features: string) => {
    const featuresArray = features.split('\n').filter(f => f.trim());
    if (tier === 'tier2') {
      setTier2Config(prev => ({ ...prev, features: featuresArray }));
    } else {
      setTier3Config(prev => ({ ...prev, features: featuresArray }));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-5 w-5" />
        <h2 className="text-2xl font-bold">Pricing Configuration</h2>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
        <div className="text-sm text-amber-800">
          <p className="font-medium">Important: Stripe Integration Required</p>
          <p>Changes here will affect the website pricing display. Make sure to update your Stripe product prices to match these amounts.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tier 2 (Enhanced) Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Tier 2 - Enhanced Listing
            </CardTitle>
            <CardDescription>
              Configure pricing and features for enhanced business listings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tier2-name">Tier Name</Label>
              <Input
                id="tier2-name"
                value={tier2Config.name}
                onChange={(e) => setTier2Config(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enhanced"
                data-testid="input-tier2-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier2-price">Price (USD)</Label>
              <Input
                id="tier2-price"
                type="number"
                step="0.01"
                min="0"
                value={tier2Config.price}
                onChange={(e) => setTier2Config(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                placeholder="9.99"
                data-testid="input-tier2-price"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier2-description">Description</Label>
              <Textarea
                id="tier2-description"
                value={tier2Config.description}
                onChange={(e) => setTier2Config(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enhanced listing with premium features"
                data-testid="textarea-tier2-description"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier2-features">Features (one per line)</Label>
              <Textarea
                id="tier2-features"
                value={tier2Config.features.join('\n')}
                onChange={(e) => handleFeaturesChange('tier2', e.target.value)}
                placeholder="Custom description&#10;Contact info display&#10;Social media links"
                rows={6}
                data-testid="textarea-tier2-features"
              />
            </div>

            <div className="pt-2">
              <Badge variant="secondary" className="mb-3">
                Current Price: ${tier2Config.price.toFixed(2)}
              </Badge>
              <Button 
                onClick={handleUpdateTier2}
                disabled={updatePricingMutation.isPending}
                className="w-full"
                data-testid="button-update-tier2"
              >
                <Save className="h-4 w-4 mr-2" />
                Update Tier 2 Pricing
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tier 3 (Featured) Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-teal-600" />
              Tier 3 - Featured Listing
            </CardTitle>
            <CardDescription>
              Configure pricing and features for featured business listings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tier3-name">Tier Name</Label>
              <Input
                id="tier3-name"
                value={tier3Config.name}
                onChange={(e) => setTier3Config(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Featured"
                data-testid="input-tier3-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier3-price">Price (USD)</Label>
              <Input
                id="tier3-price"
                type="number"
                step="0.01"
                min="0"
                value={tier3Config.price}
                onChange={(e) => setTier3Config(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                placeholder="29.99"
                data-testid="input-tier3-price"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier3-description">Description</Label>
              <Textarea
                id="tier3-description"
                value={tier3Config.description}
                onChange={(e) => setTier3Config(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Featured listing with top placement and advanced dashboard"
                data-testid="textarea-tier3-description"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier3-features">Features (one per line)</Label>
              <Textarea
                id="tier3-features"
                value={tier3Config.features.join('\n')}
                onChange={(e) => handleFeaturesChange('tier3', e.target.value)}
                placeholder="All Enhanced features&#10;Advanced dashboard&#10;5 photos total&#10;Featured placement"
                rows={6}
                data-testid="textarea-tier3-features"
              />
            </div>

            <div className="pt-2">
              <Badge variant="secondary" className="mb-3">
                Current Price: ${tier3Config.price.toFixed(2)}
              </Badge>
              <Button 
                onClick={handleUpdateTier3}
                disabled={updatePricingMutation.isPending}
                className="w-full"
                data-testid="button-update-tier3"
              >
                <Save className="h-4 w-4 mr-2" />
                Update Tier 3 Pricing
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Configuration Display */}
      <Card>
        <CardHeader>
          <CardTitle>Current Pricing Summary</CardTitle>
          <CardDescription>
            Overview of current pricing configuration for all tiers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-lg">Free Tier</h4>
              <p className="text-2xl font-bold text-gray-600">$0.00</p>
              <p className="text-sm text-gray-500">Basic listing</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-lg">{tier2Config.name}</h4>
              <p className="text-2xl font-bold text-green-600">${tier2Config.price.toFixed(2)}</p>
              <p className="text-sm text-gray-500">Enhanced features</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-lg">{tier3Config.name}</h4>
              <p className="text-2xl font-bold text-teal-600">${tier3Config.price.toFixed(2)}</p>
              <p className="text-sm text-gray-500">Premium features</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}