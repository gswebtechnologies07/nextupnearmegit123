// NextUpNearMe Platform Statistics Configuration
// Update these numbers to reflect real platform data

export const PLATFORM_STATS = {
  // Total businesses and events listed on platform
  totalListings: 2847,
  
  // Number of cities with active listings
  totalCities: 156,
  
  // Weekly digest subscribers count
  weeklySubscribers: 43291,
  
  // Additional stats for different pages
  featuredBusinesses: 420,
  recentlyOpened: 180,
  
  // Admin/dashboard specific stats
  pendingApprovals: 23,
  activeBusinessUsers: 156
};

// Formatted versions for display
export const FORMATTED_STATS = {
  get totalListings() {
    return PLATFORM_STATS.totalListings.toLocaleString();
  },
  
  get totalCities() {
    return PLATFORM_STATS.totalCities.toLocaleString();
  },
  
  get weeklySubscribers() {
    return PLATFORM_STATS.weeklySubscribers.toLocaleString();
  },
  
  get featuredBusinesses() {
    return PLATFORM_STATS.featuredBusinesses.toLocaleString();
  },
  
  get recentlyOpened() {
    return PLATFORM_STATS.recentlyOpened.toLocaleString();
  },
  
  get pendingApprovals() {
    return PLATFORM_STATS.pendingApprovals.toLocaleString();
  },
  
  get activeBusinessUsers() {
    return PLATFORM_STATS.activeBusinessUsers.toLocaleString();
  }
};

// Usage examples:
// import { FORMATTED_STATS } from '@shared/stats-config';
// <span>{FORMATTED_STATS.totalListings}</span> new businesses & events listed