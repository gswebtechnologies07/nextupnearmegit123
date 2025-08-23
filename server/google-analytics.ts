import { BetaAnalyticsDataClient } from '@google-analytics/data';

// Google Analytics configuration
const GA_PROPERTY_ID = '445634289'; // Your GA4 property ID (extracted from G-XBWC16JF9K)

// Initialize the Analytics Data client
let analyticsDataClient: BetaAnalyticsDataClient | null = null;

try {
  // This will use Application Default Credentials in production
  // For development, you'd need to set GOOGLE_APPLICATION_CREDENTIALS
  analyticsDataClient = new BetaAnalyticsDataClient();
} catch (error) {
  console.warn('Google Analytics Data API not available:', error);
}

export interface GoogleAnalyticsData {
  monthlyPageViews: number;
  monthlyActiveUsers: number;
  topPages: Array<{ page: string; views: number }>;
}

export async function getAnalyticsData(): Promise<GoogleAnalyticsData | null> {
  if (!analyticsDataClient) {
    console.warn('Analytics client not initialized');
    return null;
  }

  try {
    // Get data for the last 30 days
    const [response] = await analyticsDataClient.runReport({
      property: `properties/${GA_PROPERTY_ID}`,
      dateRanges: [
        {
          startDate: '30daysAgo',
          endDate: 'today',
        },
      ],
      dimensions: [
        { name: 'pagePath' },
      ],
      metrics: [
        { name: 'screenPageViews' },
        { name: 'activeUsers' },
      ],
    });

    let totalPageViews = 0;
    let totalActiveUsers = 0;
    const topPages: Array<{ page: string; views: number }> = [];

    if (response.rows) {
      for (const row of response.rows) {
        const pagePath = row.dimensionValues?.[0]?.value || '';
        const pageViews = parseInt(row.metricValues?.[0]?.value || '0');
        const activeUsers = parseInt(row.metricValues?.[1]?.value || '0');

        totalPageViews += pageViews;
        totalActiveUsers += activeUsers;

        if (topPages.length < 10) {
          topPages.push({ page: pagePath, views: pageViews });
        }
      }
    }

    return {
      monthlyPageViews: totalPageViews,
      monthlyActiveUsers: totalActiveUsers,
      topPages: topPages.sort((a, b) => b.views - a.views),
    };

  } catch (error) {
    console.error('Error fetching Google Analytics data:', error);
    return null;
  }
}

// Fallback function to estimate page views based on platform data
export function estimatePageViewsFromPlatformData(totalListings: number, subscribers: number): number {
  // Conservative estimate: each listing gets viewed ~100 times per month
  // Plus additional views from subscriber engagement
  const listingViews = totalListings * 100;
  const subscriberViews = subscribers * 20; // Subscribers view ~20 pages/month
  return listingViews + subscriberViews;
}