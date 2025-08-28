import { useState, useEffect, useMemo } from "react";
import { Search, MapPin, ChevronDown, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useQuery } from "@tanstack/react-query";

interface PopularCity {
  value: string;
  label: string;
}

// PopularCitiesList Component
function PopularCitiesList({ onCitySelect }: { onCitySelect: (city: { name: string; state: string; country: string }) => void }) {
  const { data: popularCities = [], isLoading } = useQuery<PopularCity[]>({
    queryKey: ['/api/popular-cities'],
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
    refetchOnMount: true,
    refetchOnWindowFocus: true
  });

  if (isLoading) {
    return (
      <div className="mt-4 px-1">
        <p className="text-xs sm:text-sm text-gray-600 mb-2 text-center">Popular cities:</p>
        <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="px-2 sm:px-3 py-1 h-6 bg-gray-200 animate-pulse rounded-full w-20"></div>
          ))}
        </div>
      </div>
    );
  }

  if (popularCities.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 px-1">
      <p className="text-xs sm:text-sm text-gray-600 mb-2 text-center">Popular cities:</p>
      <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center">
        {popularCities.slice(0, 6).map((city) => {
          // Convert popular city format to expected format
          const cityName = city.label.split(', ')[0];
          const stateCode = city.label.split(', ')[1];
          const cityObj = { name: cityName, state: stateCode, country: "USA" };
          
          return (
            <button
              key={city.value}
              onMouseDown={(e) => {
                e.preventDefault();
                onCitySelect(cityObj);
              }}
              className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors whitespace-nowrap"
              data-testid={`popular-city-${city.value}`}
            >
              {cityName}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const FALLBACK_POPULAR_CITIES = [
  // Major US Cities
  { name: "New York", state: "NY", country: "USA" },
  { name: "Los Angeles", state: "CA", country: "USA" },
  { name: "Chicago", state: "IL", country: "USA" },
  { name: "Houston", state: "TX", country: "USA" },
  { name: "Philadelphia", state: "PA", country: "USA" },
  { name: "Phoenix", state: "AZ", country: "USA" },
  { name: "San Antonio", state: "TX", country: "USA" },
  { name: "San Diego", state: "CA", country: "USA" },
  { name: "Dallas", state: "TX", country: "USA" },
  { name: "San Jose", state: "CA", country: "USA" },
  { name: "Austin", state: "TX", country: "USA" },
  { name: "Jacksonville", state: "FL", country: "USA" },
  { name: "Fort Worth", state: "TX", country: "USA" },
  { name: "Columbus", state: "OH", country: "USA" },
  { name: "Charlotte", state: "NC", country: "USA" },
  { name: "San Francisco", state: "CA", country: "USA" },
  { name: "Indianapolis", state: "IN", country: "USA" },
  { name: "Seattle", state: "WA", country: "USA" },
  { name: "Denver", state: "CO", country: "USA" },
  { name: "Washington", state: "DC", country: "USA" },
  { name: "Boston", state: "MA", country: "USA" },
  { name: "Nashville", state: "TN", country: "USA" },
  { name: "Detroit", state: "MI", country: "USA" },
  { name: "Portland", state: "OR", country: "USA" },
  { name: "Las Vegas", state: "NV", country: "USA" },
  { name: "Memphis", state: "TN", country: "USA" },
  { name: "Louisville", state: "KY", country: "USA" },
  { name: "Baltimore", state: "MD", country: "USA" },
  { name: "Milwaukee", state: "WI", country: "USA" },
  { name: "Albuquerque", state: "NM", country: "USA" },
  { name: "Tucson", state: "AZ", country: "USA" },
  { name: "Fresno", state: "CA", country: "USA" },
  { name: "Sacramento", state: "CA", country: "USA" },
  { name: "Kansas City", state: "MO", country: "USA" },
  { name: "Colorado Springs", state: "CO", country: "USA" },
  { name: "Raleigh", state: "NC", country: "USA" },
  { name: "Miami", state: "FL", country: "USA" },
  { name: "Atlanta", state: "GA", country: "USA" },
  { name: "Virginia Beach", state: "VA", country: "USA" },
  { name: "Omaha", state: "NE", country: "USA" },
  { name: "Oakland", state: "CA", country: "USA" },
  { name: "Minneapolis", state: "MN", country: "USA" },
  { name: "Tulsa", state: "OK", country: "USA" },
  { name: "Arlington", state: "TX", country: "USA" },
  { name: "New Orleans", state: "LA", country: "USA" },
  { name: "Wichita", state: "KS", country: "USA" },
  { name: "Cleveland", state: "OH", country: "USA" },
  { name: "Tampa", state: "FL", country: "USA" },
  { name: "Bakersfield", state: "CA", country: "USA" },
  { name: "Aurora", state: "CO", country: "USA" },
  { name: "Anaheim", state: "CA", country: "USA" },
  { name: "Honolulu", state: "HI", country: "USA" },
  { name: "Santa Ana", state: "CA", country: "USA" },
  { name: "Corpus Christi", state: "TX", country: "USA" },
  { name: "Riverside", state: "CA", country: "USA" },
  { name: "Lexington", state: "KY", country: "USA" },
  { name: "Stockton", state: "CA", country: "USA" },
  { name: "Henderson", state: "NV", country: "USA" },
  { name: "Saint Paul", state: "MN", country: "USA" },
  { name: "St. Louis", state: "MO", country: "USA" },
  { name: "Cincinnati", state: "OH", country: "USA" },
  { name: "Pittsburgh", state: "PA", country: "USA" },
  { name: "Greensboro", state: "NC", country: "USA" },
  { name: "Anchorage", state: "AK", country: "USA" },
  { name: "Plano", state: "TX", country: "USA" },
  { name: "Lincoln", state: "NE", country: "USA" },
  { name: "Orlando", state: "FL", country: "USA" },
  { name: "Irvine", state: "CA", country: "USA" },
  { name: "Newark", state: "NJ", country: "USA" },
  { name: "Durham", state: "NC", country: "USA" },
  { name: "Chula Vista", state: "CA", country: "USA" },
  { name: "Toledo", state: "OH", country: "USA" },
  { name: "Fort Wayne", state: "IN", country: "USA" },
  { name: "St. Petersburg", state: "FL", country: "USA" },
  { name: "Laredo", state: "TX", country: "USA" },
  { name: "Jersey City", state: "NJ", country: "USA" },
  { name: "Chandler", state: "AZ", country: "USA" },
  { name: "Madison", state: "WI", country: "USA" },
  { name: "Lubbock", state: "TX", country: "USA" },
  { name: "Scottsdale", state: "AZ", country: "USA" },
  { name: "Reno", state: "NV", country: "USA" },
  { name: "Buffalo", state: "NY", country: "USA" },
  { name: "Gilbert", state: "AZ", country: "USA" },
  { name: "Glendale", state: "AZ", country: "USA" },
  { name: "North Las Vegas", state: "NV", country: "USA" },
  { name: "Winston-Salem", state: "NC", country: "USA" },
  { name: "Chesapeake", state: "VA", country: "USA" },
  { name: "Norfolk", state: "VA", country: "USA" },
  { name: "Fremont", state: "CA", country: "USA" },
  { name: "Garland", state: "TX", country: "USA" },
  { name: "Irving", state: "TX", country: "USA" },
  { name: "Hialeah", state: "FL", country: "USA" },
  { name: "Richmond", state: "VA", country: "USA" },
  { name: "Boise", state: "ID", country: "USA" },
  { name: "Spokane", state: "WA", country: "USA" },
  { name: "Baton Rouge", state: "LA", country: "USA" },
  { name: "Brooklyn", state: "NY", country: "USA" },
  { name: "Bronx", state: "NY", country: "USA" },
  { name: "Queens", state: "NY", country: "USA" },
  { name: "Staten Island", state: "NY", country: "USA" },
  { name: "Manhattan", state: "NY", country: "USA" }
];

interface CitySearchProps {
  onCitySelect: (city: { name: string; state: string; country: string }) => void;
  placeholder?: string;
  className?: string;
  showButton?: boolean;
  buttonText?: string;
  simpleMode?: boolean; // New prop to hide popular cities dropdown
  noDefault?: boolean; // New prop to disable default city selection
}

export default function CitySearch({ 
  onCitySelect, 
  placeholder = "Enter City, State (e.g., Miami, FL)",
  className = "",
  showButton = true,
  buttonText = "Search",
  simpleMode = false,
  noDefault = false
}: CitySearchProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<typeof FALLBACK_POPULAR_CITIES>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCity, setSelectedCity] = useState<typeof FALLBACK_POPULAR_CITIES[0] | null>(null);

  // Fetch popular cities to set as default
  const { data: popularCities = [] } = useQuery<PopularCity[]>({
    queryKey: ['/api/popular-cities'],
    staleTime: 0,
    gcTime: 0,
  });

  // Track if this is initial load to set default
  const [hasSetDefault, setHasSetDefault] = useState(false);

  // Set first popular city as default when data loads (only once, unless noDefault is true)
  useEffect(() => {
    if (!noDefault && popularCities.length > 0 && !hasSetDefault && !query && !selectedCity) {
      const firstCity = popularCities[0];
      const cityName = firstCity.label.split(', ')[0];
      const stateCode = firstCity.label.split(', ')[1];
      const defaultCity = { name: cityName, state: stateCode, country: "USA" };
      
      setSelectedCity(defaultCity);
      setQuery(`${cityName}, ${stateCode}`);
      setHasSetDefault(true);
      // Don't show suggestions for default selection
      setShowSuggestions(false);
      setSuggestions([]);
    }
  }, [noDefault, popularCities, hasSetDefault, query, selectedCity]);

  // Use both local filtering and API search for better results
  const { data: apiSuggestions } = useQuery({
    queryKey: ['/api/search/locations', query || ''],
    queryFn: async () => {
      if (!query || query.trim().length === 0) {
        return [];
      }
      const response = await fetch(`/api/search/locations?q=${encodeURIComponent(query.trim())}`);
      if (!response.ok) {
        // Log error safely without crashing Vite
        console.log('Failed to fetch suggestions - using fallback');
        return [];
      }
      return response.json();
    },
    enabled: !!(query && query.trim().length > 0), // Enable for any non-empty query
    staleTime: 5000, // Reduce cache to 5 seconds for faster updates
    gcTime: 10000, // Reduce garbage collection time too
    retry: false, // Don't retry on errors to avoid loops
  });

  // Memoize suggestions calculation to prevent unnecessary re-renders
  const computedSuggestions = useMemo(() => {
    if (query.length === 0) return [];
    
    // Filter local popular cities
    const localFiltered = FALLBACK_POPULAR_CITIES.filter(city =>
      city.name.toLowerCase().includes(query.toLowerCase()) ||
      city.state.toLowerCase().includes(query.toLowerCase()) ||
      `${city.name}, ${city.state}`.toLowerCase().includes(query.toLowerCase())
    );

    // Convert API results to our city format (only if we have API results)
    const apiConverted = Array.isArray(apiSuggestions) ? 
      apiSuggestions.map(cityString => {
        const [cityName, state] = cityString.split(', ');
        return { name: cityName, state: state || '', country: 'USA' };
      }) : [];

    // Combine and deduplicate suggestions
    const combined = [...localFiltered, ...apiConverted];
    return combined.filter((city, index, self) => 
      index === self.findIndex(c => c.name === city.name && c.state === city.state)
    ).slice(0, 8);
  }, [query, apiSuggestions]);

  // Update suggestions state only when computedSuggestions changes
  useEffect(() => {
    setSuggestions(computedSuggestions);
    // Show suggestions when user is actively typing
    // Always show if there's a query and user hasn't selected a city yet
    const shouldShow = query.length > 0 && !selectedCity && (computedSuggestions.length > 0 || query.length > 1);
    setShowSuggestions(shouldShow);
  }, [computedSuggestions, query, selectedCity]);

  const handleCitySelect = (city: typeof FALLBACK_POPULAR_CITIES[0]) => {
    setSelectedCity(city);
    setQuery(`${city.name}, ${city.state}`);
    setShowSuggestions(false);
    setSuggestions([]); // Clear suggestions immediately
    onCitySelect(city);
  };

  const handleSearch = () => {
    if (selectedCity) {
      onCitySelect(selectedCity);
    } else if (query) {
      // Handle manual entry or ZIP code - try to extract city name
      const cityName = query.includes(',') ? query.split(',')[0].trim() : query.trim();
      const city = { name: cityName, state: "", country: "USA" };
      onCitySelect(city);
    }
  };

  return (
    <div className={`relative ${className}`}>
      {showButton ? (
        /* Unified search bar with button - single rounded container */
        <div className="flex border-2 border-gray-300 rounded-xl focus-within:border-num-teal focus-within:ring-1 focus-within:ring-num-teal transition-colors overflow-hidden bg-white">
          <div className="relative flex-1">
            <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="text"
              placeholder={placeholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedCity(null);
              }}
              onFocus={() => {
                // Always show suggestions on focus if there's text or potential for typing
                setShowSuggestions(query.length > 0 || !selectedCity);
              }}
              onBlur={() => {
                // Delay hiding suggestions to allow for clicks
                setTimeout(() => {
                  setShowSuggestions(false);
                  setSuggestions([]);
                }, 200);
              }}
              className="pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 text-sm sm:text-base border-0 rounded-none focus:ring-0 focus:outline-none bg-transparent text-gray-900 placeholder-gray-500 w-full"
              data-testid="input-city-search"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery("");
                  setSelectedCity(null);
                  setShowSuggestions(false);
                  setSuggestions([]);
                  setHasSetDefault(false); // Allow default to be set again if needed
                }}
                className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                data-testid="button-clear-search"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <Button 
            onClick={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="px-4 sm:px-8 py-2.5 sm:py-3 bg-num-teal hover:bg-num-dark-teal text-white rounded-none border-0 rounded-r-xl text-sm sm:text-base"
            data-testid="button-city-search"
          >
            {buttonText}
          </Button>
        </div>
      ) : (
        /* Simple search input without button */
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <Input
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedCity(null);
            }}
            onFocus={() => {
              // Always show suggestions on focus if there's text or potential for typing  
              setShowSuggestions(query.length > 0 || !selectedCity);
            }}
            onBlur={() => {
              // Delay hiding suggestions to allow for clicks
              setTimeout(() => {
                setShowSuggestions(false);
                setSuggestions([]);
              }, 200);
            }}
            className="pl-12 pr-12 py-3 text-base border-2 border-gray-300 focus:border-num-teal focus:ring-num-teal rounded-xl text-gray-900 placeholder-gray-500"
            data-testid="input-city-search"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                setSelectedCity(null);
                setShowSuggestions(false);
                setSuggestions([]);
              }}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              data-testid="button-clear-search"
            >
              <X size={18} />
            </button>
          )}
        </div>
      )}

      {/* Suggestions Dropdown */}
      {showSuggestions && (suggestions.length > 0 || query) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
          {suggestions.length > 0 ? (
            <>
              {suggestions.map((city, index) => (
                <button
                  key={`${city.name}-${city.state}`}
                  onMouseDown={(e) => {
                    e.preventDefault(); // Prevent blur event from firing first
                    handleCitySelect(city);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 first:rounded-t-xl transition-colors"
                  data-testid={`city-suggestion-${index}`}
                >
                  <MapPin size={16} className="text-gray-400 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">{city.name}</div>
                    <div className="text-sm text-gray-500">{city.state}, {city.country}</div>
                  </div>
                </button>
              ))}
              {/* Add custom city option when there are suggestions */}
              {query && query.length > 2 && (
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const cityName = query.includes(',') ? query.split(',')[0].trim() : query.trim();
                    const stateGuess = query.includes(',') ? query.split(',')[1]?.trim() : '';
                    const customCity = { name: cityName, state: stateGuess || "", country: "USA" };
                    handleCitySelect(customCity);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 border-t border-blue-200 bg-blue-25 flex items-center space-x-3 last:rounded-b-xl transition-colors"
                  data-testid="custom-city-option"
                >
                  <MapPin size={16} className="text-blue-500 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-blue-700">
                      Add "{query}" as a new location
                    </div>
                    <div className="text-xs text-blue-500">
                      Don't see your city? Include the state code (e.g., "Miami, FL")
                    </div>
                  </div>
                </button>
              )}
            </>
          ) : query && query.length > 2 ? (
            <div className="p-4">
              <button
                onMouseDown={(e) => {
                  e.preventDefault();
                  const cityName = query.includes(',') ? query.split(',')[0].trim() : query.trim();
                  const stateGuess = query.includes(',') ? query.split(',')[1]?.trim() : '';
                  const customCity = { name: cityName, state: stateGuess || "", country: "USA" };
                  handleCitySelect(customCity);
                }}
                className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded-md border border-blue-200 bg-blue-25 flex items-center space-x-3 transition-colors"
                data-testid="custom-city-only-option"
              >
                <MapPin size={16} className="text-blue-500 flex-shrink-0" />
                <div>
                  <div className="font-medium text-blue-700">
                    Add "{query}" as a new location
                  </div>
                  <div className="text-xs text-blue-500 mt-1">
                    Don't see your city? Please use format "City, State" (e.g., "Fort Lauderdale, FL")
                  </div>
                </div>
              </button>
            </div>
          ) : null}
        </div>
      )}

      {/* Popular Cities - only show when not in simple mode */}
      {!simpleMode && <PopularCitiesList onCitySelect={handleCitySelect} />}
    </div>
  );
}