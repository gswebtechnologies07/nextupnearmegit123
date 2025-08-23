/**
 * Production Data Export Script
 * 
 * This script exports all real data from development database
 * to ensure production deployment has identical data.
 * 
 * Usage: node export-production-data.js
 */

import { neon } from '@neondatabase/serverless';
import fs from 'fs';

const sql = neon(process.env.DATABASE_URL);

async function exportProductionData() {
  try {
    console.log('🔄 Exporting production data from development database...');

    // Export businesses (exclude any test/fake data)
    const businesses = await sql`
      SELECT * FROM businesses 
      WHERE city IN ('Atlanta', 'Decatur') 
      ORDER BY created_at DESC
    `;

    // Export cities (only real cities with data)
    const cities = await sql`
      SELECT * FROM cities 
      WHERE name IN ('Atlanta', 'Decatur')
      ORDER BY name
    `;

    // Export other essential data
    const testimonials = await sql`SELECT * FROM testimonials ORDER BY created_at DESC`;
    const staticContent = await sql`SELECT * FROM static_content`;
    const platformStats = await sql`SELECT * FROM platform_stats`;
    const aboutPageStats = await sql`SELECT * FROM about_page_stats`;
    const emailSettings = await sql`SELECT * FROM email_settings`;
    const pricingConfig = await sql`SELECT * FROM pricing_config`;

    const exportData = {
      timestamp: new Date().toISOString(),
      source: 'development',
      target: 'production',
      data: {
        businesses: businesses,
        cities: cities,
        testimonials: testimonials,
        staticContent: staticContent,
        platformStats: platformStats,
        aboutPageStats: aboutPageStats,
        emailSettings: emailSettings,
        pricingConfig: pricingConfig
      },
      summary: {
        totalBusinesses: businesses.length,
        totalCities: cities.length,
        totalTestimonials: testimonials.length
      }
    };

    // Write to file
    const filename = `production-data-export-${new Date().toISOString().split('T')[0]}.json`;
    fs.writeFileSync(filename, JSON.stringify(exportData, null, 2));
    
    console.log('✅ Production data exported successfully!');
    console.log(`📁 File: ${filename}`);
    console.log(`📊 Summary:`);
    console.log(`   • ${businesses.length} businesses`);
    console.log(`   • ${cities.length} cities`);
    console.log(`   • ${testimonials.length} testimonials`);
    console.log(`   • Essential configuration data`);
    
    return filename;
  } catch (error) {
    console.error('❌ Error exporting data:', error);
    throw error;
  }
}

// Run export
exportProductionData().catch(console.error);