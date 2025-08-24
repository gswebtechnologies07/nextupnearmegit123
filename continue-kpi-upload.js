import fs from 'fs';

const data = JSON.parse(fs.readFileSync('production-data-export-2025-08-24.json', 'utf8'));
const businesses = data.data.businesses;

// Continue from business #69 (index 68) since we have 68 businesses already uploaded
const remainingBusinesses = businesses.slice(68);

console.log(`🚀 Continuing KPI upload from business #69...`);
console.log(`📊 Current production count: 68 businesses`);
console.log(`📝 Adding ${remainingBusinesses.length} remaining businesses to reach 97 total`);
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
      console.log(`✅ ${index + 69}/${businesses.length}: ${business.name}`);
      return true;
    } else {
      const error = await response.text();
      console.log(`❌ ${index + 69}/${businesses.length}: ${business.name} - ${error.substring(0, 100)}...`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${index + 69}/${businesses.length}: ${business.name} - Network error: ${error.message}`);
    return false;
  }
}

async function addAll() {
  let success = 0;
  let failed = 0;

  for (let i = 0; i < remainingBusinesses.length; i++) {
    const result = await addBusiness(remainingBusinesses[i], i);
    
    if (result) {
      success++;
    } else {
      failed++;
    }
    
    // Progress update every 5 businesses
    if ((i + 1) % 5 === 0) {
      console.log(`\n📊 Progress: ${i + 1}/${remainingBusinesses.length} processed`);
      console.log(`✅ ${success + 68} total successful, ❌ ${failed} failed\n`);
    }
    
    // 30 second delay to avoid rate limiting
    if (i < remainingBusinesses.length - 1) { // Don't wait after the last one
      console.log(`⏱️ Waiting 30 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
  }

  console.log(`\n🎉 KPI Upload Complete!`);
  console.log(`📊 Total businesses processed: ${remainingBusinesses.length}`);
  console.log(`✅ Successful: ${success} (Total now: ${success + 68})`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`\n🌐 Production should now have all 97 businesses live!`);
}

addAll().catch(console.error);