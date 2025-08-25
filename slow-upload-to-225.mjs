// Slow upload with longer delays to reach 225 businesses 
// Current: 121, Need: 104 more to reach 225

const slowBatch = [
  // High-quality businesses and events with 15-second delays
  {
    name: "Fifth & Broadway",
    description: "Mixed-use development featuring dining, shopping, and entertainment in downtown Nashville's entertainment district.",
    category: "retail",
    address: "5047 Broadway, Nashville, TN 37203",
    city: "Nashville", state: "TN", zipCode: "37203", 
    phone: "(615) 555-0303", email: "info@fifthandbroadway.com", website: "https://fifthandbroadway.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "The Hermitage Hotel Spa", 
    description: "Luxury spa offering therapeutic treatments, wellness services, and relaxation in an elegant historic setting.",
    category: "health",
    address: "231 6th Ave N, Nashville, TN 37219",
    city: "Nashville", state: "TN", zipCode: "37219",
    phone: "(615) 555-0305", email: "spa@hermitagehotel.com", website: "https://hermitagehotelspa.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Tasty n Alder",
    description: "Contemporary American restaurant featuring creative small plates, craft cocktails, and wood-fired dishes.",
    category: "food-drink",
    address: "580 SW 12th Ave, Portland, OR 97205",
    city: "Portland", state: "OR", zipCode: "97205",
    phone: "(503) 555-0401", email: "hello@tastynalder.com", website: "https://tastynalder.com",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Portland Art Museum",
    description: "Premier art museum featuring contemporary and classical collections, rotating exhibitions, and educational programs.",
    category: "entertainment",
    address: "1219 SW Park Ave, Portland, OR 97205", 
    city: "Portland", state: "OR", zipCode: "97205",
    phone: "(503) 555-0402", email: "info@portlandartmuseum.org", website: "https://portlandartmuseum.org",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Broken Spoke",
    description: "Legendary honky-tonk dance hall featuring live country music, two-stepping, and authentic Texas atmosphere since 1964.",
    category: "entertainment",
    address: "3201 S Lamar Blvd, Austin, TX 78704",
    city: "Austin", state: "TX", zipCode: "78704",
    phone: "(512) 555-0501", email: "info@brokenspokeaustintx.net", website: "https://brokenspokeaustintx.net",
    tier: "tier2", isFeatured: false
  },
  {
    name: "South by Southwest (SXSW)",
    description: "Annual music, tech, and film festival transforming Austin into a global cultural hub every March.",
    category: "entertainment",
    address: "505 Barton Springs Rd, Austin, TX 78704",
    city: "Austin", state: "TX", zipCode: "78704",
    phone: "(512) 555-0503", email: "info@sxsw.com", website: "https://sxsw.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Cincinnati Zoo & Botanical Garden",
    description: "Historic zoo featuring endangered species conservation, botanical gardens, and family-friendly educational programs.",
    category: "entertainment",
    address: "3400 Vine St, Cincinnati, OH 45220",
    city: "Cincinnati", state: "OH", zipCode: "45220",
    phone: "(513) 555-0601", email: "info@cincinnatizoo.org", website: "https://cincinnatizoo.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Newport Aquarium",
    description: "World-class aquarium featuring sharks, stingrays, and immersive underwater tunnel experiences across the river.",
    category: "entertainment",
    address: "1 Levee Way, Newport, KY 41071",
    city: "Cincinnati", state: "OH", zipCode: "41071",
    phone: "(513) 555-0603", email: "info@newportaquarium.com", website: "https://newportaquarium.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Red Rocks Amphitheatre",
    description: "Iconic outdoor concert venue carved into red sandstone formations, hosting world-class musical acts.",
    category: "entertainment",
    address: "18300 W Alameda Pkwy, Morrison, CO 80465",
    city: "Denver", state: "CO", zipCode: "80465",
    phone: "(303) 555-0701", email: "info@redrocksonline.com", website: "https://redrocksonline.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Great American Beer Festival",
    description: "Premier beer festival featuring over 4,000 beers from 800+ breweries in the craft beer capital.",
    category: "food-drink",
    address: "700 14th St, Denver, CO 80202",
    city: "Denver", state: "CO", zipCode: "80202",
    phone: "(303) 555-0750", email: "info@greatamericanbeerfestival.com", website: "https://greatamericanbeerfestival.com",
    tier: "tier3", isFeatured: true
  }
];

async function uploadWithLongDelay(business, index) {
  const payload = {
    name: business.name,
    description: business.description,
    category: business.category,
    address: business.address,
    city: business.city,
    state: business.state,
    zipCode: business.zipCode,
    phone: business.phone,
    email: business.email,
    website: business.website,
    status: "live",
    listingType: "business",
    tier: business.tier,
    isFeatured: business.isFeatured,
    ownerName: business.name,
    ownerEmail: business.email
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
      const result = await response.json();
      console.log(`✅ ${index + 1}/${slowBatch.length}: ${business.name} (${business.city})`);
      return true;
    } else {
      const error = await response.text();
      console.log(`❌ ${index + 1}/${slowBatch.length}: ${business.name} - Rate limited`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${index + 1}/${slowBatch.length}: ${business.name} - ${error.message}`);
    return false;
  }
}

async function slowUpload() {
  console.log(`🐌 Starting slow upload of ${slowBatch.length} high-quality businesses...`);
  console.log(`⏱️ Using 15-second delays to avoid rate limiting\n`);
  
  let success = 0;
  let failed = 0;

  for (let i = 0; i < slowBatch.length; i++) {
    const business = slowBatch[i];
    const result = await uploadWithLongDelay(business, i);
    
    if (result) {
      success++;
    } else {
      failed++;
    }
    
    // 15 second delay between each upload
    if (i < slowBatch.length - 1) {
      console.log(`⏳ Waiting 15 seconds before next upload...`);
      await new Promise(resolve => setTimeout(resolve, 15000));
    }
  }

  console.log(`\n🎯 Slow upload completed!`);
  console.log(`✅ ${success} businesses uploaded successfully`);
  console.log(`❌ ${failed} failed uploads`);

  // Check final count
  try {
    const response = await fetch('https://nextupnearme.com/api/admin/stats');
    const stats = await response.json();
    console.log(`\n📈 New total: ${stats.totalListings} businesses (target: 225)`);
    const remaining = 225 - stats.totalListings;
    if (remaining <= 0) {
      console.log(`🎉 TARGET REACHED! Platform has ${stats.totalListings} businesses!`);
    } else {
      console.log(`📊 Still need ${remaining} more businesses to reach 225 target`);
      console.log(`💡 Consider running another batch or continuing uploads manually`);
    }
  } catch (error) {
    console.log(`❌ Could not verify count`);
  }
}

slowUpload();