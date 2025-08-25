import { useEffect, useState } from 'react';

export interface WebVitalsMetric {
  name: 'CLS' | 'FID' | 'FCP' | 'LCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  entries: PerformanceEntry[];
}

export interface WebVitalsData {
  cls?: WebVitalsMetric;
  fid?: WebVitalsMetric;
  fcp?: WebVitalsMetric;
  lcp?: WebVitalsMetric;
  ttfb?: WebVitalsMetric;
}

// Thresholds based on Google's Core Web Vitals recommendations
const THRESHOLDS = {
  CLS: { good: 0.1, poor: 0.25 },
  FID: { good: 100, poor: 300 },
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 },
};

function getRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
  const thresholds = THRESHOLDS[name as keyof typeof THRESHOLDS];
  if (!thresholds) return 'good';
  
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.poor) return 'needs-improvement';
  return 'poor';
}

export function useCoreWebVitals() {
  const [vitals, setVitals] = useState<WebVitalsData>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    // Dynamic import to avoid loading the library on the server
    import('web-vitals').then((webVitals) => {
      if (!isMounted) return;

      const updateVitals = (metric: WebVitalsMetric) => {
        if (!isMounted) return;
        
        setVitals(prev => ({
          ...prev,
          [metric.name.toLowerCase()]: {
            ...metric,
            rating: getRating(metric.name, metric.value)
          }
        }));
      };

      // Collect all Core Web Vitals
      webVitals.onCLS(updateVitals);
      webVitals.onFID(updateVitals);
      webVitals.onFCP(updateVitals);
      webVitals.onLCP(updateVitals);
      webVitals.onTTFB(updateVitals);

      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return { vitals, isLoading };
}

// Hook for reporting vitals to analytics
export function useWebVitalsReporting() {
  const { vitals } = useCoreWebVitals();

  useEffect(() => {
    // Report to Google Analytics if available
    if (typeof window !== 'undefined' && (window as any).gtag) {
      Object.values(vitals).forEach(metric => {
        if (metric) {
          (window as any).gtag('event', metric.name, {
            event_category: 'Web Vitals',
            value: Math.round(metric.value),
            event_label: metric.id,
            non_interaction: true,
          });
        }
      });
    }
  }, [vitals]);

  return vitals;
}

// Performance monitoring component
export function PerformanceMonitor({ children }: { children: React.ReactNode }) {
  useWebVitalsReporting();
  
  // Monitor resource loading
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach(entry => {
        // Monitor long tasks (> 50ms)
        if (entry.entryType === 'longtask') {
          console.warn('Long task detected:', entry.duration);
          
          if ((window as any).gtag) {
            (window as any).gtag('event', 'long_task', {
              event_category: 'Performance',
              value: Math.round(entry.duration),
              non_interaction: true,
            });
          }
        }

        // Monitor layout shifts
        if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
          console.log('Layout shift:', (entry as any).value);
        }
      });
    });

    // Observe performance entries
    try {
      observer.observe({ entryTypes: ['longtask', 'layout-shift'] });
    } catch (e) {
      // Fallback for browsers that don't support these entry types
      console.log('Performance Observer not fully supported');
    }

    return () => observer.disconnect();
  }, []);

  return <>{children}</>;
}