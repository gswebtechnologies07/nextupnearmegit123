import { useEffect } from 'react';
import { initGA } from '@/lib/analytics';

// Marketing pixels and tracking scripts
const AnalyticsProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    // Initialize Google Analytics 4
    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (gaId) {
      initGA();
    }

    // Google Tag Manager
    const gtmId = import.meta.env.VITE_GTM_ID;
    if (gtmId && typeof window !== 'undefined') {
      // Initialize dataLayer
      window.dataLayer = window.dataLayer || [];
      
      // GTM script injection
      const gtmScript = document.createElement('script');
      gtmScript.async = true;
      gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
      document.head.appendChild(gtmScript);
      
      // GTM initialization
      window.dataLayer.push({
        'gtm.start': new Date().getTime(),
        event: 'gtm.js'
      });
    }

    // Meta Pixel (Facebook) script
    const metaPixelId = import.meta.env.VITE_META_PIXEL_ID;
    if (metaPixelId && typeof window !== 'undefined') {
      // Facebook Pixel initialization
      const loadFbPixel = () => {
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(script);
        
        // Initialize fbq
        (window as any).fbq = (window as any).fbq || function() {
          ((window as any).fbq.q = (window as any).fbq.q || []).push(arguments);
        };
        (window as any).fbq.l = +new Date();
      };
      loadFbPixel();
    }

    // TikTok Pixel script
    const tiktokPixelId = import.meta.env.VITE_TIKTOK_PIXEL_ID;
    if (tiktokPixelId && typeof window !== 'undefined') {
      // TikTok Pixel initialization
      const loadTikTokPixel = () => {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${tiktokPixelId}&lib=ttq`;
        document.head.appendChild(script);
        
        // Initialize ttq
        (window as any).TiktokAnalyticsObject = 'ttq';
        const ttq = ((window as any).ttq = (window as any).ttq || []);
        ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
        ttq.setAndDefer = function(t: any, e: any) {
          t[e] = function() {
            t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
          };
        };
        for (let i = 0; i < ttq.methods.length; i++) {
          ttq.setAndDefer(ttq, ttq.methods[i]);
        }
      };
      loadTikTokPixel();
    }
  }, []);

  return <>{children}</>;
};

export default AnalyticsProvider;