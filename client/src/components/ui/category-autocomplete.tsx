import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// All available subcategories from our platform
const ALL_SUBCATEGORIES = [
  // Food & Drink
  'Coffee Store', 'Restaurant', 'Bar & Lounge', 'Food Truck', 'Bakery', 'Fast Casual', 'Fine Dining',
  // Retail & Stores  
  'Clothing Store', 'Electronics', 'Home & Garden', 'Bookstore', 'Jewelry', 'Specialty Store', 'Department Store',
  // Fitness & Wellness
  'Gym', 'Yoga Studio', 'Spa', 'Martial Arts', 'Dance Studio', 'Pilates', 'Wellness Center',
  // Entertainment
  'Movie Theater', 'Live Music Venue', 'Comedy Club', 'Gaming Center', 'Bowling Alley', 'Arcade', 'Event Venue',
  // Services
  'Hair Salon', 'Barber Shop', 'Nail Salon', 'Repair Shop', 'Cleaning Service', 'Pet Grooming', 'Laundry Service',
  // Healthcare
  'Dental Office', 'Medical Clinic', 'Pharmacy', 'Urgent Care', 'Veterinary Clinic', 'Eye Care', 'Physical Therapy',
  // Automotive
  'Auto Repair', 'Car Dealership', 'Car Wash', 'Auto Parts', 'Gas Station', 'Tire Shop', 'Oil Change',
  // Professional Services
  'Law Firm', 'Accounting', 'Real Estate', 'Insurance', 'Consulting', 'Marketing Agency', 'Financial Services'
];

interface CategoryAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  'data-testid'?: string;
}

export function CategoryAutocomplete({ value, onChange, placeholder = "e.g., Restaurant, Retail Store, Gym", ...props }: CategoryAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(value);

  const filteredCategories = ALL_SUBCATEGORIES.filter(category =>
    category.toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setSearchValue(selectedValue);
    setOpen(false);
  };

  const handleInputChange = (inputValue: string) => {
    setSearchValue(inputValue);
    onChange(inputValue);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative">
          <Input
            value={searchValue}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            className="pr-8"
            {...props}
          />
          <ChevronDown 
            className={cn(
              "absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 transition-transform",
              open && "rotate-180"
            )}
          />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandList>
            {filteredCategories.length > 0 ? (
              <CommandGroup>
                {filteredCategories.map((category) => (
                  <CommandItem
                    key={category}
                    value={category}
                    onSelect={() => handleSelect(category)}
                    className="cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === category ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {category}
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : (
              <CommandEmpty className="p-4 text-center text-sm text-gray-500">
                <div className="space-y-2">
                  <p>"{searchValue}" is not in our category list.</p>
                  <p className="text-xs text-gray-400">
                    This will be flagged for admin review to add as a new category.
                  </p>
                </div>
              </CommandEmpty>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}