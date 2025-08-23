import { useAnalytics } from '@/hooks/useAnalytics';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ANALYTICS_CONFIG } from '@/utils/analytics-config';

export default function AnalyticsTest() {
  const { 
    trackEvent,
    trackBusinessView,
    trackNewsletterSignup,
    trackBusinessSubmission,
    trackPaymentComplete,
    trackContactFormSubmit,
    trackCitySearch,
    trackCategoryView
  } = useAnalytics();

  const testEvents = [
    {
      name: 'Business View',
      action: () => trackBusinessView('test-123', 'Test Coffee Shop', 'Coffee Shop'),
      description: 'Track when user views a business profile'
    },
    {
      name: 'Newsletter Signup',
      action: () => trackNewsletterSignup('Atlanta, GA', 'test@example.com'),
      description: 'Track monthly digest subscription'
    },
    {
      name: 'Business Submission',
      action: () => trackBusinessSubmission('tier2', 'Restaurant', 'Atlanta, GA'),
      description: 'Track business listing submission'
    },
    {
      name: 'Payment Complete',
      action: () => trackPaymentComplete('tier3', 99.99, 'biz-456'),
      description: 'Track successful payment for Featured listing'
    },
    {
      name: 'Contact Form',
      action: () => trackContactFormSubmit('general_inquiry'),
      description: 'Track contact form submission'
    },
    {
      name: 'City Search',
      action: () => trackCitySearch('Atlanta', 25),
      description: 'Track city search with results'
    },
    {
      name: 'Category View',
      action: () => trackCategoryView('Food & Drink', 45),
      description: 'Track category page view'
    },
    {
      name: 'Custom Event',
      action: () => trackEvent({
        eventName: 'test_custom_event',
        parameters: {
          category: 'testing',
          label: 'manual_test',
          value: 100,
          custom_test_param: 'test_value'
        }
      }),
      description: 'Track custom event with parameters'
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Analytics Testing Dashboard</h1>
        <p className="text-gray-600 mb-6">
          Test marketing tracking integration for Google Analytics, Meta Pixel, and TikTok Pixel
        </p>
        
        {/* Configuration Status */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Configuration Status</CardTitle>
            <CardDescription>Current analytics platform configuration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <span>Google Analytics 4:</span>
                <Badge variant={ANALYTICS_CONFIG.GA4_ID ? 'default' : 'destructive'}>
                  {ANALYTICS_CONFIG.GA4_ID ? 'Configured' : 'Not Set'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Meta Pixel:</span>
                <Badge variant={ANALYTICS_CONFIG.META_PIXEL_ID ? 'default' : 'destructive'}>
                  {ANALYTICS_CONFIG.META_PIXEL_ID ? 'Configured' : 'Not Set'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>TikTok Pixel:</span>
                <Badge variant={ANALYTICS_CONFIG.TIKTOK_PIXEL_ID ? 'default' : 'destructive'}>
                  {ANALYTICS_CONFIG.TIKTOK_PIXEL_ID ? 'Configured' : 'Not Set'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Google Tag Manager:</span>
                <Badge variant={ANALYTICS_CONFIG.GTM_ID ? 'default' : 'destructive'}>
                  {ANALYTICS_CONFIG.GTM_ID ? 'Configured' : 'Not Set'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Environment:</span>
                <Badge variant={ANALYTICS_CONFIG.IS_PRODUCTION ? 'default' : 'secondary'}>
                  {ANALYTICS_CONFIG.IS_PRODUCTION ? 'Production' : 'Development'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Debug Mode:</span>
                <Badge variant={ANALYTICS_CONFIG.ENABLE_DEBUG ? 'default' : 'secondary'}>
                  {ANALYTICS_CONFIG.ENABLE_DEBUG ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Environment Setup Instructions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Environment Variables Setup</CardTitle>
            <CardDescription>Add these environment variables to enable tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-100 p-4 rounded-lg font-mono text-sm">
              <div>VITE_GA4_MEASUREMENT_ID=G-XXXXXXXXXX</div>
              <div>VITE_META_PIXEL_ID=123456789012345</div>
              <div>VITE_TIKTOK_PIXEL_ID=C12345678901234567890</div>
              <div>VITE_GTM_ID=GTM-XXXXXXX</div>
              <div>VITE_ANALYTICS_DEBUG=true</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Event Testing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testEvents.map((event, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">{event.name}</CardTitle>
              <CardDescription>{event.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={event.action}
                className="w-full"
                data-testid={`test-${event.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                Fire {event.name} Event
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Testing Instructions */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Testing Instructions</CardTitle>
          <CardDescription>How to verify tracking is working</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Google Analytics 4:</h4>
              <p className="text-sm text-gray-600">
                1. Open Google Analytics Real-time reports<br />
                2. Click any test button above<br />
                3. Verify events appear in Real-time Events
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Meta Pixel:</h4>
              <p className="text-sm text-gray-600">
                1. Install Facebook Pixel Helper Chrome extension<br />
                2. Click test buttons and check extension shows events<br />
                3. Verify in Meta Events Manager → Test Events
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">TikTok Pixel:</h4>
              <p className="text-sm text-gray-600">
                1. Install TikTok Pixel Helper Chrome extension<br />
                2. Enable Test Mode in TikTok Events Manager<br />
                3. Click test buttons and verify events in Events Manager
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Debug Console:</h4>
              <p className="text-sm text-gray-600">
                Open browser developer console to see debug logs when VITE_ANALYTICS_DEBUG=true
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}