import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBusinessSchema, insertNotificationSchema, insertWeeklyDigestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get businesses with filters
  app.get("/api/businesses", async (req, res) => {
    try {
      const { city, category, status, isFeatured, isJustOpened, limit } = req.query;
      
      const filters = {
        city: city as string,
        category: category as string,
        status: status as string,
        isFeatured: isFeatured === "true" ? true : isFeatured === "false" ? false : undefined,
        isJustOpened: isJustOpened === "true" ? true : isJustOpened === "false" ? false : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      };

      const businesses = await storage.getBusinesses(filters);
      res.json(businesses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch businesses" });
    }
  });

  // Get single business
  app.get("/api/businesses/:id", async (req, res) => {
    try {
      const business = await storage.getBusiness(req.params.id);
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      res.json(business);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch business" });
    }
  });

  // Create business
  app.post("/api/businesses", async (req, res) => {
    try {
      const validatedData = insertBusinessSchema.parse(req.body);
      const business = await storage.createBusiness(validatedData);
      res.status(201).json(business);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid business data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create business" });
    }
  });

  // Create notification
  app.post("/api/notifications", async (req, res) => {
    try {
      const validatedData = insertNotificationSchema.parse(req.body);
      
      // Check if business exists
      const business = await storage.getBusiness(validatedData.businessId);
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }

      const notification = await storage.createNotification(validatedData);
      res.status(201).json(notification);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid notification data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create notification" });
    }
  });

  // Create weekly digest subscription
  app.post("/api/weekly-digest", async (req, res) => {
    try {
      const validatedData = insertWeeklyDigestSchema.parse(req.body);
      
      // Check if already subscribed
      const existing = await storage.getWeeklyDigestByEmail(validatedData.email, validatedData.city);
      if (existing) {
        return res.status(409).json({ message: "Already subscribed to weekly digest for this city" });
      }

      const digest = await storage.createWeeklyDigest(validatedData);
      res.status(201).json(digest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid digest data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create weekly digest subscription" });
    }
  });

  // Newsletter subscription (alternative endpoint)
  app.post("/api/newsletter/subscribe", async (req, res) => {
    try {
      const { email, city } = req.body;
      const validatedData = insertWeeklyDigestSchema.parse({
        email,
        city: city || "Unknown",
        isActive: true
      });
      
      // Check if already subscribed
      const existing = await storage.getWeeklyDigestByEmail(validatedData.email, validatedData.city);
      if (existing) {
        return res.status(409).json({ message: "Already subscribed to weekly digest for this city" });
      }

      const digest = await storage.createWeeklyDigest(validatedData);
      res.status(201).json(digest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to subscribe to newsletter" });
    }
  });

  // Search cities/locations (mock autocomplete)
  app.get("/api/search/locations", async (req, res) => {
    const { q } = req.query;
    
    if (!q || typeof q !== "string") {
      return res.json([]);
    }

    // Mock city data for autocomplete
    const cities = [
      "Atlanta, GA",
      "Austin, TX",
      "Charlotte, NC",
      "Denver, CO",
      "Nashville, TN",
      "Raleigh, NC",
      "Tampa, FL",
      "Orlando, FL",
      "Miami, FL",
      "Phoenix, AZ"
    ];

    const matches = cities.filter(city => 
      city.toLowerCase().includes(q.toLowerCase())
    ).slice(0, 5);

    res.json(matches);
  });

  const httpServer = createServer(app);
  return httpServer;
}
