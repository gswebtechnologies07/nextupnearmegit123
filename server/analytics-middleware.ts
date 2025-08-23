import { Request, Response, NextFunction } from 'express';

// Analytics IDs from environment variables
const ANALYTICS_IDS = {
  GA4_ID: process.env.VITE_GA4_MEASUREMENT_ID || '',
  META_PIXEL_ID: process.env.VITE_META_PIXEL_ID || '',
  TIKTOK_PIXEL_ID: process.env.VITE_TIKTOK_PIXEL_ID || '',
  GTM_ID: process.env.VITE_GTM_ID || ''
};

// Middleware to inject analytics IDs into HTML
export const injectAnalyticsIds = (req: Request, res: Response, next: NextFunction) => {
  const originalSend = res.send;
  
  res.send = function(data: any): Response {
    if (typeof data === 'string' && data.includes('__GTM_ID_PLACEHOLDER__')) {
      // Replace placeholders with actual environment variables
      let modifiedData = data
        .replace(/__GTM_ID_PLACEHOLDER__/g, ANALYTICS_IDS.GTM_ID)
        .replace(/__META_PIXEL_ID_PLACEHOLDER__/g, ANALYTICS_IDS.META_PIXEL_ID)
        .replace(/__TIKTOK_PIXEL_ID_PLACEHOLDER__/g, ANALYTICS_IDS.TIKTOK_PIXEL_ID)
        .replace(/__GA4_ID_PLACEHOLDER__/g, ANALYTICS_IDS.GA4_ID);
      
      return originalSend.call(this, modifiedData);
    }
    return originalSend.call(this, data);
  };
  
  next();
};

// Server-side analytics event tracking (for server-to-server tracking)
export class ServerAnalytics {
  private static instance: ServerAnalytics;
  
  private constructor() {}
  
  public static getInstance(): ServerAnalytics {
    if (!ServerAnalytics.instance) {
      ServerAnalytics.instance = new ServerAnalytics();
    }
    return ServerAnalytics.instance;
  }
  
  // Track server-side events (useful for conversions API)
  async trackServerEvent(eventName: string, parameters: any, userAgent?: string, ipAddress?: string) {
    try {
      // Google Analytics Measurement Protocol
      if (ANALYTICS_IDS.GA4_ID) {
        await this.sendGA4Event(eventName, parameters, userAgent, ipAddress);
      }
      
      // Meta Conversions API (requires additional setup)
      if (ANALYTICS_IDS.META_PIXEL_ID) {
        await this.sendMetaConversionsAPI(eventName, parameters, userAgent, ipAddress);
      }
      
      // TikTok Events API (requires additional setup)
      if (ANALYTICS_IDS.TIKTOK_PIXEL_ID) {
        await this.sendTikTokEventsAPI(eventName, parameters, userAgent, ipAddress);
      }
    } catch (error) {
      console.error('Server analytics tracking error:', error);
    }
  }
  
  private async sendGA4Event(eventName: string, parameters: any, userAgent?: string, ipAddress?: string) {
    // Implementation for GA4 Measurement Protocol v2
    // This requires an API secret from Google Analytics
    console.log('GA4 server event would be sent:', { eventName, parameters });
  }
  
  private async sendMetaConversionsAPI(eventName: string, parameters: any, userAgent?: string, ipAddress?: string) {
    // Implementation for Meta Conversions API
    // This requires an access token and business verification
    console.log('Meta Conversions API event would be sent:', { eventName, parameters });
  }
  
  private async sendTikTokEventsAPI(eventName: string, parameters: any, userAgent?: string, ipAddress?: string) {
    // Implementation for TikTok Events API
    // This requires an access token from TikTok Ads Manager
    console.log('TikTok Events API event would be sent:', { eventName, parameters });
  }
}

// Analytics configuration endpoint
export const getAnalyticsConfig = (req: Request, res: Response) => {
  res.json({
    ga4_id: ANALYTICS_IDS.GA4_ID,
    meta_pixel_id: ANALYTICS_IDS.META_PIXEL_ID,
    tiktok_pixel_id: ANALYTICS_IDS.TIKTOK_PIXEL_ID,
    gtm_id: ANALYTICS_IDS.GTM_ID,
    environment: process.env.NODE_ENV,
    debug_mode: process.env.NODE_ENV === 'development'
  });
};