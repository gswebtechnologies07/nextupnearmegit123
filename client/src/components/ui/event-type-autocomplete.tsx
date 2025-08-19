import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

// Event-specific subcategories from the comprehensive list
const EVENT_SUBCATEGORIES = [
  // Events & Experiences
  'Concerts & Live Music',
  'Festivals & Fairs', 
  'Farmers Markets',
  'Art Galleries & Exhibitions',
  'Theater & Performing Arts',
  'Sports Games & Tournaments',
  'Pop-Up Shops',
  'Conferences & Conventions',
  'Networking Events',
  'Comedy Shows',
  'Nightclubs & Dance Venues',
  
  // Deals & Launch Offers
  'Grand Opening Discounts',
  'Buy-One-Get-One Offers',
  'Membership & Subscription Deals',
  'Free Trials & Samples',
  'Limited-Time Promotions',
  
  // Coming Soon & Pre-Launch
  'Relocating Businesses',
  'Expanding Businesses',
  'Seasonal Pop-Ups',
  'Opening Soon Announcements',
  'Pre-Launch Signups & Waitlists'
];

interface EventTypeAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  'data-testid'?: string;
}

export function EventTypeAutocomplete({ value, onChange, placeholder = "e.g., Concerts & Live Music, Grand Opening Discounts", ...props }: EventTypeAutocompleteProps) {
  const [searchValue, setSearchValue] = useState(value);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredCategories, setFilteredCategories] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchValue(value);
  }, [value]);

  useEffect(() => {
    const filtered = searchValue
      ? EVENT_SUBCATEGORIES.filter(category =>
          category.toLowerCase().includes(searchValue.toLowerCase())
        ).slice(0, 8) // Limit to 8 suggestions
      : EVENT_SUBCATEGORIES.slice(0, 8);
    
    setFilteredCategories(filtered);
  }, [searchValue]);

  const handleInputChange = (inputValue: string) => {
    setSearchValue(inputValue);
    onChange(inputValue);
    setShowSuggestions(true);
  };

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setSearchValue(selectedValue);
    setShowSuggestions(false);
  };

  const handleInputFocus = () => {
    setShowSuggestions(true);
  };

  const handleInputBlur = () => {
    // Delay hiding suggestions to allow clicks
    setTimeout(() => setShowSuggestions(false), 150);
  };

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        value={searchValue}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        placeholder={placeholder}
        autoComplete="off"
        {...props}
      />
      
      {showSuggestions && (filteredCategories.length > 0 || searchValue) && (
        <div 
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-64 overflow-y-auto"
        >
          {filteredCategories.length > 0 ? (
            <>
              {filteredCategories.map((category, index) => (
                <div
                  key={category}
                  onClick={() => handleSelect(category)}
                  className="px-3 py-2 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                >
                  <div className="text-sm text-gray-900">{category}</div>
                </div>
              ))}
            </>
          ) : searchValue ? (
            <div className="p-3 text-sm text-gray-500">
              <div className="space-y-2">
                <p>"{searchValue}" is not in our event category list.</p>
                <p className="text-xs text-gray-400">
                  This will be flagged for admin review to add as a new event category.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}