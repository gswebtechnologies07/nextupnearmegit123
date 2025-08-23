// Marketing Analytics Configuration
export const ANALYTICS_CONFIG = {
  // Google Analytics 4
  GA4_ID: import.meta.env.VITE_GA4_MEASUREMENT_ID || '',
  
  // Meta Pixel (Facebook)
  META_PIXEL_ID: import.meta.env.VITE_META_PIXEL_ID || '',
  
  // TikTok Pixel
  TIKTOK_PIXEL_ID: import.meta.env.VITE_TIKTOK_PIXEL_ID || '',
  
  // Google Tag Manager
  GTM_ID: import.meta.env.VITE_GTM_ID || '',
  
  // Analytics Environment
  IS_PRODUCTION: import.meta.env.PROD,
  IS_DEVELOPMENT: import.meta.env.DEV,
  
  // Debug mode for development
  ENABLE_DEBUG: import.meta.env.DEV && import.meta.env.VITE_ANALYTICS_DEBUG === 'true'
};

// Environment variable injection for HTML
export const injectAnalyticsIds = () => {
  if (typeof window !== 'undefined') {
    (window as any).__GTM_ID__ = ANALYTICS_CONFIG.GTM_ID;
    (window as any).__META_PIXEL_ID__ = ANALYTICS_CONFIG.META_PIXEL_ID;
    (window as any).__TIKTOK_PIXEL_ID__ = ANALYTICS_CONFIG.TIKTOK_PIXEL_ID;
    (window as any).__GA4_ID__ = ANALYTICS_CONFIG.GA4_ID;
  }
};

// Analytics debugging in development
export const debugAnalytics = (message: string, data?: any) => {
  if (ANALYTICS_CONFIG.ENABLE_DEBUG) {
    console.log(`[Analytics Debug] ${message}`, data || '');
  }
};