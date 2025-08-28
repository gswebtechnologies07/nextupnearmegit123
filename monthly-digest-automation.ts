/**
 * Monthly Digest Automation System
 * Automatically sends monthly newsletters on the 1st of each month
 */

import { storage } from './server/storage';
import { sendMonthlyDigestEmail } from './server/email/digest-templates';
import type { Business, MonthlyDigest, BusinessSpotlight } from './shared/schema';

interface MonthlyContent {
  newBusinesses: Business[];
  featuredBusinesses: Business[];
  events: Business[];
  justOpened: Business[];
  businessSpotlight: BusinessSpotlight | null;
  month: string;
}

class MonthlyDigestAutomation {
  private isRunning: boolean;

  constructor() {
    this.isRunning = false;
  }

  // Check if it's the 1st of the month and time to send
  shouldSendDigest() {
    const now = new Date();
    const isFirstOfMonth = now.getDate() === 1;
    const isCorrectTime = now.getHours() === 9; // 9 AM
    
    return isFirstOfMonth && isCorrectTime;
  }

  // Get all active monthly digest subscribers
  async getSubscribers(): Promise<MonthlyDigest[]> {
    try {
      // Use the existing storage method for getting all monthly digests
      const allDigests = await storage.getMonthlyDigests();
      // Filter for active subscribers
      return (allDigests || []).filter(digest => digest.isActive);
    } catch (error) {
      console.error('Failed to get subscribers:', error);
      return [];
    }
  }

  // Get monthly content for digest
  async getMonthlyContent(city: string): Promise<MonthlyContent> {
    try {
      const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      
      // Get all businesses and filter for the city and relevant categories
      const allBusinesses = await storage.getBusinesses();
      const cityBusinesses = (allBusinesses || []).filter(b => 
        b.city?.toLowerCase().includes(city.toLowerCase()) || 
        b.state?.toLowerCase().includes(city.toLowerCase())
      );

      // Get new businesses opening soon
      const newBusinesses = cityBusinesses
        .filter(b => b.status === 'coming_soon' || b.status === 'approved')
        .slice(0, 10);

      // Get featured businesses (tier 3)
      const featuredBusinesses = cityBusinesses
        .filter(b => b.tier === 'tier3')
        .slice(0, 5);

      // Get businesses that just opened (past opening date)
      const today = new Date();
      const justOpened = cityBusinesses
        .filter(b => {
          if (!b.openingDate || b.openingDate === 'Coming Soon') {
            return false;
          }
          
          try {
            const openingDate = b.openingDate instanceof Date ? b.openingDate : new Date(b.openingDate);
            // Business has opened (opening date is in the past) but within last 6 months
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
            
            return openingDate <= today && openingDate >= sixMonthsAgo;
          } catch (e) {
            return false;
          }
        })
        .slice(0, 10);

      // Get events happening this month - looking for actual events with dates
      const currentMonthNum = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const events = cityBusinesses
        .filter(b => {
          // Check if it's an event category
          const isEventCategory = b.category && (
            b.category.toLowerCase().includes('event') ||
            b.category.toLowerCase().includes('festival') ||
            b.category.toLowerCase().includes('concert') ||
            b.category.toLowerCase().includes('show') ||
            b.category.toLowerCase().includes('performance') ||
            b.category.toLowerCase().includes('workshop') ||
            b.category.toLowerCase().includes('seminar')
          );
          
          // Check if opening date is this month (for events, this is the event date)
          let isThisMonth = false;
          if (b.openingDate && typeof b.openingDate !== 'string') {
            try {
              const eventDate = b.openingDate instanceof Date ? b.openingDate : new Date(b.openingDate);
              isThisMonth = eventDate.getMonth() === currentMonthNum && 
                           eventDate.getFullYear() === currentYear;
            } catch (e) {
              // If date parsing fails, still include if it's an event category
            }
          }
          
          return isEventCategory || isThisMonth;
        })
        .slice(0, 5);

      // Get or generate business spotlight for this month
      let businessSpotlight = await storage.getActiveBusinessSpotlight(currentMonth);
      
      // If no spotlight exists and auto-generation is enabled, try to generate one
      if (!businessSpotlight) {
        businessSpotlight = await storage.generateAutoSpotlight(currentMonth);
      }

      return {
        newBusinesses,
        featuredBusinesses,
        events,
        justOpened,
        businessSpotlight,
        month: currentMonth
      };
    } catch (error) {
      console.error(`Failed to get content for ${city}:`, error);
      return {
        newBusinesses: [],
        featuredBusinesses: [],
        events: [],
        justOpened: [],
        businessSpotlight: null,
        month: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      };
    }
  }

  // Send digest to individual subscriber
  async sendToSubscriber(subscriber: MonthlyDigest): Promise<boolean> {
    try {
      const content = await this.getMonthlyContent(subscriber.city);
      
      const emailSent = await sendMonthlyDigestEmail(
        subscriber.email,
        subscriber.name,
        subscriber.city,
        content
      );

      if (emailSent) {
        console.log(`✅ Monthly digest sent to ${subscriber.email} (${subscriber.city})`);
        return true;
      } else {
        console.error(`❌ Failed to send digest to ${subscriber.email}`);
        return false;
      }
    } catch (error) {
      console.error(`Error sending digest to ${subscriber.email}:`, error);
      return false;
    }
  }

  // Main automation function
  async runMonthlyDigestAutomation(): Promise<void> {
    if (this.isRunning) {
      console.log('Monthly digest automation already running, skipping...');
      return;
    }

    if (!this.shouldSendDigest()) {
      console.log('Not time to send monthly digest yet...');
      return;
    }

    this.isRunning = true;
    console.log('🚀 Starting monthly digest automation...');

    try {
      const subscribers = await this.getSubscribers();
      console.log(`Found ${subscribers.length} active subscribers`);

      if (subscribers.length === 0) {
        console.log('No active subscribers found');
        return;
      }

      let successCount = 0;
      let failureCount = 0;

      // Send to subscribers in batches to avoid rate limits
      const batchSize = 10;
      for (let i = 0; i < subscribers.length; i += batchSize) {
        const batch = subscribers.slice(i, i + batchSize);
        
        const promises = batch.map(subscriber => this.sendToSubscriber(subscriber));
        const results = await Promise.all(promises);
        
        results.forEach(success => {
          if (success) {
            successCount++;
          } else {
            failureCount++;
          }
        });

        // Wait between batches to respect rate limits
        if (i + batchSize < subscribers.length) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      console.log(`✅ Monthly digest automation completed:`);
      console.log(`   - Successful: ${successCount}`);
      console.log(`   - Failed: ${failureCount}`);
      console.log(`   - Total subscribers: ${subscribers.length}`);

    } catch (error) {
      console.error('Monthly digest automation failed:', error);
    } finally {
      this.isRunning = false;
    }
  }

  // Set up automatic scheduling (call this once on server startup)
  startAutomation(): void {
    console.log('📅 Monthly digest automation system started');
    
    // Check every hour if it's time to send
    setInterval(() => {
      this.runMonthlyDigestAutomation();
    }, 60 * 60 * 1000); // Check every hour

    // Also run once on startup (for testing)
    this.runMonthlyDigestAutomation();
  }
}

// Export for use in server
const monthlyDigestAutomation = new MonthlyDigestAutomation();

export { monthlyDigestAutomation, MonthlyDigestAutomation };