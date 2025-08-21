import { ALL_CATEGORIES } from "./home-config";

export interface CategoryStat {
  id: string; // e.g., 'food-drink'
  name: string; // e.g., 'Food & Drink'
  count: number;
  isManualMode: boolean;
  lastUpdated: Date;
  icon?: string;
}

// Default category statistics - will be replaced by database values
export const DEFAULT_CATEGORY_STATS: CategoryStat[] = ALL_CATEGORIES.map(category => ({
  id: category.id,
  name: category.name,
  count: category.count,
  isManualMode: true,
  lastUpdated: new Date(),
  icon: category.icon
}));

// Helper function to get category statistics from API or fallback to defaults
export async function getCategoryStatistics(): Promise<CategoryStat[]> {
  try {
    const response = await fetch('/api/admin/category-stats');
    if (response.ok) {
      const stats = await response.json();
      if (stats && stats.length > 0) {
        return stats;
      }
    }
  } catch (error) {
    console.warn('Failed to fetch category statistics, using defaults:', error);
  }
  
  return DEFAULT_CATEGORY_STATS;
}