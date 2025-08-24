import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GoogleMapProps {
  address: string;
  city: string;
  state: string;
  zipCode?: string;
  businessName: string;
  className?: string;
}

interface MapLocation {
  lat: number;
  lng: number;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export default function GoogleMap({ 
  address, 
  city, 
  state, 
  zipCode, 
  businessName, 
  className = "" 
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [location, setLocation] = useState<MapLocation | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fullAddress = `${address}, ${city}, ${state} ${zipCode || ''}`.trim();

  // Load Google Maps API
  useEffect(() => {
    // Check if API key is available and not a placeholder
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'your_google_maps_key') {
      console.log('Google Maps API key not configured - showing fallback');
      setError('Maps unavailable - view on Google Maps instead');
      return;
    }

    if (window.google && window.google.maps) {
      setMapLoaded(true);
      return;
    }

    // Create script tag
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      setMapLoaded(true);
    };
    
    script.onerror = () => {
      setError('Failed to load Google Maps - check API key and network connection');
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup: remove script if component unmounts
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  // Geocode address and initialize map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const geocoder = new window.google.maps.Geocoder();
    
    geocoder.geocode({ address: fullAddress }, (results: any[], status: string) => {
      if (status === 'OK' && results[0]) {
        const location = results[0].geometry.location;
        const latLng = {
          lat: location.lat(),
          lng: location.lng()
        };
        
        setLocation(latLng);

        // Initialize map
        const map = new window.google.maps.Map(mapRef.current, {
          center: latLng,
          zoom: 16,
          styles: [
            {
              featureType: "poi.business",
              stylers: [{ visibility: "off" }]
            }
          ]
        });

        // Add marker
        const marker = new window.google.maps.Marker({
          position: latLng,
          map: map,
          title: businessName,
          icon: {
            url: 'data:image/svg+xml;base64,' + btoa(`
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="#00BFA6" stroke="white" stroke-width="4"/>
                <path d="M16 8C13.2386 8 11 10.2386 11 13C11 17.5 16 24 16 24C16 24 21 17.5 21 13C21 10.2386 18.7614 8 16 8Z" fill="white"/>
                <circle cx="16" cy="13" r="3" fill="#00BFA6"/>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(32, 32),
            anchor: new window.google.maps.Point(16, 32)
          }
        });

        // Add info window
        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; font-family: system-ui, -apple-system, sans-serif;">
              <h3 style="margin: 0 0 8px 0; font-size: 16px; color: #1f2937;">${businessName}</h3>
              <p style="margin: 0; font-size: 14px; color: #6b7280;">${fullAddress}</p>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });

      } else {
        setError('Could not find location for this address');
        console.error('Geocoder failed:', status);
      }
    });
  }, [mapLoaded, fullAddress, businessName]);

  const openInGoogleMaps = () => {
    const encodedAddress = encodeURIComponent(fullAddress);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
  };

  const getDirections = () => {
    if (location) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`, '_blank');
    } else {
      openInGoogleMaps();
    }
  };

  // Show error state
  if (error) {
    return (
      <div className={`bg-gray-100 rounded-lg p-6 ${className}`}>
        <div className="text-center">
          <MapPin className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-800">{businessName}</p>
            <p className="text-sm text-gray-600">{fullAddress}</p>
            <Button 
              onClick={openInGoogleMaps}
              variant="outline" 
              size="sm"
              className="mt-3"
              data-testid="button-open-maps"
            >
              <ExternalLink size={16} className="mr-2" />
              View on Google Maps
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state
  if (!mapLoaded) {
    return (
      <div className={`bg-gray-100 rounded-lg p-6 ${className}`}>
        <div className="text-center">
          <div className="animate-pulse">
            <div className="mx-auto h-12 w-12 bg-gray-300 rounded-full mb-3"></div>
            <div className="h-4 bg-gray-300 rounded mx-auto w-32 mb-2"></div>
            <div className="h-3 bg-gray-300 rounded mx-auto w-48"></div>
          </div>
          <p className="text-gray-500 mt-4">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg overflow-hidden shadow-sm border ${className}`}>
      <div 
        ref={mapRef} 
        className="w-full h-64 bg-gray-200"
        data-testid="google-map"
      />
      
      {/* Map Controls */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex-1">
            <p className="font-medium text-gray-900 text-sm">{businessName}</p>
            <p className="text-gray-600 text-xs">{fullAddress}</p>
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={getDirections}
              size="sm"
              className="bg-teal-600 hover:bg-teal-700 text-white"
              data-testid="button-directions"
            >
              <Navigation size={16} className="mr-2" />
              Directions
            </Button>
            <Button 
              onClick={openInGoogleMaps}
              variant="outline" 
              size="sm"
              data-testid="button-view-larger"
            >
              <ExternalLink size={16} className="mr-2" />
              View Larger
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Fallback component when Google Maps API key is not available
export function MapFallback({ 
  address, 
  city, 
  state, 
  zipCode, 
  businessName, 
  className = "" 
}: GoogleMapProps) {
  const fullAddress = `${address}, ${city}, ${state} ${zipCode || ''}`.trim();
  
  const openInGoogleMaps = () => {
    const encodedAddress = encodeURIComponent(fullAddress);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
  };

  return (
    <div className={`bg-gray-100 rounded-lg p-6 ${className}`}>
      <div className="text-center">
        <MapPin className="mx-auto h-12 w-12 text-teal-600 mb-3" />
        <p className="text-lg font-medium text-gray-900 mb-2">{businessName}</p>
        <p className="text-gray-600 mb-4">{fullAddress}</p>
        <Button 
          onClick={openInGoogleMaps}
          className="bg-teal-600 hover:bg-teal-700 text-white"
          data-testid="button-open-maps-fallback"
        >
          <ExternalLink size={16} className="mr-2" />
          View on Google Maps
        </Button>
      </div>
    </div>
  );
}