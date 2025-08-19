import { db } from './db';
import { businesses } from '@shared/schema';
import { eq } from 'drizzle-orm';

export type BusinessStatus = 
  | "draft" | "pending" | "under_review" | "approved" | "live" | "featured" | "sponsored"
  | "recently_opened" | "open_today" | "coming_soon" | "date_pending"
  | "duplicate_suspected" | "flagged" | "rejected"
  | "expired" | "archived" | "deleted";

interface StatusTransition {
  businessId: string;
  newStatus: BusinessStatus;
  reason?: string;
  adminId?: string;
}

/**
 * Central status management system for NextUpNearMe
 * Handles all business listing status transitions with proper validation and history tracking
 */
export class StatusManager {
  
  /**
   * Update business status with history tracking
   */
  async updateStatus({ businessId, newStatus, reason, adminId }: StatusTransition) {
    const business = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    
    if (!business.length) {
      throw new Error(`Business not found: ${businessId}`);
    }
    
    const currentBusiness = business[0];
    const now = new Date();
    
    // Add to status history
    const statusHistory = currentBusiness.statusHistory || [];
    statusHistory.push({
      status: newStatus,
      timestamp: now,
      reason,
      adminId
    });
    
    // Update business with new status and history
    await db.update(businesses)
      .set({
        status: newStatus,
        lastStatusChange: now,
        statusHistory
      })
      .where(eq(businesses.id, businessId));
      
    return { success: true, previousStatus: currentBusiness.status };
  }
  
  /**
   * Get businesses by status
   */
  async getBusinessesByStatus(status: BusinessStatus) {
    return await db.select()
      .from(businesses)
      .where(eq(businesses.status, status));
  }
  
  /**
   * Auto-transition statuses based on dates and business rules
   */
  async processAutomaticTransitions() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Find businesses that need status updates
    const businessesToUpdate = await db.select()
      .from(businesses)
      .where(eq(businesses.automaticTransitions, true));
    
    for (const business of businessesToUpdate) {
      if (!business.openingDate) continue;
      
      const openingDate = new Date(business.openingDate);
      const openingDay = new Date(openingDate.getFullYear(), openingDate.getMonth(), openingDate.getDate());
      const daysSinceOpening = Math.floor((today.getTime() - openingDay.getTime()) / (1000 * 60 * 60 * 24));
      
      let newStatus: BusinessStatus | null = null;
      let reason = '';
      
      // Opening day logic
      if (daysSinceOpening === 0 && business.status !== 'open_today') {
        newStatus = 'open_today';
        reason = 'Opening day detected';
      }
      // Recently opened (1-30 days)
      else if (daysSinceOpening > 0 && daysSinceOpening <= 30 && business.status !== 'recently_opened') {
        newStatus = 'recently_opened';
        reason = `${daysSinceOpening} days since opening`;
      }
      // Expired (30+ days for regular businesses, unless tier3/featured)
      else if (daysSinceOpening > 30 && business.tier !== 'tier3' && business.status !== 'expired') {
        newStatus = 'expired';
        reason = `${daysSinceOpening} days since opening - natural expiration`;
      }
      // Coming soon (before opening date)
      else if (daysSinceOpening < 0 && business.status !== 'coming_soon') {
        newStatus = 'coming_soon';
        reason = `${Math.abs(daysSinceOpening)} days until opening`;
      }
      
      if (newStatus) {
        await this.updateStatus({
          businessId: business.id,
          newStatus,
          reason: `Automatic transition: ${reason}`,
        });
      }
    }
  }
  
  /**
   * Check if a status allows public visibility
   */
  isPubliclyVisible(status: BusinessStatus): boolean {
    const visibleStatuses: BusinessStatus[] = [
      'approved', 'live', 'featured', 'sponsored',
      'recently_opened', 'open_today', 'coming_soon', 'date_pending',
      'archived' // Archived is visible but marked as archived
    ];
    return visibleStatuses.includes(status);
  }
  
  /**
   * Get status display information for UI
   */
  getStatusDisplay(status: BusinessStatus) {
    const statusMap = {
      draft: { label: 'Draft', color: 'gray', description: 'In progress' },
      pending: { label: 'Pending Review', color: 'yellow', description: 'Awaiting approval' },
      under_review: { label: 'Under Review', color: 'blue', description: 'Being verified' },
      approved: { label: 'Live', color: 'green', description: 'Visible to public' },
      live: { label: 'Live', color: 'green', description: 'Visible to public' },
      featured: { label: 'Featured', color: 'purple', description: 'Premium placement' },
      sponsored: { label: 'Sponsored', color: 'gold', description: 'Sponsored listing' },
      recently_opened: { label: 'Recently Opened', color: 'green', description: 'Opened within 30 days' },
      open_today: { label: 'Opening Today!', color: 'orange', description: 'Opening day' },
      coming_soon: { label: 'Coming Soon', color: 'blue', description: 'Before opening date' },
      date_pending: { label: 'Date Pending', color: 'gray', description: 'Opening date TBD' },
      duplicate_suspected: { label: 'Duplicate Check', color: 'yellow', description: 'Potential duplicate' },
      flagged: { label: 'Flagged', color: 'orange', description: 'Reported by users' },
      rejected: { label: 'Rejected', color: 'red', description: 'Not approved' },
      expired: { label: 'Expired', color: 'gray', description: 'Past visibility period' },
      archived: { label: 'Archived', color: 'gray', description: 'Historical record' },
      deleted: { label: 'Deleted', color: 'red', description: 'Removed' }
    };
    
    return statusMap[status] || { label: status, color: 'gray', description: 'Unknown status' };
  }
}

export const statusManager = new StatusManager();