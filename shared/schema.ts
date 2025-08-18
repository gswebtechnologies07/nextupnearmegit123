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
      "pending",            // Submitted, awaiting admin approval
      "active_free",        // Approved free listing
      "active_featured",    // Paid featured listing (Tier 3)
      "active_basic",       // Paid basic upgrade (Tier 2) 
      "active_sponsored",   // Sponsored/extended visibility
      "under_review",       // Featured auto-published but needs verification
      "flagged",           // Reported by users for review
      "recently_opened",   // Passed opening date, within 30 days
      "archived",          // Expired but kept for SEO
      "expired",           // Past expiration date
      "rejected"           // Failed admin review
    ] 
  }).notNull().default("pending"),
  listingType: text("listing_type").notNull().default("business"), // business, event
  tier: text("tier", { enum: ["free", "tier2", "tier3"] }).notNull().default("free"),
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
