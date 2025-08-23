import type { Express } from "express";
import { storage } from "../storage";

export function registerAboutStatsRoutes(app: Express) {
  
  // Get current About page statistics configuration
  app.get("/api/admin/about-stats", async (req, res) => {
    try {
      const stats = await storage.getAboutPageStats();
      
      if (!stats) {
        // Return default configuration if none exists
        const defaultStats = {
          id: "default",
          totalListings: 0,
          totalCities: 0,
          weeklySubscribers: 0,
          eventsThisMonth: 0,
          useLiveData: true,
          isVisible: true,
          lastUpdated: new Date().toISOString(),
          updatedBy: null
        };
        res.json(defaultStats);
        return;
      }

      res.json(stats);
    } catch (error) {
      console.error("Error fetching about page stats:", error);
      res.status(500).json({ error: "Failed to fetch about page statistics" });
    }
  });

  // Get live statistics from database
  app.get("/api/admin/about-stats/live", async (req, res) => {
    try {
      const liveStats = await storage.getLiveAboutPageStats();
      res.json(liveStats);
    } catch (error) {
      console.error("Error fetching live about page stats:", error);
      res.status(500).json({ error: "Failed to fetch live statistics" });
    }
  });

  // Update About page statistics
  app.put("/api/admin/about-stats", async (req, res) => {
    try {
      const { totalListings, totalCities, weeklySubscribers, eventsThisMonth, useLiveData, isVisible } = req.body;
      
      const updatedStats = await storage.updateAboutPageStats({
        totalListings,
        totalCities,
        weeklySubscribers,
        eventsThisMonth,
        useLiveData,
        isVisible
      }, "admin"); // TODO: Get actual admin username from session

      res.json(updatedStats);
    } catch (error) {
      console.error("Error updating about page stats:", error);
      res.status(500).json({ error: "Failed to update about page statistics" });
    }
  });

  // Get statistics for About page (public endpoint for frontend)
  app.get("/api/about-stats", async (req, res) => {
    try {
      const config = await storage.getAboutPageStats();
      
      if (!config || !config.isVisible) {
        // Return empty stats if hidden or not configured
        res.json({
          totalListings: 0,
          totalCities: 0,
          monthlySubscribers: 0,
          eventsThisMonth: 0,
          isVisible: false
        });
        return;
      }

      if (config.useLiveData) {
        // Return live data from database
        const liveStats = await storage.getLiveAboutPageStats();
        res.json({
          totalListings: liveStats.totalListings,
          totalCities: liveStats.totalCities,
          monthlySubscribers: liveStats.weeklySubscribers, // Rename for consistency with monthly newsletter  
          eventsThisMonth: liveStats.eventsThisMonth,
          isVisible: config.isVisible
        });
      } else {
        // Return manually configured data
        res.json({
          totalListings: config.totalListings,
          totalCities: config.totalCities,
          monthlySubscribers: config.weeklySubscribers, // Rename field for consistency with monthly newsletter
          eventsThisMonth: config.eventsThisMonth,
          isVisible: config.isVisible
        });
      }
    } catch (error) {
      console.error("Error fetching public about stats:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });
}