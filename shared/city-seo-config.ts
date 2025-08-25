// City-specific SEO configuration for automatic optimization of new city launches

export interface CityNeighborhood {
  name: string;
  description: string;
}

export interface CitySEOConfig {
  city: string;
  state: string;
  nickname?: string;
  title: string;
  description: string;
  keywords: string;
  neighborhoods: CityNeighborhood[];
  introText: {
    heading: string;
    mainParagraph: string;
    subParagraph: string;
  };
}

export const CITY_SEO_CONFIGS: Record<string, CitySEOConfig> = {
  'atlanta': {
    city: 'Atlanta',
    state: 'GA',
    nickname: 'ATL',
    title: 'Coming Soon to Atlanta – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover Atlanta\'s booming local business scene with restaurants opening soon, new shops, and businesses launching near you. From trendy Midtown eateries to Buckhead boutiques, get exclusive early access to what\'s coming next to the ATL.',
    keywords: 'restaurants opening soon Atlanta, new businesses in Atlanta, shops opening soon Atlanta, Atlanta coming soon, Atlanta business directory, ATL new openings, Atlanta local businesses',
    neighborhoods: [
      { name: 'Midtown', description: 'upscale dining scene' },
      { name: 'Virginia-Highland', description: 'unique shops' },
      { name: 'Buckhead', description: 'luxury retailers' },
      { name: 'Inman Park', description: 'artisanal cafes' }
    ],
    introText: {
      heading: 'Atlanta\'s Hottest New Businesses Opening Soon',
      mainParagraph: 'The ATL is booming with exciting new restaurants, trendy boutiques, and innovative services launching every week. From Midtown\'s upscale dining scene to Virginia-Highland\'s unique shops, from Buckhead\'s luxury retailers to Inman Park\'s artisanal cafes – discover what\'s coming next to Atlanta\'s most vibrant neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience Atlanta\'s newest additions. Your next favorite spot is opening soon.'
    }
  },

  'austin': {
    city: 'Austin',
    state: 'TX',
    nickname: 'ATX',
    title: 'Coming Soon to Austin – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover Austin\'s vibrant local business scene with restaurants opening soon, new shops, and businesses launching near you. From South Austin\'s food trucks to Downtown\'s tech startups, get exclusive early access to what\'s coming next to the ATX.',
    keywords: 'restaurants opening soon Austin, new businesses in Austin, shops opening soon Austin, Austin coming soon, Austin business directory, ATX new openings, Austin local businesses',
    neighborhoods: [
      { name: 'South Austin', description: 'food trucks and local eateries' },
      { name: 'Downtown', description: 'tech startups and modern dining' },
      { name: 'East Austin', description: 'creative spaces and breweries' },
      { name: 'West Lake', description: 'upscale shopping and dining' }
    ],
    introText: {
      heading: 'Austin\'s Coolest New Businesses Opening Soon',
      mainParagraph: 'Keep Austin weird with exciting new restaurants, innovative startups, and unique retail spaces launching every week. From South Austin\'s food trucks and local eateries to Downtown\'s tech startups and modern dining, from East Austin\'s creative spaces and breweries to West Lake\'s upscale shopping – discover what\'s coming next to Austin\'s most dynamic neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience Austin\'s newest additions. Your next favorite local spot is opening soon.'
    }
  },

  'chicago': {
    city: 'Chicago',
    state: 'IL',
    nickname: 'Chi-Town',
    title: 'Coming Soon to Chicago – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover Chicago\'s thriving local business scene with restaurants opening soon, new shops, and businesses launching near you. From Lincoln Park\'s trendy spots to River North\'s upscale venues, get exclusive early access to what\'s coming next to the Windy City.',
    keywords: 'restaurants opening soon Chicago, new businesses in Chicago, shops opening soon Chicago, Chicago coming soon, Chicago business directory, Windy City new openings, Chicago local businesses',
    neighborhoods: [
      { name: 'Lincoln Park', description: 'trendy restaurants and boutiques' },
      { name: 'River North', description: 'upscale venues and galleries' },
      { name: 'Wicker Park', description: 'indie shops and craft breweries' },
      { name: 'Gold Coast', description: 'luxury retail and fine dining' }
    ],
    introText: {
      heading: 'Chicago\'s Hottest New Businesses Opening Soon',
      mainParagraph: 'The Windy City is buzzing with exciting new restaurants, innovative retail concepts, and creative services launching every week. From Lincoln Park\'s trendy restaurants and boutiques to River North\'s upscale venues and galleries, from Wicker Park\'s indie shops and craft breweries to Gold Coast\'s luxury retail – discover what\'s coming next to Chicago\'s most vibrant neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience Chicago\'s newest additions. Your next favorite Chi-Town spot is opening soon.'
    }
  },

  'new-york': {
    city: 'New York',
    state: 'NY',
    nickname: 'NYC',
    title: 'Coming Soon to NYC – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover New York City\'s dynamic business scene with restaurants opening soon, new shops, and businesses launching near you. From SoHo\'s fashion boutiques to Brooklyn\'s artisanal markets, get exclusive early access to what\'s coming next to the Big Apple.',
    keywords: 'restaurants opening soon NYC, new businesses in New York, shops opening soon Manhattan, NYC coming soon, New York business directory, Big Apple new openings, NYC local businesses',
    neighborhoods: [
      { name: 'SoHo', description: 'fashion boutiques and art galleries' },
      { name: 'Brooklyn', description: 'artisanal markets and craft spots' },
      { name: 'Lower East Side', description: 'trendy bars and unique shops' },
      { name: 'Upper West Side', description: 'family-friendly restaurants and services' }
    ],
    introText: {
      heading: 'NYC\'s Most Anticipated New Businesses Opening Soon',
      mainParagraph: 'The Big Apple never sleeps, and neither does its incredible business scene with new restaurants, cutting-edge retail, and innovative services launching every week. From SoHo\'s fashion boutiques and art galleries to Brooklyn\'s artisanal markets and craft spots, from Lower East Side\'s trendy bars to Upper West Side\'s family-friendly restaurants – discover what\'s coming next to New York\'s most iconic neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience NYC\'s newest additions. Your next favorite Big Apple destination is opening soon.'
    }
  },

  'nashville': {
    city: 'Nashville',
    state: 'TN',
    nickname: 'Music City',
    title: 'Coming Soon to Nashville – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover Nashville\'s booming music scene with restaurants opening soon, new shops, and businesses launching near you. From Music Row\'s iconic studios to The Gulch\'s upscale dining, from Broadway\'s honky-tonks to East Nashville\'s trendy spots – get exclusive early access to what\'s coming next to Music City.',
    keywords: 'restaurants opening soon Nashville, new businesses in Nashville, shops opening soon Nashville, Nashville coming soon, Nashville business directory, Music City new openings, Nashville local businesses',
    neighborhoods: [
      { name: 'Music Row', description: 'iconic recording studios and music venues' },
      { name: 'The Gulch', description: 'upscale dining and shopping district' },
      { name: 'Broadway', description: 'famous honky-tonks and nightlife' },
      { name: 'East Nashville', description: 'trendy cafes and artisanal shops' }
    ],
    introText: {
      heading: 'Nashville\'s Hottest New Businesses Opening Soon',
      mainParagraph: 'Music City is striking a new chord with exciting restaurants, unique retail spaces, and innovative services launching every week. From Music Row\'s iconic recording studios and music venues to The Gulch\'s upscale dining and shopping, from Broadway\'s famous honky-tonks to East Nashville\'s trendy cafes and artisanal shops – discover what\'s coming next to Nashville\'s most vibrant neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience Nashville\'s newest additions. Your next favorite Music City destination is opening soon.'
    }
  },

  'portland': {
    city: 'Portland',
    state: 'OR',
    nickname: 'City of Roses',
    title: 'Coming Soon to Portland – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover Portland\'s unique culture with restaurants opening soon, new shops, and businesses launching near you. From Pearl District\'s upscale dining to Hawthorne\'s eclectic boutiques, from Alberta Arts District\'s creative spaces to Downtown\'s urban energy – get exclusive early access to what\'s coming next to the City of Roses.',
    keywords: 'restaurants opening soon Portland, new businesses in Portland, shops opening soon Portland, Portland coming soon, Portland business directory, City of Roses new openings, Portland local businesses',
    neighborhoods: [
      { name: 'Pearl District', description: 'upscale dining and contemporary galleries' },
      { name: 'Hawthorne', description: 'eclectic boutiques and vintage shops' },
      { name: 'Alberta Arts District', description: 'creative spaces and artisanal cafes' },
      { name: 'Downtown Portland', description: 'urban energy and food truck pods' }
    ],
    introText: {
      heading: 'Portland\'s Coolest New Businesses Opening Soon',
      mainParagraph: 'The City of Roses is blooming with exciting new restaurants, unique retail concepts, and innovative services launching every week. From Pearl District\'s upscale dining and contemporary galleries to Hawthorne\'s eclectic boutiques and vintage shops, from Alberta Arts District\'s creative spaces to Downtown\'s urban energy and food truck pods – discover what\'s coming next to Portland\'s most distinctive neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience Portland\'s newest additions. Your next favorite City of Roses destination is opening soon.'
    }
  },

  'cincinnati': {
    city: 'Cincinnati',
    state: 'OH',
    nickname: 'Queen City',
    title: 'Coming Soon to Cincinnati – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover Cincinnati\'s renaissance with restaurants opening soon, new shops, and businesses launching near you. From Over-the-Rhine\'s historic architecture to Downtown\'s riverfront dining, from Northside\'s artisan shops to Mount Adams\'s scenic views – get exclusive early access to what\'s coming next to the Queen City.',
    keywords: 'restaurants opening soon Cincinnati, new businesses in Cincinnati, shops opening soon Cincinnati, Cincinnati coming soon, Cincinnati business directory, Queen City new openings, Cincinnati local businesses',
    neighborhoods: [
      { name: 'Over-the-Rhine', description: 'historic architecture and craft breweries' },
      { name: 'Downtown Cincinnati', description: 'riverfront dining and entertainment' },
      { name: 'Northside', description: 'artisan shops and vintage finds' },
      { name: 'Mount Adams', description: 'scenic views and upscale dining' }
    ],
    introText: {
      heading: 'Cincinnati\'s Most Exciting New Businesses Opening Soon',
      mainParagraph: 'The Queen City is experiencing a renaissance with new restaurants, unique retail concepts, and innovative services launching every week. From Over-the-Rhine\'s historic architecture and craft breweries to Downtown\'s riverfront dining and entertainment, from Northside\'s artisan shops to Mount Adams\'s scenic views and upscale dining – discover what\'s coming next to Cincinnati\'s most charming neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience Cincinnati\'s newest additions. Your next favorite Queen City destination is opening soon.'
    }
  },

  'denver': {
    city: 'Denver',
    state: 'CO',
    nickname: 'Mile High City',
    title: 'Coming Soon to Denver – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Rise to new heights with Denver\'s restaurants opening soon, new shops, and businesses launching near you. From LoDo\'s urban lofts to RiNo\'s art galleries, from Capitol Hill\'s eclectic scene to Cherry Creek\'s upscale shopping – get exclusive early access to what\'s coming next to the Mile High City.',
    keywords: 'restaurants opening soon Denver, new businesses in Denver, shops opening soon Denver, Denver coming soon, Denver business directory, Mile High City new openings, Denver local businesses',
    neighborhoods: [
      { name: 'LoDo', description: 'urban lofts and historic warehouse districts' },
      { name: 'RiNo', description: 'art galleries and creative workspaces' },
      { name: 'Capitol Hill', description: 'eclectic nightlife and vintage shops' },
      { name: 'Cherry Creek', description: 'upscale shopping and fine dining' }
    ],
    introText: {
      heading: 'Denver\'s Highest New Businesses Opening Soon',
      mainParagraph: 'The Mile High City is reaching new heights with exciting restaurants, innovative retail spaces, and creative services launching every week. From LoDo\'s urban lofts and historic warehouse districts to RiNo\'s art galleries and creative workspaces, from Capitol Hill\'s eclectic nightlife to Cherry Creek\'s upscale shopping and fine dining – discover what\'s coming next to Denver\'s most dynamic neighborhoods.',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience Denver\'s newest additions. Your next favorite Mile High City destination is opening soon.'
    }
  }

  // Template for adding new cities:
  /*
  'city-slug': {
    city: 'City Name',
    state: 'ST',
    nickname: 'City Nickname',
    title: 'Coming Soon to [City] – New Restaurants & Shops Opening Soon | NextUpNearMe',
    description: 'Discover [City]\'s [adjective] local business scene with restaurants opening soon, new shops, and businesses launching near you. From [neighborhood 1] to [neighborhood 2], get exclusive early access to what\'s coming next to [nickname/city].',
    keywords: 'restaurants opening soon [City], new businesses in [City], shops opening soon [City], [City] coming soon, [City] business directory, [nickname] new openings, [City] local businesses',
    neighborhoods: [
      { name: '[Neighborhood 1]', description: '[characteristic/specialty]' },
      { name: '[Neighborhood 2]', description: '[characteristic/specialty]' },
      // Add 2-4 key neighborhoods
    ],
    introText: {
      heading: '[City]\'s [Adjective] New Businesses Opening Soon',
      mainParagraph: 'Engaging description mentioning city personality, business types, and specific neighborhoods with their specialties...',
      subParagraph: 'Get early access to grand opening events, exclusive previews, and be the first to experience [City]\'s newest additions. Your next favorite [nickname] spot is opening soon.'
    }
  }
  */
};