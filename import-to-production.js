/**
 * Import Data to Production Database
 * 
 * This script connects to your production database and imports the data.
 * You need to provide your production DATABASE_URL.
 * 
 * Usage: 
 * 1. Set your production DATABASE_URL: export DATABASE_URL="your-production-url"
 * 2. Run: node import-to-production.js production-data-export-2025-08-24.json
 */

import { neon } from '@neondatabase/serverless';
import fs from 'fs';

// You'll need to replace this with your production DATABASE_URL
const PRODUCTION_DATABASE_URL = process.env.PRODUCTION_DATABASE_URL || process.env.DATABASE_URL;

if (!PRODUCTION_DATABASE_URL) {
  console.error('❌ Please set PRODUCTION_DATABASE_URL environment variable');
  console.log('Example: export PRODUCTION_DATABASE_URL="postgresql://your-production-db-url"');
  process.exit(1);
}

const sql = neon(PRODUCTION_DATABASE_URL);

async function importToProduction(filename) {
  try {
    console.log('🎯 Connecting to PRODUCTION database...');
    console.log(`📡 Database: ${PRODUCTION_DATABASE_URL.substring(0, 30)}...`);
    
    if (!filename) {
      console.error('❌ Please provide the export filename');
      console.log('Usage: node import-to-production.js production-data-export-2025-08-24.json');
      process.exit(1);
    }

    if (!fs.existsSync(filename)) {
      console.error(`❌ File not found: ${filename}`);
      process.exit(1);
    }

    console.log(`🔄 Importing data from ${filename} to PRODUCTION database...`);
    
    const exportData = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const { data } = exportData;

    // Test connection first
    const testResult = await sql`SELECT COUNT(*) as current_businesses FROM businesses`;
    console.log(`📊 Current businesses in production: ${testResult[0].current_businesses}`);

    // Import cities first
    if (data.cities && data.cities.length > 0) {
      console.log(`📍 Importing ${data.cities.length} cities to PRODUCTION...`);
      for (const city of data.cities) {
        const existing = await sql`SELECT id FROM cities WHERE name = ${city.name} AND state = ${city.state}`;
        
        if (existing.length > 0) {
          await sql`
            UPDATE cities SET
              is_popular = ${city.is_popular},
              is_launched = ${city.is_launched},
              is_active = ${city.is_active},
              business_count = ${city.business_count}
            WHERE name = ${city.name} AND state = ${city.state}
          `;
        } else {
          await sql`
            INSERT INTO cities (name, state, is_popular, is_launched, is_active, business_count)
            VALUES (${city.name}, ${city.state}, ${city.is_popular}, ${city.is_launched}, ${city.is_active}, ${city.business_count})
          `;
        }
      }
    }

    // Import businesses
    if (data.businesses && data.businesses.length > 0) {
      console.log(`🏢 Importing ${data.businesses.length} businesses to PRODUCTION...`);
      let imported = 0;
      for (const business of data.businesses) {
        const existing = await sql`
          SELECT id FROM businesses WHERE name = ${business.name} AND address = ${business.address} AND city = ${business.city}
        `;
        
        if (existing.length === 0) {
          await sql`
            INSERT INTO businesses (
              name, description, category, address, city, state, zip_code,
              phone, email, website, status, tier, is_featured, is_just_opened,
              opening_date, owner_email, owner_name, submitted_at
            )
            VALUES (
              ${business.name}, ${business.description}, ${business.category},
              ${business.address}, ${business.city}, ${business.state}, ${business.zip_code},
              ${business.phone}, ${business.email}, ${business.website},
              ${business.status}, ${business.tier}, ${business.is_featured}, ${business.is_just_opened},
              ${business.opening_date}, ${business.owner_email}, ${business.owner_name},
              ${business.submitted_at || new Date().toISOString()}
            )
          `;
          imported++;
        }
      }
      console.log(`✅ Imported ${imported} new businesses`);
    }

    // Import testimonials
    if (data.testimonials && data.testimonials.length > 0) {
      console.log(`💬 Importing ${data.testimonials.length} testimonials to PRODUCTION...`);
      for (const testimonial of data.testimonials) {
        const existing = await sql`SELECT id FROM testimonials WHERE id = ${testimonial.id}`;
        
        if (existing.length === 0) {
          await sql`
            INSERT INTO testimonials (id, name, story, business_name, city, submitted_at)
            VALUES (${testimonial.id}, ${testimonial.author || testimonial.name}, ${testimonial.content || testimonial.story}, 
                    ${testimonial.business || testimonial.business_name}, ${testimonial.location || testimonial.city}, 
                    ${testimonial.created_at || testimonial.submitted_at || new Date().toISOString()})
          `;
        }
      }
    }

    // Verify import
    const finalCount = await sql`SELECT COUNT(*) as total FROM businesses`;
    
    console.log('🎉 PRODUCTION DATABASE IMPORT COMPLETE!');
    console.log(`📊 Total businesses now in production: ${finalCount[0].total}`);
    console.log('🚀 Your live website should now show all businesses!');
    
  } catch (error) {
    console.error('❌ Error importing to production:', error);
    throw error;
  }
}

const filename = process.argv[2];
importToProduction(filename).catch(console.error);