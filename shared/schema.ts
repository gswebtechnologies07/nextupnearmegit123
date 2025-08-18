import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const businesses = pgTable("businesses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  openingDate: timestamp("opening_date"),
  status: text("status", { 
    enum: [
      "draft",              // Started submission but not completed
      "pending",            // Free submissions awaiting admin approval
      "under_review",       // Featured/paid auto-published but needs verification
      "approved",           // Approved and live
      "upcoming",           // Approved, waiting for opening date
      "open_today",         // Opening day (1-day flag)
      "recently_opened",    // 0-30 days after opening
      "active",             // For events: active until event date
      "archived",           // Expired but kept for SEO (30+ days post-opening or post-event)
      "extended_visibility", // Tier 3 upgrade: extended beyond 30 days
      "sponsored",          // Sponsored placement after 90+ days
      "flagged",           // Reported by users for review
      "rejected"           // Failed admin review
    ] 
  }).notNull().default("pending"),
  listingType: text("listing_type", { enum: ["business", "event"] }).notNull().default("business"),
  tier: text("tier", { enum: ["free", "tier2", "tier3"] }).notNull().default("free"),
  eventDate: timestamp("event_date"), // For events only
  eventEndDate: timestamp("event_end_date"), // For multi-day events
  extendedVisibilityDays: integer("extended_visibility_days").default(30), // Days of visibility post-opening/event
  isFeatured: boolean("is_featured").notNull().default(false),
  isJustOpened: boolean("is_just_opened").notNull().default(false),
  isSponsored: boolean("is_sponsored").notNull().default(false),
  isVerified: boolean("is_verified").notNull().default(false),
  flagCount: integer("flag_count").notNull().default(0),
  flagReasons: json("flag_reasons").$type<string[]>(),
  images: json("images").$type<string[]>(),
  specialOffers: text("special_offers"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
  lastStatusChange: timestamp("last_status_change").notNull().defaultNow(),
  ownerName: text("owner_name"),
  ownerEmail: text("owner_email").notNull(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull(),
  email: text("email").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const weeklyDigests = pgTable("weekly_digests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  city: text("city").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const featuredAlerts = pgTable("featured_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  category: text("category").notNull(),
  businessId: varchar("business_id"),
  isActive: boolean("is_active").notNull().default(true),
  notificationSent: boolean("notification_sent").notNull().default(false),
  upgradeWindowExpires: timestamp("upgrade_window_expires"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const statusTransitions = pgTable("status_transitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull(),
  fromStatus: text("from_status").notNull(),
  toStatus: text("to_status").notNull(),
  reason: text("reason"),
  triggeredBy: text("triggered_by"), // system, admin, user
  automatedAt: timestamp("automated_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const platformStats = pgTable("platform_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalListings: integer("total_listings").notNull().default(0),
  totalCities: integer("total_cities").notNull().default(0),
  weeklySubscribers: integer("weekly_subscribers").notNull().default(0),
  featuredBusinesses: integer("featured_businesses").notNull().default(0),
  recentlyOpened: integer("recently_opened").notNull().default(0),
  pendingApprovals: integer("pending_approvals").notNull().default(0),
  activeBusinessUsers: integer("active_business_users").notNull().default(0),
  isManualMode: boolean("is_manual_mode").notNull().default(true), // Switch between manual/automated stats
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
  updatedBy: text("updated_by").default("admin"), // Track who updated the stats
});

// City management and launch system
export const cities = pgTable("cities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  state: text("state"),
  isActive: boolean("is_active").default(false),
  isLaunched: boolean("is_launched").default(false),
  launchDate: timestamp("launch_date"),
  waitlistCount: integer("waitlist_count").default(0),
  businessCount: integer("business_count").default(0),
  addedBy: text("added_by").default("system"), // 'manual' or 'auto' or admin username
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// City waitlist signups
export const cityWaitlist = pgTable("city_waitlist", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  name: text("name"),
  city: text("city").notNull(),
  state: text("state"),
  isActive: boolean("is_active").default(true),
  hasBeenNotified: boolean("has_been_notified").default(false),
  notificationSentAt: timestamp("notification_sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBusinessSchema = createInsertSchema(businesses).omit({
  id: true,
  submittedAt: true,
  expiresAt: true,
  status: true,
  isJustOpened: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertWeeklyDigestSchema = createInsertSchema(weeklyDigests).omit({
  id: true,
  createdAt: true,
});

export const insertFeaturedAlertSchema = createInsertSchema(featuredAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertStatusTransitionSchema = createInsertSchema(statusTransitions).omit({
  id: true,
  createdAt: true,
});

export const insertPlatformStatsSchema = createInsertSchema(platformStats).omit({
  id: true,
  lastUpdated: true,
});

export const insertCitySchema = createInsertSchema(cities).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCityWaitlistSchema = createInsertSchema(cityWaitlist).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Business = typeof businesses.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertWeeklyDigest = z.infer<typeof insertWeeklyDigestSchema>;
export type WeeklyDigest = typeof weeklyDigests.$inferSelect;
export type InsertFeaturedAlert = z.infer<typeof insertFeaturedAlertSchema>;
export type FeaturedAlert = typeof featuredAlerts.$inferSelect;
export type InsertStatusTransition = z.infer<typeof insertStatusTransitionSchema>;
export type StatusTransition = typeof statusTransitions.$inferSelect;
export type InsertPlatformStats = z.infer<typeof insertPlatformStatsSchema>;
export type PlatformStats = typeof platformStats.$inferSelect;
export type InsertCity = z.infer<typeof insertCitySchema>;
export type City = typeof cities.$inferSelect;
export type InsertCityWaitlist = z.infer<typeof insertCityWaitlistSchema>;
export type CityWaitlist = typeof cityWaitlist.$inferSelect;
