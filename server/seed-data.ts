import { db } from "./db";
import { businesses } from "@shared/schema";

export async function seedTestBusinesses() {
  try {
    // Add some sample businesses for testing duplicate detection
    const testBusinesses = [
      {
        name: "Joe's Pizza Palace",
        description: "Authentic New York style pizza with fresh ingredients",
        category: "Restaurant",
        address: "123 Main Street",
        city: "Chicago",
        state: "IL",
        zipCode: "60601",
        phone: "(312) 555-0123",
        email: "joe@joespizza.com",
        website: "https://joespizzapalace.com",
        status: "approved" as const,
        tier: "tier2" as const,
        isFeatured: false,
        isJustOpened: false,
        ownerEmail: "joe@joespizza.com",
        ownerName: "Joe's Pizza Palace"
      },
      {
        name: "The Coffee Corner",
        description: "Artisan coffee and fresh pastries in a cozy atmosphere",
        category: "Cafe",
        address: "456 Oak Avenue",
        city: "Chicago",
        state: "IL",
        zipCode: "60602",
        phone: "(312) 555-0456",
        email: "hello@coffeecorner.com",
        website: "https://coffeecorner.com",
        status: "approved" as const,
        tier: "tier3" as const,
        isFeatured: true,
        isJustOpened: false,
        ownerEmail: "hello@coffeecorner.com",
        ownerName: "The Coffee Corner"
      },
      {
        name: "Madeira Park Wine Bar",
        description: "Wine-focused establishment from Chef Steven Satterfield (Miller Union) and partner Neal McCarthy, featuring an extensive wine program and sophisticated small plates.",
        category: "Food & Drink",
        address: "640 North Highland Avenue",
        city: "Atlanta",
        state: "GA",
        zipCode: "30312",
        phone: "(404) 555-0123",
        email: "info@madeiraparkwinebar.com",
        website: "https://madeiraparkwinebar.com",
        status: "upcoming" as const,
        tier: "tier2" as const,
        isFeatured: false,
        isJustOpened: false,
        openingDate: new Date('2025-12-15'),
        ownerEmail: "info@madeiraparkwinebar.com",
        ownerName: "Steven Satterfield & Neal McCarthy"
      },
      {
        name: "Sugar Loaf",
        description: "Popular farmers market biscuit stall going brick-and-mortar near La Semilla, serving breakfast/lunch including their famous Ethiopian-spiced dabo biscuits.",
        category: "Food & Drink",
        address: "Former Chick n' Cone space, Reynoldstown",
        city: "Atlanta",
        state: "GA",
        zipCode: "30316",
        phone: "(404) 555-0126",
        email: "info@sugarloafatlanta.com",
        website: "https://sugarloafatlanta.com",
        status: "upcoming" as const,
        tier: "tier2" as const,
        isFeatured: false,
        isJustOpened: false,
        openingDate: new Date('2025-10-01'),
        ownerEmail: "info@sugarloafatlanta.com",
        ownerName: "Sugar Loaf Team"
      },
      {
        name: "Market 166",
        description: "Community-owned grocery store focused on local, fresh food options. Connecting Communities through food with a people-first approach and membership ownership opportunities.",
        category: "Shopping",
        address: "Atlanta Utility Works",
        city: "Atlanta",
        state: "GA",
        zipCode: "30309",
        phone: "(404) 555-0127",
        email: "info@market166atlanta.com",
        website: "https://market166atlanta.com",
        status: "recently_opened" as const,
        tier: "tier2" as const,
        isFeatured: false,
        isJustOpened: true,
        openingDate: new Date('2025-01-25'),
        ownerEmail: "info@market166atlanta.com",
        ownerName: "Market 166 Community"
      },
      {
        name: "Side Saddle Wine Saloon",
        description: "Natural wine bar from Finca to Filter owner Kayla Bellman. 20-seat jewel box space with horseshoe bar along the Southside Beltline.",
        category: "Food & Drink",
        address: "680 Hamilton Avenue",
        city: "Atlanta",
        state: "GA",
        zipCode: "30312",
        phone: "(404) 555-0125",
        email: "info@sidesaddlewine.com",
        website: "https://sidesaddlewine.com",
        status: "upcoming" as const,
        tier: "tier3" as const,
        isFeatured: true,
        isJustOpened: false,
        openingDate: new Date('2025-12-01'),
        ownerEmail: "info@sidesaddlewine.com",
        ownerName: "Kayla Bellman"
      },
      {
        name: "Candleporium Fragrance House",
        description: "Premium candle boutique with custom candle-making bar. Locally sourced and national high-end brand candles with custom candle-making classes for date nights and events.",
        category: "Shopping",
        address: "232 19th Street NW Suite 7130, Atlantic Station",
        city: "Atlanta",
        state: "GA",
        zipCode: "30363",
        phone: "(404) 555-0128",
        email: "info@candleporium.com",
        website: "https://candleporium.com",
        status: "recently_opened" as const,
        tier: "tier2" as const,
        isFeatured: false,
        isJustOpened: true,
        openingDate: new Date('2025-01-15'),
        ownerEmail: "info@candleporium.com",
        ownerName: "Candleporium Team"
      }
    ];

    console.log("Seeding test businesses...");
    
    for (const business of testBusinesses) {
      await db.insert(businesses).values(business).onConflictDoNothing();
    }
    
    console.log("Test businesses seeded successfully!");
    return true;
  } catch (error) {
    console.error("Failed to seed test businesses:", error);
    return false;
  }
}