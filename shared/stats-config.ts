// NextUpNearMe Platform Statistics Configuration
// These stats can be managed through the admin panel

// Default fallback stats (used when database is not available)
const FALLBACK_STATS = {
  totalListings: 2847,
  totalCities: 156,
  weeklySubscribers: 43291,
  featuredBusinesses: 420,
  recentlyOpened: 180,
  pendingApprovals: 23,
  activeBusinessUsers: 156
};

// This will be populated by the admin system or fallback to defaults
export let PLATFORM_STATS = FALLBACK_STATS;

// Function to update stats (called from admin interface)
export function updatePlatformStats(newStats: Partial<typeof FALLBACK_STATS>) {
  PLATFORM_STATS = { ...PLATFORM_STATS, ...newStats };
}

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