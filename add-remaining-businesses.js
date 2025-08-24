import fs from 'fs';

const data = JSON.parse(fs.readFileSync('production-data-export-2025-08-24.json', 'utf8'));
const businesses = data.data.businesses;

// Skip the first 56 since they're already live on production
const remainingBusinesses = businesses.slice(56);

console.log(`🚀 Adding ${remainingBusinesses.length} remaining businesses to live API...`);
console.log(`⏱️ This will take about ${Math.ceil(remainingBusinesses.length * 30 / 60)} minutes with 30-second delays`);

async function addBusiness(business, index) {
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
    const response = await fetch('https://nextupnearme.com/api/businesses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      console.log(`✅ ${index + 57}/${businesses.length}: ${business.name}`);
      return true;
    } else {
      const error = await response.text();
      console.log(`❌ ${index + 57}/${businesses.length}: ${business.name} - ${error.substring(0,50)}...`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${index + 57}/${businesses.length}: ${business.name} - ${error.message}`);
    return false;
  }
}

async function addAll() {
  let success = 0;
  let failed = 0;

  for (let i = 0; i < remainingBusinesses.length; i++) {
    const result = await addBusiness(remainingBusinesses[i], i);
    if (result) success++;
    else failed++;
    
    // Progress update every 10 businesses
    if ((i + 1) % 10 === 0) {
      console.log(`\n📊 Progress: ${i + 1}/${remainingBusinesses.length} processed`);
      console.log(`✅ ${success + 56} total successful, ❌ ${failed} failed\n`);
    }
    
    // 30 second delay to avoid rate limiting
    if (i < remainingBusinesses.length - 1) { // Don't wait after the last one
      console.log(`⏱️ Waiting 30 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
  }

  console.log(`\n🎉 Final Results:`);
  console.log(`📊 Total businesses processed: ${remainingBusinesses.length}`);
  console.log(`✅ Successful: ${success} (Total with previous: ${success + 56})`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`\n🌐 Check your live website and admin console!`);
}

addAll().catch(console.error);