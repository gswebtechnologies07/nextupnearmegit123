/**
 * Production Data Import Script
 * 
 * This script imports real data into production database
 * from the exported development data.
 * 
 * Usage: node import-production-data.js production-data-export-YYYY-MM-DD.json
 */

import { neon } from '@neondatabase/serverless';
import fs from 'fs';

const sql = neon(process.env.DATABASE_URL);

async function importProductionData(filename) {
  try {
    if (!filename) {
      console.error('❌ Please provide the export filename');
      console.log('Usage: node import-production-data.js production-data-export-YYYY-MM-DD.json');
      process.exit(1);
    }

    if (!fs.existsSync(filename)) {
      console.error(`❌ File not found: ${filename}`);
      process.exit(1);
    }

    console.log(`🔄 Importing production data from ${filename}...`);
    
    const exportData = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const { data } = exportData;

    // Import cities first (foreign key dependency)
    if (data.cities && data.cities.length > 0) {
      console.log(`📍 Importing ${data.cities.length} cities...`);
      for (const city of data.cities) {
        await sql`
          INSERT INTO cities (name, state, is_popular, is_launched, is_active, business_count)
          VALUES (${city.name}, ${city.state}, ${city.is_popular}, ${city.is_launched}, ${city.is_active}, ${city.business_count})
          ON CONFLICT (name, state) DO UPDATE SET
            is_popular = EXCLUDED.is_popular,
            is_launched = EXCLUDED.is_launched,
            is_active = EXCLUDED.is_active,
            business_count = EXCLUDED.business_count
        `;
      }
    }

    // Import businesses
    if (data.businesses && data.businesses.length > 0) {
      console.log(`🏢 Importing ${data.businesses.length} businesses...`);
      for (const business of data.businesses) {
        await sql`
          INSERT INTO businesses (
            name, description, category, address, city, state, zip_code,
            phone, email, website, status, tier, is_featured, is_just_opened,
            opening_date, owner_email, owner_name, created_at, updated_at
          )
          VALUES (
            ${business.name}, ${business.description}, ${business.category},
            ${business.address}, ${business.city}, ${business.state}, ${business.zip_code},
            ${business.phone}, ${business.email}, ${business.website},
            ${business.status}, ${business.tier}, ${business.is_featured}, ${business.is_just_opened},
            ${business.opening_date}, ${business.owner_email}, ${business.owner_name},
            ${business.created_at}, ${business.updated_at}
          )
          ON CONFLICT (name, address, city) DO UPDATE SET
            description = EXCLUDED.description,
            category = EXCLUDED.category,
            status = EXCLUDED.status,
            tier = EXCLUDED.tier,
            updated_at = NOW()
        `;
      }
    }

    // Import other essential data
    if (data.testimonials && data.testimonials.length > 0) {
      console.log(`💬 Importing ${data.testimonials.length} testimonials...`);
      for (const testimonial of data.testimonials) {
        await sql`
          INSERT INTO testimonials (id, author, content, business, location, created_at)
          VALUES (${testimonial.id}, ${testimonial.author}, ${testimonial.content}, 
                  ${testimonial.business}, ${testimonial.location}, ${testimonial.created_at})
          ON CONFLICT (id) DO UPDATE SET
            content = EXCLUDED.content,
            business = EXCLUDED.business
        `;
      }
    }

    // Import configuration data
    console.log('⚙️ Importing configuration data...');
    
    // Platform stats
    if (data.platformStats && data.platformStats.length > 0) {
      for (const stat of data.platformStats) {
        await sql`
          INSERT INTO platform_stats (id, total_listings, live_listings, featured_listings, cities_covered, updated_at)
          VALUES (${stat.id}, ${stat.total_listings}, ${stat.live_listings}, 
                  ${stat.featured_listings}, ${stat.cities_covered}, ${stat.updated_at})
          ON CONFLICT (id) DO UPDATE SET
            total_listings = EXCLUDED.total_listings,
            live_listings = EXCLUDED.live_listings,
            featured_listings = EXCLUDED.featured_listings,
            cities_covered = EXCLUDED.cities_covered,
            updated_at = NOW()
        `;
      }
    }

    console.log('✅ Production data imported successfully!');
    console.log('🚀 Your production database now has identical data to development!');
    
  } catch (error) {
    console.error('❌ Error importing data:', error);
    throw error;
  }
}

// Get filename from command line arguments
const filename = process.argv[2];
importProductionData(filename).catch(console.error);