import { useEffect } from 'react';

// TypeScript declarations for global marketing pixels
declare global {
  interface Window {
    fbq: any;
    ttq: any;
    dataLayer: any[];
  }
}

interface AnalyticsEvent {
  eventName: string;
  parameters: {
    category?: string;
    label?: string;
    value?: number;
    currency?: string;
    content_id?: string;
    content_type?: string;
    price?: number;
    quantity?: number;
    transaction_id?: string;
    item_id?: string;
    item_name?: string;
    [key: string]: any;
  };
}

// Initialize Google Analytics 4
const initializeGA4 = () => {
  const ga4Id = import.meta.env.VITE_GA4_MEASUREMENT_ID;
  if (ga4Id && typeof window !== 'undefined') {
    // Load gtag script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
    document.head.appendChild(script);

    // Initialize gtag
    window.dataLayer = window.dataLayer || [];
    const gtag = (...args: any[]) => {
      window.dataLayer.push(arguments);
    };
    (window as any).gtag = gtag;
    gtag('js', new Date());
    gtag('config', ga4Id, {
      anonymize_ip: true,
      send_page_view: true
    });
  }
};

// Initialize Meta Pixel (Facebook)
const initializeMetaPixel = () => {
  const pixelId = import.meta.env.VITE_META_PIXEL_ID;
  if (pixelId && typeof window !== 'undefined' && window.fbq) {
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
  }
};

// Initialize TikTok Pixel
const initializeTikTokPixel = () => {
  const pixelId = import.meta.env.VITE_TIKTOK_PIXEL_ID;
  if (pixelId && typeof window !== 'undefined' && window.ttq) {
    window.ttq.load(pixelId);
    window.ttq.page();
  }
};

// Google Tag Manager data layer push
const pushToDataLayer = (event: AnalyticsEvent) => {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: event.eventName,
      ...event.parameters
    });
  }
};

export const useAnalytics = () => {
  useEffect(() => {
    // Initialize all tracking platforms
    initializeGA4();
    initializeMetaPixel();
    initializeTikTokPixel();
  }, []);

  // Track Google Analytics 4 events
  const trackGA4Event = (eventName: string, parameters: any) => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, {
        event_category: parameters.category || 'engagement',
        event_label: parameters.label,
        value: parameters.value,
        custom_parameters: parameters
      });
    }
  };

  // Track Meta Pixel events
  const trackMetaEvent = (eventName: string, parameters: any) => {
    if (typeof window !== 'undefined' && window.fbq) {
      const metaParameters: any = {};
      
      // Map common parameters to Meta format
      if (parameters.value) metaParameters.value = parameters.value;
      if (parameters.currency) metaParameters.currency = parameters.currency;
      if (parameters.content_id) metaParameters.content_ids = [parameters.content_id];
      if (parameters.content_type) metaParameters.content_type = parameters.content_type;
      if (parameters.quantity) metaParameters.num_items = parameters.quantity;
      
      window.fbq('track', eventName, metaParameters);
    }
  };

  // Track TikTok Pixel events
  const trackTikTokEvent = (eventName: string, parameters: any) => {
    if (typeof window !== 'undefined' && window.ttq) {
      const tiktokParameters: any = {};
      
      // Map common parameters to TikTok format
      if (parameters.content_id) tiktokParameters.content_id = parameters.content_id;
      if (parameters.content_type) tiktokParameters.content_type = parameters.content_type;
      if (parameters.price) tiktokParameters.price = parameters.price;
      if (parameters.quantity) tiktokParameters.quantity = parameters.quantity;
      if (parameters.currency) tiktokParameters.currency = parameters.currency;
      if (parameters.value) tiktokParameters.value = parameters.value;
      
      window.ttq.track(eventName, tiktokParameters);
    }
  };

  // Unified event tracking across all platforms
  const trackEvent = (event: AnalyticsEvent) => {
    const { eventName, parameters } = event;

    // Track on all platforms
    trackGA4Event(eventName, parameters);
    trackMetaEvent(eventName, parameters);
    trackTikTokEvent(eventName, parameters);
    
    // Push to Google Tag Manager data layer
    pushToDataLayer(event);
  };

  // Pre-configured event types for NextUpNearMe
  const trackBusinessView = (businessId: string, businessName: string, category: string) => {
    trackEvent({
      eventName: 'view_item',
      parameters: {
        category: 'business',
        label: 'business_view',
        content_id: businessId,
        content_type: 'business',
        item_id: businessId,
        item_name: businessName,
        custom_category: category
      }
    });
  };

  const trackNewsletterSignup = (city: string, email: string) => {
    trackEvent({
      eventName: 'sign_up',
      parameters: {
        category: 'engagement',
        label: 'newsletter_signup',
        content_type: 'newsletter',
        custom_city: city,
        custom_signup_type: 'monthly_digest'
      }
    });
  };

  const trackBusinessSubmission = (tier: string, category: string, city: string) => {
    trackEvent({
      eventName: 'begin_checkout',
      parameters: {
        category: 'business_submission',
        label: `${tier}_submission`,
        content_type: 'business_listing',
        custom_tier: tier,
        custom_category: category,
        custom_city: city
      }
    });
  };

  const trackPaymentComplete = (tier: string, amount: number, businessId: string) => {
    trackEvent({
      eventName: 'purchase',
      parameters: {
        category: 'ecommerce',
        label: 'listing_purchase',
        transaction_id: `listing_${businessId}_${Date.now()}`,
        value: amount,
        currency: 'USD',
        content_id: businessId,
        content_type: 'business_listing',
        custom_tier: tier
      }
    });
  };

  const trackContactFormSubmit = (formType: string) => {
    trackEvent({
      eventName: 'generate_lead',
      parameters: {
        category: 'engagement',
        label: 'contact_form',
        content_type: 'contact',
        custom_form_type: formType
      }
    });
  };

  const trackCitySearch = (cityName: string, resultCount: number) => {
    trackEvent({
      eventName: 'search',
      parameters: {
        category: 'navigation',
        label: 'city_search',
        search_term: cityName,
        custom_result_count: resultCount
      }
    });
  };

  const trackCategoryView = (categoryName: string, businessCount: number) => {
    trackEvent({
      eventName: 'view_item_list',
      parameters: {
        category: 'navigation',
        label: 'category_view',
        item_list_name: categoryName,
        custom_item_count: businessCount
      }
    });
  };

  return {
    trackEvent,
    trackBusinessView,
    trackNewsletterSignup,
    trackBusinessSubmission,
    trackPaymentComplete,
    trackContactFormSubmit,
    trackCitySearch,
    trackCategoryView
  };
};