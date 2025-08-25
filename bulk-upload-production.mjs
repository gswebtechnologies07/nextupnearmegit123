// Bulk upload all businesses to production
const businessesData = [
  // Remaining Nashville businesses (10 more)
  {
    name: "Victory Coffee",
    description: "Third-wave coffee shop featuring local roasters, artisan pastries, and a community-focused atmosphere in the heart of Music City.",
    category: "food-drink",
    address: "3012 West End Ave, Nashville, TN 37203",
    city: "Nashville",
    state: "TN", 
    zipCode: "37203",
    phone: "(615) 555-0217",
    email: "hello@victorycoffee.com",
    website: "https://victorycoffee.com",
    tier: "free",
    isFeatured: false
  },
  {
    name: "The Grilled Cheeserie Melt Shop",
    description: "Gourmet grilled cheese restaurant featuring creative combinations, local ingredients, and signature comfort food classics.",
    category: "food-drink", 
    address: "2003 Belcourt Ave, Nashville, TN 37212",
    city: "Nashville",
    state: "TN",
    zipCode: "37212", 
    phone: "(615) 555-0218",
    email: "info@grilledcheeserie.com",
    website: "https://grilledcheeserie.com",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "Husk Nashville",
    description: "Southern fine dining restaurant celebrating heirloom ingredients, bourbon heritage, and innovative takes on Appalachian cuisine.",
    category: "food-drink",
    address: "37 Rutledge St, Nashville, TN 37210", 
    city: "Nashville",
    state: "TN",
    zipCode: "37210",
    phone: "(615) 555-0219",
    email: "reservations@husknashville.com", 
    website: "https://husknashville.com",
    tier: "tier3",
    isFeatured: true
  },
  {
    name: "White Limozeen",
    description: "Rooftop cocktail bar with panoramic city views, craft cocktails, and elevated small plates in a chic downtown setting.",
    category: "food-drink",
    address: "318 11th Ave S, Nashville, TN 37203",
    city: "Nashville", 
    state: "TN",
    zipCode: "37203",
    phone: "(615) 555-0220",
    email: "info@whitelimozeen.com",
    website: "https://whitelimozeen.com", 
    tier: "tier3",
    isFeatured: true
  },
  {
    name: "Revel East Nashville",
    description: "Contemporary boutique hotel with artisanal design, locally-inspired amenities, and modern luxury in the heart of East Nashville.",
    category: "hospitality",
    address: "1009 Hamilton St, Nashville, TN 37206",
    city: "Nashville",
    state: "TN",
    zipCode: "37206", 
    phone: "(615) 555-0221",
    email: "hello@reveleastnashville.com",
    website: "https://reveleastnashville.com",
    tier: "tier2", 
    isFeatured: false
  },
  
  // Portland businesses (10 total)
  {
    name: "Blue Star Donuts",
    description: "Artisanal donut shop featuring brioche-based donuts, unique seasonal flavors, and Portland's finest coffee in a modern cafe setting.",
    category: "food-drink",
    address: "1237 SW Washington St, Portland, OR 97205",
    city: "Portland",
    state: "OR",
    zipCode: "97205",
    phone: "(503) 555-0301", 
    email: "hello@bluestardonuts.com",
    website: "https://bluestardonuts.com",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "Powell's City of Books",
    description: "Legendary independent bookstore spanning multiple floors, featuring new and used books, rare titles, and literary events.",
    category: "retail",
    address: "1005 W Burnside St, Portland, OR 97209", 
    city: "Portland",
    state: "OR",
    zipCode: "97209",
    phone: "(503) 555-0302",
    email: "info@powells.com",
    website: "https://powells.com",
    tier: "tier3", 
    isFeatured: true
  },
  {
    name: "Voodoo Doughnut",
    description: "Iconic Portland donut shop known for creative flavors, quirky atmosphere, and unique designs that have become a city landmark.",
    category: "food-drink",
    address: "22 SW 3rd Ave, Portland, OR 97204",
    city: "Portland",
    state: "OR", 
    zipCode: "97204",
    phone: "(503) 555-0303",
    email: "info@voodoodoughnut.com",
    website: "https://voodoodoughnut.com",
    tier: "tier3",
    isFeatured: true
  },
  {
    name: "Ground Kontrol Classic Arcade",
    description: "Retro arcade bar featuring classic video games, pinball machines, craft cocktails, and nostalgic gaming atmosphere.",
    category: "entertainment",
    address: "511 NW Couch St, Portland, OR 97209",
    city: "Portland", 
    state: "OR",
    zipCode: "97209",
    phone: "(503) 555-0304",
    email: "info@groundkontrol.com",
    website: "https://groundkontrol.com",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "Portland Saturday Market",
    description: "Outdoor arts and crafts market featuring local artisans, handmade goods, live music, and food vendors in a vibrant community setting.",
    category: "retail",
    address: "2 SW Naito Pkwy, Portland, OR 97204",
    city: "Portland",
    state: "OR",
    zipCode: "97204", 
    phone: "(503) 555-0305",
    email: "info@portlandsaturdaymarket.com",
    website: "https://portlandsaturdaymarket.com",
    tier: "free",
    isFeatured: false
  },

  // Austin businesses (5 total)
  {
    name: "Franklin Barbecue",
    description: "Legendary Texas BBQ joint famous for brisket, long lines, and authentic pit-smoked meats that define Austin's barbecue scene.",
    category: "food-drink",
    address: "900 E 11th St, Austin, TX 78702",
    city: "Austin",
    state: "TX",
    zipCode: "78702",
    phone: "(512) 555-0401",
    email: "info@franklinbbq.com", 
    website: "https://franklinbbq.com",
    tier: "tier3",
    isFeatured: true
  },
  {
    name: "South by Sea",
    description: "Coastal-inspired seafood restaurant bringing Gulf flavors and fresh catches to Austin with a modern, sustainable approach.",
    category: "food-drink",
    address: "1001 S Lamar Blvd, Austin, TX 78704",
    city: "Austin",
    state: "TX",
    zipCode: "78704",
    phone: "(512) 555-0402",
    email: "reservations@southbysea.com",
    website: "https://southbysea.com",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "BookPeople",
    description: "Austin's largest independent bookstore featuring extensive selections, author events, and community-focused literary programming.",
    category: "retail",
    address: "603 N Lamar Blvd, Austin, TX 78703",
    city: "Austin",
    state: "TX",
    zipCode: "78703", 
    phone: "(512) 555-0403",
    email: "events@bookpeople.com",
    website: "https://bookpeople.com",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "The Continental Club",
    description: "Historic music venue showcasing live blues, rockabilly, and indie acts in an authentic Austin atmosphere since 1955.",
    category: "entertainment",
    address: "1315 S Congress Ave, Austin, TX 78704",
    city: "Austin",
    state: "TX",
    zipCode: "78704",
    phone: "(512) 555-0404",
    email: "booking@continentalclub.com",
    website: "https://continentalclub.com", 
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "Zilker Brewing Company",
    description: "Local craft brewery featuring innovative beer styles, community events, and Austin-inspired brews in a welcoming taproom setting.",
    category: "food-drink",
    address: "1701 W 6th St, Austin, TX 78703",
    city: "Austin",
    state: "TX",
    zipCode: "78703",
    phone: "(512) 555-0405",
    email: "hello@zilkerbrewing.com",
    website: "https://zilkerbrewing.com",
    tier: "free",
    isFeatured: false
  },

  // Cincinnati businesses (3 total) 
  {
    name: "Findlay Market",
    description: "Historic public market featuring local vendors, artisan foods, fresh produce, and community events in Ohio's oldest market.",
    category: "retail",
    address: "1801 Race St, Cincinnati, OH 45202",
    city: "Cincinnati",
    state: "OH",
    zipCode: "45202",
    phone: "(513) 555-0501",
    email: "info@findlaymarket.org",
    website: "https://findlaymarket.org",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "Rhinegeist Brewery",
    description: "Innovative craft brewery in a converted bottling plant, featuring bold beer styles, community events, and Cincinnati brewing tradition.",
    category: "food-drink", 
    address: "1910 Elm St, Cincinnati, OH 45202",
    city: "Cincinnati",
    state: "OH",
    zipCode: "45202",
    phone: "(513) 555-0502",
    email: "cheers@rhinegeist.com",
    website: "https://rhinegeist.com",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "Skyline Chili",
    description: "Cincinnati's iconic chili parlor famous for unique spice blend, cheese coneys, and three-way chili over spaghetti.",
    category: "food-drink",
    address: "643 Vine St, Cincinnati, OH 45202", 
    city: "Cincinnati",
    state: "OH",
    zipCode: "45202",
    phone: "(513) 555-0503",
    email: "info@skylinechili.com",
    website: "https://skylinechili.com",
    tier: "tier3",
    isFeatured: true
  },

  // Denver businesses (3 total)
  {
    name: "Denver Central Market",
    description: "Artisanal food hall featuring local vendors, craft beverages, and specialty foods in a vibrant community gathering space.",
    category: "food-drink",
    address: "2669 Larimer St, Denver, CO 80205",
    city: "Denver",
    state: "CO",
    zipCode: "80205",
    phone: "(303) 555-0601",
    email: "hello@denvercentralmarket.com",
    website: "https://denvercentralmarket.com",
    tier: "tier2",
    isFeatured: false
  },
  {
    name: "REI Denver Flagship",
    description: "Outdoor retail flagship store featuring climbing walls, gear testing, and comprehensive equipment for Colorado's outdoor lifestyle.",
    category: "retail",
    address: "1416 Platte St, Denver, CO 80202",
    city: "Denver",
    state: "CO",
    zipCode: "80202",
    phone: "(303) 555-0602",
    email: "denver@rei.com",
    website: "https://rei.com",
    tier: "tier3",
    isFeatured: true
  },
  {
    name: "Great Divide Brewing",
    description: "Pioneer craft brewery offering award-winning beers, taproom experiences, and Denver's rich brewing heritage since 1994.",
    category: "food-drink",
    address: "2201 Arapahoe St, Denver, CO 80205",
    city: "Denver",
    state: "CO",
    zipCode: "80205",
    phone: "(303) 555-0603",
    email: "info@greatdivide.com",
    website: "https://greatdivide.com",
    tier: "tier2",
    isFeatured: false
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
      console.log(`✅ ${index + 1}/${businessesData.length}: ${business.name} (${business.city})`);
      return true;
    } else {
      const error = await response.text();
      console.log(`❌ ${index + 1}/${businessesData.length}: ${business.name} - ${error.substring(0,80)}...`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${index + 1}/${businessesData.length}: ${business.name} - ${error.message}`);
    return false;
  }
}

async function uploadAll() {
  console.log(`🚀 Starting bulk upload of ${businessesData.length} businesses to production...`);
  console.log(`⏱️ This will take about ${Math.ceil(businessesData.length * 5 / 60)} minutes with 5-second delays\n`);
  
  let success = 0;
  let failed = 0;
  const cities = {};

  for (let i = 0; i < businessesData.length; i++) {
    const business = businessesData[i];
    const result = await uploadBusiness(business, i);
    
    if (result) {
      success++;
      cities[business.city] = (cities[business.city] || 0) + 1;
    } else {
      failed++;
    }
    
    // Progress update every 5 businesses
    if ((i + 1) % 5 === 0) {
      console.log(`\n📊 Progress: ${i + 1}/${businessesData.length} processed`);
      console.log(`✅ ${success} successful, ❌ ${failed} failed`);
      console.log(`📍 Cities: ${Object.entries(cities).map(([city, count]) => `${city} (${count})`).join(', ')}\n`);
    }
    
    // 5 second delay to avoid rate limiting (faster than Atlanta upload)
    if (i < businessesData.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  console.log(`\n🎉 Bulk upload completed!`);
  console.log(`✅ ${success} businesses uploaded successfully`);
  console.log(`❌ ${failed} failed uploads`);
  console.log(`📍 Final totals by city:`);
  Object.entries(cities).forEach(([city, count]) => {
    console.log(`   ${city}: ${count} businesses`);
  });
}

uploadAll();