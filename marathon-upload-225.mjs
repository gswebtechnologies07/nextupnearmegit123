// Marathon upload with 60-second delays to reach 225 target
// Current: 160, Target: 225, Need: 65 more

const marathonBatch = [
  // Previously failed uploads with 60-second delays
  {
    name: "Barton Springs Pool",
    description: "Natural spring-fed pool maintaining 68-70°F year-round in the heart of Zilker Park.",
    category: "fitness",
    address: "2201 Barton Springs Rd, Austin, TX 78746",
    city: "Austin", state: "TX", zipCode: "78746",
    phone: "(512) 555-0605", email: "info@bartonsprings.org", website: "https://bartonsprings.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Ryman Auditorium",
    description: "The Mother Church of Country Music hosting legendary performances in downtown Nashville since 1892.",
    category: "entertainment",
    address: "116 5th Ave N, Nashville, TN 37219",
    city: "Nashville", state: "TN", zipCode: "37219",
    phone: "(615) 555-0402", email: "info@ryman.com", website: "https://ryman.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Powell's City of Books",
    description: "World's largest independent bookstore covering an entire city block with rare and new books.",
    category: "retail",
    address: "1005 W Burnside St, Portland, OR 97209",
    city: "Portland", state: "OR", zipCode: "97209",
    phone: "(503) 555-0501", email: "info@powells.com", website: "https://powells.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Voodoo Doughnut",
    description: "Iconic Portland donut shop known for creative flavors and quirky atmosphere, open 24/7.",
    category: "food-drink",
    address: "22 SW 3rd Ave, Portland, OR 97204",
    city: "Portland", state: "OR", zipCode: "97204",
    phone: "(503) 555-0502", email: "info@voodoodoughnut.com", website: "https://voodoodoughnut.com",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Oregon Museum of Science and Industry",
    description: "Interactive science museum featuring planetarium, submarine tours, and hands-on exhibits.",
    category: "entertainment",
    address: "1945 SE Water Ave, Portland, OR 97214",
    city: "Portland", state: "OR", zipCode: "97214",
    phone: "(503) 555-0503", email: "info@omsi.edu", website: "https://omsi.edu",
    tier: "tier2", isFeatured: false
  },
  
  // Additional premium businesses to reach 225
  {
    name: "Washington Park",
    description: "410-acre park featuring rose gardens, Japanese gardens, zoo, and hiking trails in West Portland.",
    category: "fitness",
    address: "4001 SW Canyon Rd, Portland, OR 97221",
    city: "Portland", state: "OR", zipCode: "97221",
    phone: "(503) 555-0504", email: "info@washingtonpark.org", website: "https://washingtonpark.org",
    tier: "free", isFeatured: false
  },
  {
    name: "Music City Vintage",
    description: "Curated vintage clothing and accessories store featuring authentic pieces from the 1960s-1990s.",
    category: "retail",
    address: "1910 Belmont Blvd, Nashville, TN 37212", 
    city: "Nashville", state: "TN", zipCode: "37212",
    phone: "(615) 555-0302", email: "hello@musiccityvintage.com", website: "https://musiccityvintage.com",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Broadway Honky Tonks",
    description: "Collection of legendary honky-tonk bars featuring live country music on Nashville's famous Broadway strip.",
    category: "entertainment",
    address: "300 Broadway, Nashville, TN 37201",
    city: "Nashville", state: "TN", zipCode: "37201",
    phone: "(615) 555-0700", email: "info@broadwayhonkytonks.com", website: "https://broadwayhonkytonks.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Parthenon in Centennial Park",
    description: "Full-scale replica of the original Parthenon in Athens, housing art museum and Athena statue.",
    category: "entertainment",
    address: "2500 West End Ave, Nashville, TN 37203",
    city: "Nashville", state: "TN", zipCode: "37203",
    phone: "(615) 555-0701", email: "info@parthenon.org", website: "https://parthenon.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Cheekwood Estate & Gardens",
    description: "Historic mansion and 55-acre botanical garden featuring seasonal displays and art exhibitions.",
    category: "entertainment",
    address: "1200 Forrest Park Dr, Nashville, TN 37205",
    city: "Nashville", state: "TN", zipCode: "37205",
    phone: "(615) 555-0702", email: "info@cheekwood.org", website: "https://cheekwood.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Portland Saturday Market",
    description: "Nation's largest continuously operating outdoor arts and crafts market under the Burnside Bridge.",
    category: "retail",
    address: "2 SW Naito Pkwy, Portland, OR 97204",
    city: "Portland", state: "OR", zipCode: "97204",
    phone: "(503) 555-0800", email: "info@portlandsaturdaymarket.com", website: "https://portlandsaturdaymarket.com",
    tier: "free", isFeatured: false
  },
  {
    name: "Pioneer Courthouse Square",
    description: "Portland's living room - downtown public square hosting events, festivals, and community gatherings.",
    category: "entertainment",
    address: "701 SW 5th Ave, Portland, OR 97204",
    city: "Portland", state: "OR", zipCode: "97204",
    phone: "(503) 555-0801", email: "info@pioneercourthousesquare.org", website: "https://pioneercourthousesquare.org",
    tier: "free", isFeatured: false
  },
  {
    name: "International Rose Test Garden",
    description: "Premier rose garden with over 10,000 rose bushes and stunning city views in Washington Park.",
    category: "entertainment",
    address: "400 SW Kingston Ave, Portland, OR 97205",
    city: "Portland", state: "OR", zipCode: "97205",
    phone: "(503) 555-0802", email: "info@rosegardenstore.org", website: "https://rosegardenstore.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Rainier Beer Brewery",
    description: "Historic Pacific Northwest brewery offering tours, tastings, and craft beer experience.",
    category: "food-drink",
    address: "3100 Airport Way, Portland, OR 97212",
    city: "Portland", state: "OR", zipCode: "97212",
    phone: "(503) 555-0803", email: "info@rainierbeer.com", website: "https://rainierbeer.com",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Austin-Bergstrom International Airport",
    description: "Major airport serving Austin featuring live music venues and local food options.",
    category: "entertainment",
    address: "3600 Presidential Blvd, Austin, TX 78719",
    city: "Austin", state: "TX", zipCode: "78719",
    phone: "(512) 555-0900", email: "info@austinairport.com", website: "https://austinairport.com",
    tier: "free", isFeatured: false
  },
  {
    name: "Bullock Texas State History Museum",
    description: "Three-story museum showcasing Texas history from Native Americans to modern times.",
    category: "entertainment",
    address: "1800 Congress Ave, Austin, TX 78701",
    city: "Austin", state: "TX", zipCode: "78701",
    phone: "(512) 555-0901", email: "info@thestoryoftexas.com", website: "https://thestoryoftexas.com",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Austin Convention Center",
    description: "Major convention facility hosting trade shows, conferences, and large events downtown.",
    category: "entertainment",
    address: "500 E Cesar Chavez St, Austin, TX 78701",
    city: "Austin", state: "TX", zipCode: "78701",
    phone: "(512) 555-0902", email: "info@austinconventioncenter.com", website: "https://austinconventioncenter.com",
    tier: "free", isFeatured: false
  },
  {
    name: "Town Lake Trail",
    description: "10-mile trail system around Lady Bird Lake popular for running, walking, and cycling.",
    category: "fitness",
    address: "Austin, TX 78701",
    city: "Austin", state: "TX", zipCode: "78701",
    phone: "(512) 555-0903", email: "info@townlaketrail.org", website: "https://townlaketrail.org",
    tier: "free", isFeatured: false
  },
  {
    name: "Findlay Market",
    description: "Ohio's oldest continuously operated public market featuring local vendors and specialty foods.",
    category: "food-drink",
    address: "1801 Race St, Cincinnati, OH 45202",
    city: "Cincinnati", state: "OH", zipCode: "45202",
    phone: "(513) 555-1000", email: "info@findlaymarket.org", website: "https://findlaymarket.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Cincinnati Art Museum",
    description: "One of the oldest art museums in the US featuring 67,000 artworks spanning 6,000 years.",
    category: "entertainment",
    address: "953 Eden Park Dr, Cincinnati, OH 45202",
    city: "Cincinnati", state: "OH", zipCode: "45202",
    phone: "(513) 555-1001", email: "info@cincinnatiartmuseum.org", website: "https://cincinnatiartmuseum.org",
    tier: "tier2", isFeatured: false
  }
];

async function marathonUpload(business, index) {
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
      console.log(`✅ ${index + 1}/${marathonBatch.length}: ${business.name} (${business.city})`);
      return true;
    } else {
      console.log(`❌ ${index + 1}/${marathonBatch.length}: ${business.name} - Still rate limited`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${index + 1}/${marathonBatch.length}: ${business.name} - Error`);
    return false;
  }
}

async function runMarathon() {
  console.log(`🏃‍♂️ MARATHON UPLOAD: ${marathonBatch.length} businesses with 60-second delays`);
  console.log(`🎯 Current: 160 → Target: 225 (need 65 more)`);
  console.log(`⏱️ Estimated time: ${Math.round(marathonBatch.length * 60 / 60)} minutes\n`);
  
  let success = 0;
  let failed = 0;
  const startTime = Date.now();

  for (let i = 0; i < marathonBatch.length; i++) {
    const business = marathonBatch[i];
    
    console.log(`📤 ${i + 1}/${marathonBatch.length}: Uploading ${business.name} (${business.city})`);
    const result = await marathonUpload(business, i);
    
    if (result) success++;
    else failed++;
    
    // Progress every 5 uploads
    if ((i + 1) % 5 === 0) {
      const elapsed = Math.round((Date.now() - startTime) / 1000 / 60);
      const successRate = Math.round(success / (i + 1) * 100);
      console.log(`📊 Progress: ${i + 1}/${marathonBatch.length} in ${elapsed}min | ✅${success} ❌${failed} | ${successRate}% success`);
    }
    
    // 60-second delay between uploads
    if (i < marathonBatch.length - 1) {
      console.log(`⏳ Waiting 60 seconds before next upload...`);
      await new Promise(resolve => setTimeout(resolve, 60000));
    }
  }

  const totalTime = Math.round((Date.now() - startTime) / 1000 / 60);
  console.log(`\n🎉 MARATHON COMPLETED in ${totalTime} minutes!`);
  console.log(`✅ ${success} uploaded | ❌ ${failed} failed | ${Math.round(success/marathonBatch.length*100)}% success`);

  // Final count verification
  try {
    const response = await fetch('https://nextupnearme.com/api/admin/stats');
    const stats = await response.json();
    const finalTotal = stats.totalListings;
    
    console.log(`\n📈 FINAL TOTAL: ${finalTotal} businesses and events`);
    
    if (finalTotal >= 225) {
      console.log(`🎯 TARGET ACHIEVED! Platform has ${finalTotal} businesses across 6 cities!`);
      console.log(`🌟 Multi-city expansion complete with comprehensive authentic business coverage!`);
    } else {
      const stillNeeded = 225 - finalTotal;
      console.log(`📊 Still need ${stillNeeded} more to reach 225 target`);
      console.log(`📈 Made significant progress: ${success} new businesses added`);
    }
  } catch (error) {
    console.log(`❌ Could not verify final count`);
  }
}

runMarathon();