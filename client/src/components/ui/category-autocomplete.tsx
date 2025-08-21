import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

// All available subcategories from our platform - Updated comprehensive list
const ALL_SUBCATEGORIES = [
  // Food & Drink
  'Restaurants', 'Cafés & Coffee Shops', 'Juice Bars & Smoothies', 'Bakeries & Dessert Shops', 'Fast Food & Takeout', 
  'Fine Dining', 'Bars & Pubs', 'Breweries', 'Wineries', 'Food Trucks', 'Supermarkets & Specialty Grocers',
  
  // Health & Wellness
  'Gyms & Fitness Centers', 'Yoga & Pilates Studios', 'Martial Arts & Boxing Gyms', 'Physical Therapy Clinics', 
  'Chiropractors', 'Nutritionists & Diet Centers', 'Spas & Wellness Centers', 'Meditation Centers', 'Holistic Health Clinics',
  
  // Beauty & Grooming
  'Hair Salons', 'Barber Shops', 'Nail Salons', 'Day Spas', 'Massage Therapy', 'Skin Care Clinics', 
  'Cosmetic Clinics', 'Makeup Studios', 'Tanning Salons',
  
  // Retail & Shopping
  'Clothing Boutiques', 'Shoe Stores', 'Jewelry Stores', 'Bookstores', 'Electronics Stores', 'Furniture Stores', 
  'Home Goods & Decor', 'Toy Stores', 'Sporting Goods Stores', 'Thrift & Vintage Shops', 'Shopping Malls', 
  'Pet Supply Stores', 'Gas Stations',
  
  // Events & Experiences
  'Concerts & Live Music', 'Festivals & Fairs', 'Farmers Markets', 'Art Galleries & Exhibitions', 
  'Theater & Performing Arts', 'Sports Games & Tournaments', 'Pop-Up Shops', 'Conferences & Conventions', 
  'Networking Events', 'Comedy Shows', 'Nightclubs & Dance Venues',
  
  // Home & Local Services
  'Cleaning Companies', 'Plumbers', 'Electricians', 'General Contractors', 'Moving Companies', 'Real Estate Offices', 
  'Storage Facilities', 'Landscaping & Lawn Care', 'Pest Control', 'Car Washes & Auto Detailers', 'Auto Repair Shops', 
  'Handyman Services',
  
  // Professional Services
  'Law Firms', 'Accounting & Tax Services', 'Financial Advisors', 'Marketing Agencies', 'Business Consultants', 
  'IT & Tech Services', 'Printing & Copy Shops', 'Coworking Spaces', 'Staffing Agencies',
  
  // Kids & Education
  'Preschools & Daycares', 'Tutoring Centers', 'Music Schools', 'Art Schools', 'Dance Schools', 'Martial Arts for Kids', 
  'Toy & Hobby Shops', 'After-School Programs', 'Summer Camps',
  
  // Pets
  'Veterinary Clinics', 'Pet Groomers', 'Dog Daycare & Boarding', 'Pet Training Centers', 'Pet Stores & Boutiques', 
  'Animal Shelters & Adoption Centers',
  
  // Entertainment & Leisure
  'Movie Theaters', 'Bowling Alleys', 'Escape Rooms', 'Arcades', 'Golf Courses & Mini Golf', 'Amusement Parks', 
  'Water Parks', 'Museums', 'Zoos & Aquariums', 'Private Clubs',
  
  // Deals & Launch Offers
  'Grand Opening Discounts', 'Buy-One-Get-One Offers', 'Membership & Subscription Deals', 'Free Trials & Samples', 
  'Limited-Time Promotions',
  
  // Coming Soon & Pre-Launch
  'Relocating Businesses', 'Expanding Businesses', 'Seasonal Pop-Ups', 'Opening Soon Announcements', 
  'Pre-Launch Signups & Waitlists'
];

interface CategoryAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  'data-testid'?: string;
}

export function CategoryAutocomplete({ value, onChange, placeholder = "e.g., Hair Salons, Restaurants, Auto Repair", ...props }: CategoryAutocompleteProps) {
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
      ? ALL_SUBCATEGORIES.filter(category =>
          category.toLowerCase().includes(searchValue.toLowerCase())
        ).slice(0, 8) // Limit to 8 suggestions
      : ALL_SUBCATEGORIES.slice(0, 8);
    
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
                <p>"{searchValue}" is not in our category list.</p>
                <p className="text-xs text-gray-400">
                  You can still use this business type - it will be flagged for admin review to add as a new category.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}