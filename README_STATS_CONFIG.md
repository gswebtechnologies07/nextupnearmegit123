# NextUpNearMe Stats Configuration Guide

## Overview
All platform statistics are now centralized in `shared/stats-config.ts` for easy management and consistency across the entire website.

## How to Update Stats

### 1. Edit the Main Configuration
Go to `shared/stats-config.ts` and update the numbers in the `PLATFORM_STATS` object:

```typescript
export const PLATFORM_STATS = {
  // Total businesses and events listed on platform
  totalListings: 2847,        // UPDATE THIS NUMBER
  
  // Number of cities with active listings  
  totalCities: 156,           // UPDATE THIS NUMBER
  
  // Weekly digest subscribers count
  weeklySubscribers: 43291,   // UPDATE THIS NUMBER
  
  // Additional stats for different pages
  featuredBusinesses: 420,    // UPDATE THIS NUMBER
  recentlyOpened: 180,        // UPDATE THIS NUMBER
  
  // Admin/dashboard specific stats
  pendingApprovals: 23,       // UPDATE THIS NUMBER
  activeBusinessUsers: 156    // UPDATE THIS NUMBER
};
```

### 2. Changes Apply Automatically
Once you save the file, all these locations update automatically:
- ✅ **Homepage stats bar** (main hero section)
- ✅ **About page stats section** (4-column grid)  
- ✅ **Weekly Digest stats** (3-column section)
- ✅ **Other pages** that reference these numbers

### 3. Formatted Display
Numbers are automatically formatted with commas (e.g., 43,291 instead of 43291) using the `FORMATTED_STATS` object.

## Where Stats Appear

### Homepage (`/`)
- Stats bar below hero: "X new businesses & events listed • X cities • X people getting weekly updates"

### About Page (`/about`)
- Businesses Listed: `totalListings`
- Cities Covered: `totalCities`  
- Weekly Subscribers: `weeklySubscribers`
- Events This Month: `1,205` (still hardcoded - can be made dynamic later)

### Weekly Digest Section
- Active Subscribers: `weeklySubscribers`
- Businesses Featured: `totalListings`
- Cities Covered: `totalCities`

### Other Locations
Additional pages that reference these stats:
- Business Dashboard
- Admin Panel
- How It Works page
- Advertising page

## Benefits
1. **Single Source of Truth**: Update once, changes everywhere
2. **Consistency**: No mismatched numbers across pages
3. **Easy Maintenance**: No hunting through multiple files
4. **Auto-Formatting**: Proper comma formatting for large numbers
5. **Type Safety**: TypeScript ensures proper usage

## Quick Update Process
1. Open `shared/stats-config.ts`
2. Change the numbers in `PLATFORM_STATS`
3. Save the file
4. All website pages update automatically

That's it! No need to hunt through multiple files or worry about missing a location.