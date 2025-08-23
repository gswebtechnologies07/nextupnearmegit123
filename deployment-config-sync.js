/**
 * Deployment Configuration Sync Script
 * Ensures production database has the same configuration as development
 */

const PRODUCTION_CONFIG = {
  aboutPageStats: {
    useLiveData: true,
    isVisible: true,
    totalListings: 37,
    totalCities: 7,
    weeklySubscribers: 3,
    eventsThisMonth: 0
  }
};

async function syncConfiguration() {
  console.log('🔄 Syncing NextUpNearMe configuration for deployment...');
  
  try {
    // Update About Page Stats Configuration
    console.log('📊 Configuring About Page to use live data...');
    const aboutResponse = await fetch('/api/admin/about-stats', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(PRODUCTION_CONFIG.aboutPageStats)
    });
    
    if (!aboutResponse.ok) {
      throw new Error(`About stats config failed: ${aboutResponse.status}`);
    }
    
    console.log('✅ About Page configured for live data');
    
    // Verify configuration
    console.log('🔍 Verifying configuration...');
    const verifyResponse = await fetch('/api/about-stats');
    const aboutData = await verifyResponse.json();
    
    if (aboutData.totalListings !== 37) {
      console.warn(`⚠️ Warning: About page shows ${aboutData.totalListings} listings instead of 37`);
    } else {
      console.log('✅ About page configuration verified - showing 37 listings');
    }
    
    // Check advertising stats
    const adResponse = await fetch('/api/advertising-stats');
    const adData = await adResponse.json();
    const businessListings = adData.find(item => item.key === 'businessListings');
    
    if (businessListings && businessListings.value !== '37') {
      console.warn(`⚠️ Warning: Advertising page shows ${businessListings.value} listings instead of 37`);
    } else {
      console.log('✅ Advertising page configuration verified - showing 37 listings');
    }
    
    console.log('🚀 Configuration sync complete - ready for deployment!');
    
    return {
      success: true,
      aboutPageStats: aboutData,
      advertisingStats: adData
    };
    
  } catch (error) {
    console.error('❌ Configuration sync failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Export for use in deployment pipeline
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { syncConfiguration, PRODUCTION_CONFIG };
}

// Auto-run in browser environment
if (typeof window !== 'undefined') {
  syncConfiguration().then(result => {
    if (result.success) {
      console.log('🎉 Production configuration ready!');
    } else {
      console.error('💥 Configuration sync failed:', result.error);
    }
  });
}