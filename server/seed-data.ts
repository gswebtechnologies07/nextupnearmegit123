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
        name: "Elite Fitness Gym",
        description: "State-of-the-art fitness facility with personal training",
        category: "Gym",
        address: "789 Fitness Lane",
        city: "Austin",
        state: "TX",
        zipCode: "78701",
        phone: "(512) 555-0789",
        email: "info@elitefitness.com",
        website: "https://elitefitness.com",
        status: "upcoming" as const,
        tier: "tier2" as const,
        isFeatured: false,
        isJustOpened: false,
        openingDate: new Date('2025-03-15'),
        ownerEmail: "info@elitefitness.com",
        ownerName: "Elite Fitness Gym"
      },
      {
        name: "Bella Vista Restaurant",
        description: "Fine Italian dining with authentic recipes from Tuscany",
        category: "Restaurant",
        address: "321 Park Street",
        city: "New York",
        state: "NY",
        zipCode: "10001",
        phone: "(212) 555-0321",
        email: "reservations@bellavista.com",
        website: "https://bellavistanyc.com",
        status: "recently_opened" as const,
        tier: "tier3" as const,
        isFeatured: true,
        isJustOpened: true,
        openingDate: new Date('2025-01-10'),
        ownerEmail: "reservations@bellavista.com",
        ownerName: "Bella Vista Restaurant"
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