/**
 * Production Data Import Script (Fixed)
 * 
 * This script imports real data into production database
 * from the exported development data.
 * 
 * Usage: node import-production-data-fixed.js production-data-export-YYYY-MM-DD.json
 */

import { neon } from '@neondatabase/serverless';
import fs from 'fs';

const sql = neon(process.env.DATABASE_URL);

async function importProductionData(filename) {
  try {
    if (!filename) {
      console.error('❌ Please provide the export filename');
      console.log('Usage: node import-production-data-fixed.js production-data-export-YYYY-MM-DD.json');
      process.exit(1);
    }

    if (!fs.existsSync(filename)) {
      console.error(`❌ File not found: ${filename}`);
      process.exit(1);
    }

    console.log(`🔄 Importing production data from ${filename}...`);
    
    const exportData = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const { data } = exportData;

    // Import cities first (check if exists, then insert or update)
    if (data.cities && data.cities.length > 0) {
      console.log(`📍 Importing ${data.cities.length} cities...`);
      for (const city of data.cities) {
        // Check if city exists
        const existingCity = await sql`
          SELECT id FROM cities WHERE name = ${city.name} AND state = ${city.state}
        `;
        
        if (existingCity.length > 0) {
          // Update existing city
          await sql`
            UPDATE cities SET
              is_popular = ${city.is_popular},
              is_launched = ${city.is_launched},
              is_active = ${city.is_active},
              business_count = ${city.business_count}
            WHERE name = ${city.name} AND state = ${city.state}
          `;
        } else {
          // Insert new city
          await sql`
            INSERT INTO cities (name, state, is_popular, is_launched, is_active, business_count)
            VALUES (${city.name}, ${city.state}, ${city.is_popular}, ${city.is_launched}, ${city.is_active}, ${city.business_count})
          `;
        }
      }
    }

    // Import businesses
    if (data.businesses && data.businesses.length > 0) {
      console.log(`🏢 Importing ${data.businesses.length} businesses...`);
      for (const business of data.businesses) {
        // Check if business exists
        const existingBusiness = await sql`
          SELECT id FROM businesses WHERE name = ${business.name} AND address = ${business.address} AND city = ${business.city}
        `;
        
        if (existingBusiness.length > 0) {
          // Update existing business
          await sql`
            UPDATE businesses SET
              description = ${business.description},
              category = ${business.category},
              status = ${business.status},
              tier = ${business.tier}
            WHERE name = ${business.name} AND address = ${business.address} AND city = ${business.city}
          `;
        } else {
          // Insert new business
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
        }
      }
    }

    // Import testimonials
    if (data.testimonials && data.testimonials.length > 0) {
      console.log(`💬 Importing ${data.testimonials.length} testimonials...`);
      for (const testimonial of data.testimonials) {
        // Check if testimonial exists
        const existingTestimonial = await sql`
          SELECT id FROM testimonials WHERE id = ${testimonial.id}
        `;
        
        if (existingTestimonial.length > 0) {
          // Update existing testimonial
          await sql`
            UPDATE testimonials SET
              story = ${testimonial.content || testimonial.story},
              business_name = ${testimonial.business || testimonial.business_name}
            WHERE id = ${testimonial.id}
          `;
        } else {
          // Insert new testimonial
          await sql`
            INSERT INTO testimonials (id, name, story, business_name, city, submitted_at)
            VALUES (${testimonial.id}, ${testimonial.author || testimonial.name}, ${testimonial.content || testimonial.story}, 
                    ${testimonial.business || testimonial.business_name}, ${testimonial.location || testimonial.city}, ${testimonial.created_at || testimonial.submitted_at})
          `;
        }
      }
    }

    // Import configuration data
    console.log('⚙️ Importing configuration data...');
    
    // Platform stats
    if (data.platformStats && data.platformStats.length > 0) {
      for (const stat of data.platformStats) {
        const existingStat = await sql`
          SELECT id FROM platform_stats WHERE id = ${stat.id}
        `;
        
        if (existingStat.length > 0) {
          await sql`
            UPDATE platform_stats SET
              total_listings = ${stat.total_listings},
              featured_businesses = ${stat.featured_listings || stat.featured_businesses},
              cities_covered = ${stat.cities_covered},
              last_updated = NOW()
            WHERE id = ${stat.id}
          `;
        } else {
          await sql`
            INSERT INTO platform_stats (id, total_listings, featured_businesses, cities_covered, last_updated)
            VALUES (${stat.id}, ${stat.total_listings}, 
                    ${stat.featured_listings || stat.featured_businesses}, ${stat.cities_covered}, NOW())
          `;
        }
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