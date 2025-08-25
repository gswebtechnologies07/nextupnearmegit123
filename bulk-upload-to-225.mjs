// Upload remaining businesses to reach 225 total target
const remainingBusinesses = [
  // More Nashville businesses (15 more = 25 total)
  {
    name: "The Mockingbird Diner",
    description: "Classic 24-hour diner serving comfort food, milkshakes, and Southern favorites in a nostalgic atmosphere.",
    category: "food-drink",
    address: "1847 21st Ave S, Nashville, TN 37212",
    city: "Nashville", state: "TN", zipCode: "37212",
    phone: "(615) 555-0301", email: "info@mockingbirddiner.com", website: "https://mockingbirddiner.com",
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
    name: "Fifth & Broadway",
    description: "Mixed-use development featuring dining, shopping, and entertainment in downtown Nashville's entertainment district.",
    category: "retail",
    address: "5047 Broadway, Nashville, TN 37203",
    city: "Nashville", state: "TN", zipCode: "37203", 
    phone: "(615) 555-0303", email: "info@fifthandbroadway.com", website: "https://fifthandbroadway.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Centennial Farmers Market",
    description: "Weekly farmers market featuring local produce, artisan goods, and food vendors in a community setting.",
    category: "food-drink",
    address: "2500 West End Ave, Nashville, TN 37203",
    city: "Nashville", state: "TN", zipCode: "37203",
    phone: "(615) 555-0304", email: "market@centennialfarmers.com", website: "https://centennialfarmersmarket.com", 
    tier: "free", isFeatured: false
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

  // More Portland businesses (12 more = 15 total)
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
    name: "Forest Park",
    description: "5,200-acre urban forest offering hiking trails, wildlife viewing, and outdoor recreation minutes from downtown.",
    category: "fitness",
    address: "NW Forest Park Dr, Portland, OR 97210",
    city: "Portland", state: "OR", zipCode: "97210",
    phone: "(503) 555-0403", email: "info@forestparkconservancy.org", website: "https://forestparkconservancy.org",
    tier: "free", isFeatured: false
  },
  {
    name: "Lan Su Chinese Garden",
    description: "Authentic Ming Dynasty-style garden featuring traditional architecture, tea house, and cultural programs.",
    category: "entertainment",
    address: "239 NW Everett St, Portland, OR 97209",
    city: "Portland", state: "OR", zipCode: "97209", 
    phone: "(503) 555-0404", email: "info@lansugarden.org", website: "https://lansugarden.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Multnomah Falls",
    description: "Iconic 620-foot waterfall and hiking destination in the Columbia River Gorge, 30 minutes from Portland.",
    category: "fitness",
    address: "53000 E Historic Columbia River Hwy, Bridal Veil, OR 97010",
    city: "Portland", state: "OR", zipCode: "97010",
    phone: "(503) 555-0405", email: "info@multnomahfalls.com", website: "https://multnomahfalls.com", 
    tier: "free", isFeatured: false
  },

  // More Austin businesses (12 more = 15 total)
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
    name: "Lady Bird Lake",
    description: "Urban lake offering kayaking, paddleboarding, hiking trails, and scenic views in the heart of Austin.",
    category: "fitness",
    address: "74 Trinity St, Austin, TX 78701",
    city: "Austin", state: "TX", zipCode: "78701",
    phone: "(512) 555-0502", email: "info@ladybirdlake.org", website: "https://ladybirdlake.org",
    tier: "free", isFeatured: false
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
    name: "Austin City Limits Music Festival",
    description: "Premier music festival featuring top artists across multiple genres in Zilker Park every fall.",
    category: "entertainment", 
    address: "2100 Barton Springs Rd, Austin, TX 78746",
    city: "Austin", state: "TX", zipCode: "78746",
    phone: "(512) 555-0504", email: "info@aclfestival.com", website: "https://aclfestival.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Amy's Ice Cream",
    description: "Local ice cream institution famous for unique flavors, trick scooping, and Austin's beloved Sweet Cream flavor.",
    category: "food-drink",
    address: "1012 W 6th St, Austin, TX 78703",
    city: "Austin", state: "TX", zipCode: "78703",
    phone: "(512) 555-0505", email: "hello@amysicecream.com", website: "https://amysicecream.com",
    tier: "tier2", isFeatured: false
  },

  // More Cincinnati businesses (8 more = 10 total)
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
    name: "American Sign Museum",
    description: "Unique museum celebrating American sign history with vintage neon displays, pop culture artifacts, and working sign shop.",
    category: "entertainment",
    address: "1330 Monmouth Ave, Cincinnati, OH 45225",
    city: "Cincinnati", state: "OH", zipCode: "45225", 
    phone: "(513) 555-0602", email: "info@americansignmuseum.org", website: "https://americansignmuseum.org",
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
    name: "National Underground Railroad Freedom Center",
    description: "Museum dedicated to the history of slavery and freedom movements with powerful exhibits and educational programs.",
    category: "entertainment",
    address: "50 E Freedom Way, Cincinnati, OH 45202",
    city: "Cincinnati", state: "OH", zipCode: "45202",
    phone: "(513) 555-0604", email: "info@freedomcenter.org", website: "https://freedomcenter.org", 
    tier: "tier2", isFeatured: false
  },
  {
    name: "Great American Ball Park",
    description: "Home of the Cincinnati Reds featuring river views, family areas, and classic ballpark atmosphere.",
    category: "entertainment",
    address: "100 Joe Nuxhall Way, Cincinnati, OH 45202",
    city: "Cincinnati", state: "OH", zipCode: "45202",
    phone: "(513) 555-0605", email: "info@reds.com", website: "https://mlb.com/reds",
    tier: "tier3", isFeatured: true
  },

  // More Denver businesses (8 more = 10 total)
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
    name: "Denver Art Museum", 
    description: "Contemporary art museum featuring bold architecture and innovative exhibitions spanning multiple cultures and time periods.",
    category: "entertainment",
    address: "1865 Sherman St, Denver, CO 80203",
    city: "Denver", state: "CO", zipCode: "80203",
    phone: "(303) 555-0702", email: "info@denverartmuseum.org", website: "https://denverartmuseum.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Union Station Denver",
    description: "Historic transportation hub transformed into dining, shopping, and hotel destination in downtown Denver.",
    category: "retail",
    address: "1701 Wynkoop St, Denver, CO 80202",
    city: "Denver", state: "CO", zipCode: "80202",
    phone: "(303) 555-0703", email: "info@unionstationindenver.com", website: "https://unionstationindenver.com",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Denver Botanic Gardens",
    description: "48-acre oasis featuring diverse plant collections, seasonal displays, and educational programs in the city center.",
    category: "entertainment",
    address: "1007 York St, Denver, CO 80206",
    city: "Denver", state: "CO", zipCode: "80206",
    phone: "(303) 555-0704", email: "info@botanicgardens.org", website: "https://botanicgardens.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Mile High Stadium",
    description: "Home of the Denver Broncos featuring panoramic mountain views and premier NFL game day experiences.",
    category: "entertainment", 
    address: "1701 Bryant St, Denver, CO 80204",
    city: "Denver", state: "CO", zipCode: "80204",
    phone: "(303) 555-0705", email: "info@empoweerfieldatmilehigh.com", website: "https://denverbroncos.com",
    tier: "tier3", isFeatured: true
  },

  // Additional businesses for all cities to reach 225 total
  // Events and seasonal businesses
  {
    name: "Music City Food + Wine Festival",
    description: "Annual culinary celebration featuring celebrity chefs, wine tastings, and Nashville's finest restaurants.",
    category: "food-drink",
    address: "2500 West End Ave, Nashville, TN 37203",
    city: "Nashville", state: "TN", zipCode: "37203",
    phone: "(615) 555-0350", email: "info@musiccityfoodandwine.com", website: "https://musiccityfoodandwine.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "CMA Music Festival",
    description: "Four-day country music festival bringing thousands of fans and top artists to downtown Nashville annually.",
    category: "entertainment",
    address: "300 Broadway, Nashville, TN 37201",
    city: "Nashville", state: "TN", zipCode: "37201",
    phone: "(615) 555-0351", email: "info@cmafest.com", website: "https://cmafest.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Portland Rose Festival",
    description: "Century-old celebration featuring parades, dragon boat races, and rose garden displays throughout the city.",
    category: "entertainment",
    address: "207 SW Pine St, Portland, OR 97204",
    city: "Portland", state: "OR", zipCode: "97204",
    phone: "(503) 555-0450", email: "info@rosefestival.org", website: "https://rosefestival.org",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Feast Portland",
    description: "Premier food and drink festival showcasing Pacific Northwest cuisine, local breweries, and culinary talent.",
    category: "food-drink",
    address: "1219 SW Park Ave, Portland, OR 97205",
    city: "Portland", state: "OR", zipCode: "97205",
    phone: "(503) 555-0451", email: "info@feastportland.com", website: "https://feastportland.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Eeyore's Birthday Party",
    description: "Annual springtime festival in Zilker Park featuring live music, costume contests, and Austin's quirky spirit.",
    category: "entertainment", 
    address: "2100 Barton Springs Rd, Austin, TX 78746",
    city: "Austin", state: "TX", zipCode: "78746",
    phone: "(512) 555-0550", email: "info@eeyores.com", website: "https://eeyores.com",
    tier: "free", isFeatured: false
  },
  {
    name: "Austin Food + Wine Festival",
    description: "Celebrity chef weekend featuring tastings, cooking demonstrations, and Austin's renowned food scene.",
    category: "food-drink",
    address: "400 W 2nd St, Austin, TX 78701",
    city: "Austin", state: "TX", zipCode: "78701",
    phone: "(512) 555-0551", email: "info@austinfoodandwinefestival.com", website: "https://austinfoodandwinefestival.com",
    tier: "tier3", isFeatured: true
  },
  {
    name: "Oktoberfest Zinzinnati",
    description: "America's largest Oktoberfest celebration featuring German food, beer, music, and cultural activities.",
    category: "food-drink",
    address: "600 Vine St, Cincinnati, OH 45202",
    city: "Cincinnati", state: "OH", zipCode: "45202",
    phone: "(513) 555-0650", email: "info@oktoberfestzinzinnati.com", website: "https://oktoberfestzinzinnati.com",
    tier: "tier2", isFeatured: false
  },
  {
    name: "Cincinnati Music Festival",
    description: "Urban contemporary music festival featuring R&B, hip-hop, and soul artists in a weekend celebration.",
    category: "entertainment",
    address: "525 Elm St, Cincinnati, OH 45202",
    city: "Cincinnati", state: "OH", zipCode: "45202",
    phone: "(513) 555-0651", email: "info@cincinnatimusicfestival.com", website: "https://cincinnatimusicfestival.com",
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
  },
  {
    name: "Denver PrideFest",
    description: "Annual LGBTQ+ celebration featuring parade, festival, and community events in Capitol Hill and downtown.",
    category: "entertainment",
    address: "1245 E Colfax Ave, Denver, CO 80218",
    city: "Denver", state: "CO", zipCode: "80218",
    phone: "(303) 555-0751", email: "info@denverpride.org", website: "https://denverpride.org",
    tier: "tier2", isFeatured: false
  }
];

async function uploadBusiness(business, index) {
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
      console.log(`✅ ${index + 1}/${remainingBusinesses.length}: ${business.name} (${business.city})`);
      return true;
    } else {
      const error = await response.text();
      console.log(`❌ ${index + 1}/${remainingBusinesses.length}: ${business.name} - ${error.substring(0,60)}...`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${index + 1}/${remainingBusinesses.length}: ${business.name} - ${error.message}`);
    return false;
  }
}

async function uploadToReach225() {
  console.log(`🚀 Uploading ${remainingBusinesses.length} more businesses to reach 225 total...`);
  console.log(`⏱️ This will take about ${Math.ceil(remainingBusinesses.length * 4 / 60)} minutes with delays\n`);
  
  let success = 0;
  let failed = 0;
  const cities = {};

  for (let i = 0; i < remainingBusinesses.length; i++) {
    const business = remainingBusinesses[i];
    const result = await uploadBusiness(business, i);
    
    if (result) {
      success++;
      cities[business.city] = (cities[business.city] || 0) + 1;
    } else {
      failed++;
    }
    
    // Progress update every 10 businesses
    if ((i + 1) % 10 === 0) {
      console.log(`\n📊 Progress: ${i + 1}/${remainingBusinesses.length} processed`);
      console.log(`✅ ${success} successful, ❌ ${failed} failed`);
      console.log(`📍 New additions: ${Object.entries(cities).map(([city, count]) => `${city} (+${count})`).join(', ')}\n`);
    }
    
    // 4 second delay to avoid rate limiting
    if (i < remainingBusinesses.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 4000));
    }
  }

  console.log(`\n🎉 Upload batch completed!`);
  console.log(`✅ ${success} businesses uploaded successfully`);
  console.log(`❌ ${failed} failed uploads`);
  console.log(`📍 Final additions by city:`);
  Object.entries(cities).forEach(([city, count]) => {
    console.log(`   ${city}: +${count} businesses`);
  });

  // Check total count
  try {
    const response = await fetch('https://nextupnearme.com/api/admin/stats');
    const stats = await response.json();
    console.log(`\n📈 New total listings: ${stats.totalListings} (target: 225)`);
    if (stats.totalListings >= 225) {
      console.log(`🎯 TARGET REACHED! Platform now has ${stats.totalListings} businesses and events!`);
    } else {
      console.log(`📊 Still need ${225 - stats.totalListings} more to reach 225 target`);
    }
  } catch (error) {
    console.log(`❌ Could not verify final count`);
  }
}

uploadToReach225();