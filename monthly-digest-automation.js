/**
 * Monthly Digest Automation System
 * Automatically sends monthly newsletters on the 1st of each month
 */

const { storage } = require('./server/storage');
const { sendMonthlyDigestEmail } = require('./server/routes');

class MonthlyDigestAutomation {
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
  async getSubscribers() {
    try {
      const subscribers = await storage.getMonthlyDigests({
        isActive: true
      });
      return subscribers || [];
    } catch (error) {
      console.error('Failed to get subscribers:', error);
      return [];
    }
  }

  // Get monthly content for digest
  async getMonthlyContent(city) {
    try {
      // Get new businesses opening this month
      const newBusinesses = await storage.getBusinesses({
        city: city,
        status: 'opening_soon',
        limit: 10
      });

      // Get featured businesses
      const featuredBusinesses = await storage.getBusinesses({
        city: city,
        isFeatured: true,
        limit: 5
      });

      // Get events this month
      const events = await storage.getBusinesses({
        city: city,
        category: 'events',
        limit: 5
      });

      return {
        newBusinesses: newBusinesses || [],
        featuredBusinesses: featuredBusinesses || [],
        events: events || [],
        month: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      };
    } catch (error) {
      console.error(`Failed to get content for ${city}:`, error);
      return {
        newBusinesses: [],
        featuredBusinesses: [],
        events: [],
        month: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      };
    }
  }

  // Send digest to individual subscriber
  async sendToSubscriber(subscriber) {
    try {
      const content = await this.getMonthlyContent(subscriber.city);
      
      const emailSent = await sendMonthlyDigestEmail(
        subscriber.email,
        subscriber.name,
        subscriber.city,
        content
      );

      if (emailSent) {
        // Update last sent date
        await storage.updateMonthlyDigestLastSent(subscriber.id);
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
  async runMonthlyDigestAutomation() {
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
  startAutomation() {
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

module.exports = {
  monthlyDigestAutomation,
  MonthlyDigestAutomation
};