import { useState, useEffect } from "react";
import { Search, MapPin, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const POPULAR_CITIES = [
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
  { name: "El Paso", state: "TX", country: "USA" },
  { name: "Nashville", state: "TN", country: "USA" },
  { name: "Detroit", state: "MI", country: "USA" },
  { name: "Oklahoma City", state: "OK", country: "USA" },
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
  { name: "Mesa", state: "AZ", country: "USA" },
  { name: "Kansas City", state: "MO", country: "USA" },
  { name: "Atlanta", state: "GA", country: "USA" },
  { name: "Long Beach", state: "CA", country: "USA" },
  { name: "Colorado Springs", state: "CO", country: "USA" },
  { name: "Raleigh", state: "NC", country: "USA" },
  { name: "Miami", state: "FL", country: "USA" },
  { name: "Virginia Beach", state: "VA", country: "USA" },
  { name: "Omaha", state: "NE", country: "USA" },
  { name: "Oakland", state: "CA", country: "USA" },
  { name: "Minneapolis", state: "MN", country: "USA" },
  { name: "Tulsa", state: "OK", country: "USA" },
  { name: "Arlington", state: "TX", country: "USA" },
  { name: "New Orleans", state: "LA", country: "USA" }
];

interface CitySearchProps {
  onCitySelect: (city: { name: string; state: string; country: string }) => void;
  placeholder?: string;
  className?: string;
  showButton?: boolean;
  buttonText?: string;
}

export default function CitySearch({ 
  onCitySelect, 
  placeholder = "Enter ZIP Code or City (e.g., 10001 or Brooklyn)",
  className = "",
  showButton = true,
  buttonText = "Search"
}: CitySearchProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<typeof POPULAR_CITIES>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCity, setSelectedCity] = useState<typeof POPULAR_CITIES[0] | null>(null);

  useEffect(() => {
    if (query.length > 1) {
      const filtered = POPULAR_CITIES.filter(city =>
        city.name.toLowerCase().includes(query.toLowerCase()) ||
        city.state.toLowerCase().includes(query.toLowerCase()) ||
        query.match(/^\d{5}$/) // ZIP code pattern
      ).slice(0, 8);
      
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const handleCitySelect = (city: typeof POPULAR_CITIES[0]) => {
    setSelectedCity(city);
    setQuery(`${city.name}, ${city.state}`);
    setShowSuggestions(false);
    onCitySelect(city);
  };

  const handleSearch = () => {
    if (selectedCity) {
      onCitySelect(selectedCity);
    } else if (query) {
      // Handle manual entry or ZIP code
      const city = { name: query, state: "", country: "USA" };
      onCitySelect(city);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="flex">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <Input
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(suggestions.length > 0)}
            className="pl-12 pr-4 py-3 text-base rounded-l-xl border-r-0 focus:border-primary focus:ring-primary"
            data-testid="input-city-search"
          />
        </div>
        {showButton && (
          <Button 
            onClick={handleSearch}
            className="px-8 py-3 bg-primary hover:bg-primary/90 text-white rounded-r-xl rounded-l-none border border-primary"
            data-testid="button-city-search"
          >
            {buttonText}
          </Button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
          {suggestions.map((city, index) => (
            <button
              key={`${city.name}-${city.state}`}
              onClick={() => handleCitySelect(city)}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 first:rounded-t-xl last:rounded-b-xl"
              data-testid={`city-suggestion-${index}`}
            >
              <MapPin size={16} className="text-gray-400 flex-shrink-0" />
              <div>
                <div className="font-medium text-gray-900">{city.name}</div>
                <div className="text-sm text-gray-500">{city.state}, {city.country}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Popular Cities */}
      <div className="mt-4">
        <p className="text-sm text-gray-600 mb-2">Popular cities:</p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CITIES.slice(0, 6).map((city) => (
            <button
              key={`${city.name}-${city.state}`}
              onClick={() => handleCitySelect(city)}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
              data-testid={`popular-city-${city.name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}