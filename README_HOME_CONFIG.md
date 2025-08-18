# Home Page Configuration Guide

## Overview
The home page content is now centrally managed through `shared/home-config.ts`. This allows you to easily update what appears on the home page without touching component code.

## Managing Popular Cities

### Location: `shared/home-config.ts` - `POPULAR_CITIES` array

You can configure 3-6 cities that will appear in the city selector dropdowns on the home page.

### Examples:

**Minimum (3 cities):**
```typescript
export const POPULAR_CITIES: City[] = [
  { value: "austin", label: "Austin, TX" },
  { value: "denver", label: "Denver, CO" },
  { value: "seattle", label: "Seattle, WA" },
];
```

**Maximum (6 cities):**
```typescript
export const POPULAR_CITIES: City[] = [
  { value: "austin", label: "Austin, TX" },
  { value: "denver", label: "Denver, CO" },
  { value: "portland", label: "Portland, OR" },
  { value: "seattle", label: "Seattle, WA" },
  { value: "san-francisco", label: "San Francisco, CA" },
  { value: "new-york", label: "New York, NY" },
];
```

**Adding new cities:**
1. Add the city to the `POPULAR_CITIES` array
2. Use lowercase with hyphens for the `value` (e.g., "los-angeles")
3. Use proper formatting for the `label` (e.g., "Los Angeles, CA")

## Managing Home Page Categories

### Location: `shared/home-config.ts` - `HOME_PAGE_CATEGORIES` array

You can select any 4 categories from the available options to display on the home page.

### Available Categories:
- `food-drink` - Food & Drink 🍕
- `retail` - Retail & Shopping 🛍️
- `services` - Services ✂️
- `fitness` - Fitness & Wellness 💪
- `entertainment` - Entertainment 🎬
- `automotive` - Automotive 🚗
- `health` - Healthcare 🏥
- `professional` - Professional Services 💼

### Changing Categories:
Simply replace any category in the `HOME_PAGE_CATEGORIES` array with a different one from `ALL_CATEGORIES`.

**Example - Swapping entertainment for health:**
```typescript
export const HOME_PAGE_CATEGORIES: Category[] = [
  { id: 'food-drink', name: 'Food & Drink', icon: '🍕', count: 245, color: 'bg-red-50 hover:bg-red-100' },
  { id: 'retail', name: 'Retail & Shopping', icon: '🛍️', count: 189, color: 'bg-purple-50 hover:bg-purple-100' },
  { id: 'services', name: 'Services', icon: '✂️', count: 134, color: 'bg-blue-50 hover:bg-blue-100' },
  { id: 'health', name: 'Healthcare', icon: '🏥', count: 67, color: 'bg-teal-50 hover:bg-teal-100' }, // Changed from fitness
];
```

## Validation

The system includes automatic validation in development mode:
- Warns if you have fewer than 3 or more than 6 cities
- Warns if you don't have exactly 4 categories
- Warns if you reference invalid category IDs

## Quick Changes Checklist

✅ **To add a new city:** Add it to `POPULAR_CITIES` array  
✅ **To remove a city:** Remove it from `POPULAR_CITIES` array  
✅ **To change home page categories:** Update `HOME_PAGE_CATEGORIES` array  
✅ **To change default city:** Update `DEFAULT_CITY` export  

All changes take effect immediately without needing to touch any component files!