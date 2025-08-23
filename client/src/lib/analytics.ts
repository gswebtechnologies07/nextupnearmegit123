// Define the gtag function globally
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Initialize Google Analytics
export const initGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;

  if (!measurementId) {
    console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    return;
  }

  // Add Google Analytics script to the head
  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script1);

  // Initialize gtag
  const script2 = document.createElement('script');
  script2.textContent = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${measurementId}');
  `;
  document.head.appendChild(script2);

  console.log('Google Analytics initialized with ID:', measurementId);
};

// Track page views - useful for single-page applications
export const trackPageView = (url: string) => {
  if (typeof window === 'undefined' || !window.gtag) return;
  
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) return;
  
  window.gtag('config', measurementId, {
    page_path: url
  });
};

// Track events
export const trackEvent = (
  action: string, 
  category?: string, 
  label?: string, 
  value?: number
) => {
  if (typeof window === 'undefined' || !window.gtag) return;
  
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Business-specific tracking functions for NextUpNearMe
export const trackBusinessView = (businessId: string, businessName: string) => {
  trackEvent('view_business', 'engagement', `${businessName} (${businessId})`);
};

export const trackBusinessFollow = (businessId: string, businessName: string) => {
  trackEvent('follow_business', 'engagement', `${businessName} (${businessId})`);
};

export const trackBusinessShare = (businessId: string, businessName: string, platform: string) => {
  trackEvent('share_business', 'engagement', `${businessName} via ${platform}`, 1);
};

export const trackSearch = (searchTerm: string, resultCount: number) => {
  trackEvent('search', 'discovery', searchTerm, resultCount);
};

export const trackBusinessSubmission = (tier: string) => {
  trackEvent('business_submission', 'conversion', tier);
};

export const trackPayment = (tier: string, amount: number) => {
  trackEvent('purchase', 'conversion', tier, amount);
};

export const trackNewsletterSignup = (location: string) => {
  trackEvent('newsletter_signup', 'engagement', location);
};

export const trackCitySearch = (cityName: string) => {
  trackEvent('city_search', 'discovery', cityName);
};

export const trackBusinessContact = (businessId: string, contactMethod: string) => {
  trackEvent('business_contact', 'engagement', `${businessId}_${contactMethod}`);
};

export const trackFilterUsage = (filterType: string, filterValue: string) => {
  trackEvent('filter_usage', 'discovery', `${filterType}:${filterValue}`);
};