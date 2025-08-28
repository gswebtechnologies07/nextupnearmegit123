import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddressSuggestion {
  id: string;
  description: string;
  place_id: string;
  types: string[];
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect?: (place: AddressSuggestion & { details?: any }) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  "data-testid"?: string;
}

export function AddressAutocomplete({
  value,
  onChange,
  onPlaceSelect,
  placeholder = "Enter address",
  className,
  disabled,
  "data-testid": testId,
}: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Mock data for development - replace with actual API calls
  const mockSuggestions: AddressSuggestion[] = [
    {
      id: "1",
      description: "123 Main Street, New York, NY, USA",
      place_id: "place_1",
      types: ["street_address"],
    },
    {
      id: "2", 
      description: "456 Broadway, New York, NY, USA",
      place_id: "place_2",
      types: ["street_address"],
    },
    {
      id: "3",
      description: "789 Fifth Avenue, New York, NY, USA",
      place_id: "place_3",
      types: ["street_address"],
    },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchAddresses = async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch(`/api/places/autocomplete?input=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (data.predictions) {
        const formattedSuggestions = data.predictions.map((prediction: any) => ({
          id: prediction.place_id,
          description: prediction.description,
          place_id: prediction.place_id,
          types: prediction.types || [],
        }));
        setSuggestions(formattedSuggestions);
      } else {
        setSuggestions([]);
      }
    } catch (error) {
      // Log error safely without crashing Vite
      console.log("Address search failed:", error);
      // Fallback to mock data for development
      const filtered = mockSuggestions.filter(suggestion =>
        suggestion.description.toLowerCase().includes(query.toLowerCase())
      );
      setSuggestions(filtered);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (inputValue: string) => {
    onChange(inputValue);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(() => {
      searchAddresses(inputValue);
      setIsOpen(inputValue.length >= 3);
    }, 300);
  };

  const handleSuggestionClick = async (suggestion: AddressSuggestion) => {
    onChange(suggestion.description);
    setIsOpen(false);
    setSuggestions([]);
    
    if (onPlaceSelect) {
      try {
        const response = await fetch(`/api/places/details/${suggestion.place_id}`);
        const data = await response.json();
        
        onPlaceSelect({
          ...suggestion,
          details: data.result,
        });
      } catch (error) {
        // Log error safely without crashing Vite
        console.log("Failed to fetch place details:", error);
        // Fallback to mock details
        onPlaceSelect({
          ...suggestion,
          details: {
            address_components: [
              { long_name: "123", short_name: "123", types: ["street_number"] },
              { long_name: "Main Street", short_name: "Main St", types: ["route"] },
              { long_name: "New York", short_name: "NY", types: ["locality"] },
              { long_name: "New York", short_name: "NY", types: ["administrative_area_level_1"] },
              { long_name: "10001", short_name: "10001", types: ["postal_code"] },
              { long_name: "United States", short_name: "US", types: ["country"] },
            ],
          },
        });
      }
    }
  };

  const clearInput = () => {
    onChange("");
    setSuggestions([]);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={placeholder}
          className={cn("pl-9 pr-9", className)}
          disabled={disabled}
          data-testid={testId}
          autoComplete="off"
        />
        {value && !disabled && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-gray-100"
            onClick={clearInput}
            data-testid={`${testId}-clear`}
          >
            <X size={14} />
          </Button>
        )}
      </div>

      {isOpen && (suggestions.length > 0 || isLoading) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {isLoading ? (
            <div className="px-3 py-2 text-sm text-gray-500">
              Searching addresses...
            </div>
          ) : (
            suggestions.map((suggestion) => (
              <button
                key={suggestion.id}
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 focus:bg-gray-50 focus:outline-none border-none bg-transparent"
                onClick={() => handleSuggestionClick(suggestion)}
                data-testid={`${testId}-suggestion-${suggestion.id}`}
              >
                <div className="flex items-start space-x-2">
                  <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">
                      {suggestion.description.split(',')[0]}
                    </div>
                    <div className="text-xs text-gray-500">
                      {suggestion.description.split(',').slice(1).join(',').trim()}
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}