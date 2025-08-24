import fs from 'fs';

/**
 * Robust KPI Upload Script for NextUpNearMe Business Listings
 * 
 * Features:
 * - Automatic retry logic with exponential backoff
 * - Resume capability from where it left off
 * - Rate limiting protection
 * - Progress tracking and logging
 * - Error handling for common issues
 * - Configurable parameters
 */

// Configuration
const CONFIG = {
  BASE_URL: 'https://nextupnearme.com',
  DELAY_BETWEEN_REQUESTS: 120000, // 120 seconds - very conservative to avoid all rate limits
  MAX_RETRIES: 3,
  RETRY_DELAY_BASE: 5000, // 5 seconds base for exponential backoff
  BATCH_SIZE: 10, // Progress update frequency
  RESUME_FILE: 'upload-progress.json'
};

class RobustKPIUploader {
  constructor(dataFile, startFromBusiness = 0) {
    this.dataFile = dataFile;
    this.startFromBusiness = startFromBusiness;
    this.stats = {
      total: 0,
      processed: 0,
      successful: 0,
      failed: 0,
      startTime: Date.now()
    };
    this.failedBusinesses = [];
    this.loadProgressIfExists();
  }

  loadProgressIfExists() {
    try {
      if (fs.existsSync(CONFIG.RESUME_FILE)) {
        const progress = JSON.parse(fs.readFileSync(CONFIG.RESUME_FILE, 'utf8'));
        this.startFromBusiness = progress.lastProcessedIndex + 1;
        this.stats = { ...this.stats, ...progress.stats };
        console.log(`📁 Resuming from business #${this.startFromBusiness}`);
      }
    } catch (error) {
      console.log('📝 Starting fresh upload session');
    }
  }

  saveProgress(currentIndex) {
    const progress = {
      lastProcessedIndex: currentIndex,
      stats: this.stats,
      timestamp: new Date().toISOString()
    };
    fs.writeFileSync(CONFIG.RESUME_FILE, JSON.stringify(progress, null, 2));
  }

  async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async uploadBusiness(business, index, attempt = 1) {
    const payload = {
      name: business.name,
      description: business.description,
      category: business.category,
      address: business.address,
      city: business.city,
      state: business.state,
      zipCode: business.zip_code,
      phone: business.phone || '',
      email: business.email || '',
      website: business.website || '',
      status: 'live',
      listingType: business.listing_type,
      tier: business.tier,
      isFeatured: business.is_featured,
      ownerName: business.owner_name || business.name,
      ownerEmail: business.owner_email || business.email || 'contact@example.com'
    };

    try {
      const response = await fetch(`${CONFIG.BASE_URL}/api/businesses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        console.log(`✅ #${index + 1}: ${business.name}`);
        return { success: true, business };
      } else {
        const errorText = await response.text();
        
        // Handle specific error types
        if (response.status === 429 || errorText.includes('Too many')) {
          console.log(`⏳ #${index + 1}: Rate limited - ${business.name}`);
          
          if (attempt <= CONFIG.MAX_RETRIES) {
            const backoffDelay = CONFIG.RETRY_DELAY_BASE * Math.pow(2, attempt - 1);
            console.log(`   Retrying in ${backoffDelay / 1000}s (attempt ${attempt}/${CONFIG.MAX_RETRIES})`);
            await this.sleep(backoffDelay);
            return this.uploadBusiness(business, index, attempt + 1);
          }
        }
        
        if (response.status >= 500) {
          console.log(`🔄 #${index + 1}: Server error - ${business.name}`);
          
          if (attempt <= CONFIG.MAX_RETRIES) {
            const backoffDelay = CONFIG.RETRY_DELAY_BASE * Math.pow(2, attempt - 1);
            console.log(`   Retrying in ${backoffDelay / 1000}s (attempt ${attempt}/${CONFIG.MAX_RETRIES})`);
            await this.sleep(backoffDelay);
            return this.uploadBusiness(business, index, attempt + 1);
          }
        }

        console.log(`❌ #${index + 1}: ${business.name} - ${errorText.substring(0, 100)}...`);
        return { success: false, business, error: errorText };
      }
    } catch (error) {
      console.log(`🔗 #${index + 1}: Network error - ${business.name} - ${error.message}`);
      
      if (attempt <= CONFIG.MAX_RETRIES) {
        const backoffDelay = CONFIG.RETRY_DELAY_BASE * Math.pow(2, attempt - 1);
        console.log(`   Retrying in ${backoffDelay / 1000}s (attempt ${attempt}/${CONFIG.MAX_RETRIES})`);
        await this.sleep(backoffDelay);
        return this.uploadBusiness(business, index, attempt + 1);
      }
      
      return { success: false, business, error: error.message };
    }
  }

  formatTime(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  }

  printProgress() {
    const elapsed = Date.now() - this.stats.startTime;
    const rate = this.stats.processed / (elapsed / 60000); // per minute
    const remaining = this.stats.total - this.stats.processed;
    const eta = remaining / rate; // minutes
    
    console.log(`\n📊 Progress: ${this.stats.processed}/${this.stats.total} (${Math.round((this.stats.processed / this.stats.total) * 100)}%)`);
    console.log(`✅ Successful: ${this.stats.successful}`);
    console.log(`❌ Failed: ${this.stats.failed}`);
    console.log(`⏱️ Elapsed: ${this.formatTime(elapsed)}`);
    console.log(`🚀 Rate: ${rate.toFixed(1)} uploads/min`);
    console.log(`🎯 ETA: ${isFinite(eta) ? this.formatTime(eta * 60000) : 'calculating...'}\n`);
  }

  async uploadAll() {
    try {
      const data = JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
      const businesses = data.data.businesses;
      
      // Start from specified index
      const businessesToUpload = businesses.slice(this.startFromBusiness);
      this.stats.total = businesses.length;
      this.stats.processed = this.startFromBusiness;

      console.log(`🚀 Robust KPI Upload Starting...`);
      console.log(`📊 Total businesses: ${businesses.length}`);
      console.log(`📝 Starting from: #${this.startFromBusiness + 1}`);
      console.log(`📦 Remaining to upload: ${businessesToUpload.length}`);
      console.log(`⏱️ Estimated time: ${Math.ceil(businessesToUpload.length * CONFIG.DELAY_BETWEEN_REQUESTS / 1000 / 60)} minutes\n`);

      for (let i = 0; i < businessesToUpload.length; i++) {
        const globalIndex = this.startFromBusiness + i;
        const business = businessesToUpload[i];
        
        const result = await this.uploadBusiness(business, globalIndex);
        
        if (result.success) {
          this.stats.successful++;
        } else {
          this.stats.failed++;
          this.failedBusinesses.push({
            index: globalIndex,
            business: result.business,
            error: result.error
          });
        }
        
        this.stats.processed++;
        
        // Save progress periodically
        this.saveProgress(globalIndex);
        
        // Show progress updates
        if (this.stats.processed % CONFIG.BATCH_SIZE === 0 || i === businessesToUpload.length - 1) {
          this.printProgress();
        }
        
        // Wait before next request (except for the last one)
        if (i < businessesToUpload.length - 1) {
          console.log(`⏱️ Waiting ${CONFIG.DELAY_BETWEEN_REQUESTS / 1000} seconds...`);
          await this.sleep(CONFIG.DELAY_BETWEEN_REQUESTS);
        }
      }

      this.printFinalReport();
      this.saveFailedBusinesses();
      
    } catch (error) {
      console.error('💥 Upload failed:', error);
      console.log('📁 Progress has been saved. You can resume by running the script again.');
    }
  }

  printFinalReport() {
    const elapsed = Date.now() - this.stats.startTime;
    
    console.log('\n🎉 KPI Upload Complete!');
    console.log('=' .repeat(50));
    console.log(`📊 Total processed: ${this.stats.processed}/${this.stats.total}`);
    console.log(`✅ Successful uploads: ${this.stats.successful}`);
    console.log(`❌ Failed uploads: ${this.stats.failed}`);
    console.log(`🎯 Success rate: ${Math.round((this.stats.successful / this.stats.processed) * 100)}%`);
    console.log(`⏱️ Total time: ${this.formatTime(elapsed)}`);
    console.log(`🚀 Average rate: ${(this.stats.processed / (elapsed / 60000)).toFixed(1)} uploads/min`);
    
    if (this.failedBusinesses.length > 0) {
      console.log(`\n⚠️ Failed businesses saved to: failed-businesses.json`);
      console.log('You can review and retry these manually.');
    }
    
    console.log('\n🌐 Check your live website and admin console!');
    
    // Clean up progress file on successful completion
    if (fs.existsSync(CONFIG.RESUME_FILE)) {
      fs.unlinkSync(CONFIG.RESUME_FILE);
      console.log('🗑️ Cleaned up progress file.');
    }
  }

  saveFailedBusinesses() {
    if (this.failedBusinesses.length > 0) {
      fs.writeFileSync('failed-businesses.json', JSON.stringify(this.failedBusinesses, null, 2));
    }
  }
}

// Usage
const dataFile = process.argv[2] || 'production-data-export-2025-08-24.json';
const startIndex = parseInt(process.argv[3]) || 0;

if (!fs.existsSync(dataFile)) {
  console.error(`❌ Data file not found: ${dataFile}`);
  console.log('Usage: node robust-kpi-upload.js [data-file] [start-index]');
  process.exit(1);
}

const uploader = new RobustKPIUploader(dataFile, startIndex);
uploader.uploadAll().catch(console.error);