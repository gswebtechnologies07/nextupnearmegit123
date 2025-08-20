import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Database, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AdminSeedCategories() {
  const [, setLocation] = useLocation();
  const [seedResult, setSeedResult] = useState<any>(null);
  const { toast } = useToast();

  const seedCategoriesMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('/api/admin/seed-categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || 'Failed to seed categories');
      }
      return result;
    },
    onSuccess: (data) => {
      setSeedResult(data);
      toast({
        title: 'Categories Seeded Successfully',
        description: `Added ${data.totalCategories} subcategories across ${data.mainCategories} main categories.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Seeding Failed',
        description: error.message || 'Failed to seed categories. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleBack = () => {
    setLocation('/admin');
  };

  const handleSeedCategories = () => {
    setSeedResult(null);
    seedCategoriesMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="container mx-auto py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="flex items-center gap-2"
              data-testid="back-to-admin-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Admin
            </Button>
            <div className="flex items-center gap-3">
              <Database className="h-8 w-8 text-teal-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Seed Production Categories</h1>
                <p className="text-gray-600 mt-1">Populate your production database with complete category data</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto py-8 max-w-4xl">
        <div className="space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Production Category Seeding</CardTitle>
              <CardDescription>
                This will add all 12 main categories and 112+ subcategories to your production database.
                This operation will replace existing category data.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">What will be added:</h3>
                <div className="grid grid-cols-2 gap-4 text-sm text-blue-800">
                  <div>
                    <strong>Food & Drink</strong> (12 subcategories)<br />
                    Restaurant, Coffee Shop, Bar, Bakery, etc.
                  </div>
                  <div>
                    <strong>Retail & Shopping</strong> (15 subcategories)<br />
                    Clothing Store, Electronics, Bookstore, etc.
                  </div>
                  <div>
                    <strong>Services</strong> (12 subcategories)<br />
                    Hair Salon, Nail Salon, Spa, Barber Shop, etc.
                  </div>
                  <div>
                    <strong>Fitness & Wellness</strong> (10 subcategories)<br />
                    Gym, Yoga Studio, Pilates, Personal Trainer, etc.
                  </div>
                  <div>
                    <strong>Entertainment & Recreation</strong> (8 subcategories)<br />
                    Movie Theater, Bowling, Arcade, Mini Golf, etc.
                  </div>
                  <div>
                    <strong>Healthcare & Medical</strong> (10 subcategories)<br />
                    Doctor, Dentist, Veterinarian, Physical Therapy, etc.
                  </div>
                  <div>
                    <strong>Professional Services</strong> (12 subcategories)<br />
                    Law Firm, Accounting, Real Estate, Insurance, etc.
                  </div>
                  <div>
                    <strong>Automotive</strong> (8 subcategories)<br />
                    Auto Repair, Car Wash, Oil Change, Tire Shop, etc.
                  </div>
                  <div>
                    <strong>Education & Learning</strong> (8 subcategories)<br />
                    Tutoring, Music Lessons, Language School, etc.
                  </div>
                  <div>
                    <strong>Home & Garden</strong> (8 subcategories)<br />
                    Landscaping, Plumbing, Electrical, Painting, etc.
                  </div>
                  <div>
                    <strong>Travel & Hospitality</strong> (9 subcategories)<br />
                    Hotel, Travel Agency, Car Rental, etc.
                  </div>
                  <div className="col-span-2">
                    <strong>Total:</strong> 12 main categories, 112+ subcategories
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    This will clear existing categories and add the complete set.
                  </p>
                </div>
                <Button
                  onClick={handleSeedCategories}
                  disabled={seedCategoriesMutation.isPending}
                  className="bg-teal-600 hover:bg-teal-700"
                  data-testid="seed-categories-btn"
                >
                  {seedCategoriesMutation.isPending ? 'Seeding...' : 'Seed Categories'}
                </Button>
              </div>

              {seedResult && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Success!</strong> Added {seedResult.totalCategories} subcategories across {seedResult.mainCategories} main categories to your production database.
                    {seedResult.note && (
                      <div className="mt-2 text-sm text-green-700">
                        Note: {seedResult.note}
                      </div>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Important Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <p>• This operation will replace any existing category data in your production database.</p>
              <p>• All business listings will retain their category associations.</p>
              <p>• Popular categories are pre-configured for homepage display.</p>
              <p>• Categories include relevant emoji icons for visual display.</p>
              <p>• You can manage categories later through the Admin Console → Categories tab.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}