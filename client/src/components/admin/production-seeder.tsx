import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Database, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";

export default function ProductionSeeder() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSeedProduction = async () => {
    setIsSeeding(true);
    setError(null);
    setSeedResult(null);

    try {
      const response = await apiRequest("POST", "/api/admin/seed-production");
      const result = await response.json();
      
      setSeedResult(result);
      toast({
        title: "Success!",
        description: `Seeded ${result.businesses?.length || 0} starter businesses`,
      });
    } catch (err: any) {
      const errorMessage = err.message || "Failed to seed production database";
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>Production Database Seeding</span>
          </CardTitle>
          <CardDescription>
            One-time setup to populate your production database with starter businesses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This feature is only available in production and can only be run once to prevent duplicates.
              It will create 5 starter businesses across different cities.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Starter businesses that will be created:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: "Brooklyn Coffee Roasters", city: "Brooklyn, NY", tier: "Enhanced" },
                { name: "Manhattan Tech Hub", city: "Manhattan, NY", tier: "Featured" },
                { name: "Austin Yoga Studio", city: "Austin, TX", tier: "Enhanced" },
                { name: "Denver Mountain Gear", city: "Denver, CO", tier: "Featured" },
                { name: "Miami Beach Fitness", city: "Miami, FL", tier: "Enhanced" }
              ].map((business, index) => (
                <div key={index} className="p-3 border rounded-lg bg-gray-50">
                  <div className="font-medium text-sm">{business.name}</div>
                  <div className="text-xs text-gray-600">{business.city}</div>
                  <Badge variant="outline" className="mt-1 text-xs">
                    {business.tier}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <Button
            onClick={handleSeedProduction}
            disabled={isSeeding}
            className="w-full bg-teal-500 hover:bg-teal-600"
            data-testid="button-seed-production"
          >
            {isSeeding ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Seeding Database...
              </>
            ) : (
              <>
                <Database className="mr-2 h-4 w-4" />
                Seed Production Database
              </>
            )}
          </Button>

          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-700">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {seedResult && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">
                <div className="space-y-2">
                  <div className="font-medium">{seedResult.message}</div>
                  {seedResult.businesses && (
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Created businesses:</div>
                      {seedResult.businesses.map((business: any, index: number) => (
                        <div key={index} className="text-sm">
                          • {business.name} in {business.city}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}