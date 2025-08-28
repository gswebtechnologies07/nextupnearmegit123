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
  description: text("description"), // User's custom description (Tier 2+ only)
  genericDescription: text("generic_description"), // Auto-generated description for Free tier
  category: text("category").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  socialMedia: json("social_media").$type<{
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  }>(),
  openingDate: timestamp("opening_date"),
  status: text("status", { 
    enum: [
      // Core Lifecycle Statuses
      "draft",              // Business/event started form but hasn't submitted yet
      "pending",            // Submitted by user, waiting for admin verification (free listings)
      "under_review",       // Paid (Tier 3/Featured) listings: auto-published but flagged for review
      "approved",           // Verified and visible to public in search results
      "live",               // Alias for approved - actively visible
      "featured",           // Premium tier, prioritized placement, live immediately after payment
      "sponsored",          // Sponsored listing beyond Featured logic (category/city sponsor)
      
      // Special Visibility Statuses
      "recently_opened",    // Auto-applied for 30 days after opening date
      "open_today",         // Event/business opening date is today - special spotlight
      "coming_soon",        // Displayed before opening date, included in "Upcoming" searches
      "date_pending",       // Business hasn't confirmed exact date, has estimated timeframe
      
      // Problem / Flag Statuses
      "duplicate_suspected", // Flagged by system for possible duplicate (name + address match)
      "flagged",            // User-submitted report that listing info is inaccurate
      "rejected",           // Admin determined invalid (spam, duplicate, non-relevant)
      
      // End-of-Life Statuses
      "expired",            // Reached natural visibility end (varies by tier)
      "archived",           // Kept for SEO and history, visible but marked as archived
      "deleted"             // Fully removed from system by admin (spam/malicious)
    ] 
  }).notNull().default("pending"),
  listingType: text("listing_type", { enum: ["business", "event"] }).notNull().default("business"),
  tier: text("tier", { enum: ["free", "tier2", "tier3"] }).notNull().default("free"),
  eventDate: timestamp("event_date"), // For events only
  eventEndDate: timestamp("event_end_date"), // For multi-day events
  extendedVisibilityDays: integer("extended_visibility_days"), // Days of visibility post-opening/event (varies by tier)
  isFeatured: boolean("is_featured").notNull().default(false),
  isJustOpened: boolean("is_just_opened").notNull().default(false),
  isSponsored: boolean("is_sponsored").notNull().default(false),
  isVerified: boolean("is_verified").notNull().default(false),
  flagCount: integer("flag_count").notNull().default(0),
  flagReasons: json("flag_reasons").$type<string[]>(),
  images: json("images").$type<string[]>(),
  specialOffers: text("special_offers"),
  likeCount: integer("like_count").notNull().default(0),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  listDate: timestamp("list_date").notNull().defaultNow(), // Date when listing gets posted/goes live
  expiresAt: timestamp("expires_at"),
  lastStatusChange: timestamp("last_status_change").notNull().defaultNow(),
  statusHistory: json("status_history").$type<Array<{
    status: string;
    timestamp: Date;
    reason?: string;
    adminId?: string;
  }>>(),
  ownerName: text("owner_name"),
  ownerEmail: text("owner_email").notNull(),
  categoryFlagged: boolean("category_flagged").notNull().default(false), // New category needs admin approval
  adminNotes: text("admin_notes"), // Admin notes for category approval or other flags
  duplicateReportId: varchar("duplicate_report_id"), // Links to duplicate detection system
  automaticTransitions: boolean("automatic_transitions").notNull().default(true), // Allow auto status changes based on dates
  // Business Login & Dashboard Fields
  businessPassword: text("business_password"), // Hashed password for tier3 business login
  businessLoginCreated: boolean("business_login_created").notNull().default(false), // Whether login access was created
  lastLoginAt: timestamp("last_login_at"), // Track business login activity
  analytics: json("analytics").$type<{
    views: number;
    clicks: number;
    follows: number;
    forwards: number;
    notified: number;
  }>().default(sql`'{"views": 0, "clicks": 0, "follows": 0, "forwards": 0, "notified": 0}'`)
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const monthlyDigests = pgTable("monthly_digests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  city: text("city").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastSent: timestamp("last_sent"), // Track when last monthly digest was sent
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

// Duplicate prevention and flagging system
export const duplicateFlags = pgTable("duplicate_flags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  submissionId: varchar("submission_id").notNull(), // The new submission being flagged
  potentialDuplicateId: varchar("potential_duplicate_id"), // Existing business that might be duplicate
  flagType: text("flag_type", { 
    enum: ["duplicate_name", "duplicate_address", "duplicate_combination", "spam_prevention"] 
  }).notNull(),
  similarity: integer("similarity").notNull().default(0), // 0-100 similarity score
  reviewStatus: text("review_status", { 
    enum: ["pending", "approved_as_new", "merged", "deleted_as_duplicate", "spam"] 
  }).notNull().default("pending"),
  reviewedBy: text("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  submitterAction: text("submitter_action", {
    enum: ["claim_existing", "relocation", "expansion", "different_business", "no_action"]
  }),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Rate limiting for spam prevention
export const submissionRateLimit = pgTable("submission_rate_limit", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  identifier: text("identifier").notNull(), // IP address, email, or device fingerprint
  identifierType: text("identifier_type", { enum: ["ip", "email", "device"] }).notNull(),
  submissionCount: integer("submission_count").notNull().default(1),
  lastSubmission: timestamp("last_submission").notNull().defaultNow(),
  resetAt: timestamp("reset_at").notNull(), // When the counter resets (24 hours from first submission)
  isBlocked: boolean("is_blocked").notNull().default(false),
  blockedUntil: timestamp("blocked_until"),
});

export const platformStats = pgTable("platform_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalListings: integer("total_listings").notNull().default(0),
  totalCities: integer("total_cities").notNull().default(0),
  monthlySubscribers: integer("monthly_subscribers").notNull().default(0),
  featuredBusinesses: integer("featured_businesses").notNull().default(0),
  recentlyOpened: integer("recently_opened").notNull().default(0),
  pendingApprovals: integer("pending_approvals").notNull().default(0),
  activeBusinessUsers: integer("active_business_users").notNull().default(0),
  // Advertising page stats
  monthlyActiveUsers: text("monthly_active_users").default("2.3M+"),
  citiesCovered: text("cities_covered").default("156"),
  businessListings: text("business_listings").default("43K+"),
  monthlyPageViews: text("monthly_page_views").default("8.7M+"),
  // Individual manual mode fields for each statistic
  totalListingsIsManual: boolean("total_listings_is_manual").notNull().default(false),
  totalCitiesIsManual: boolean("total_cities_is_manual").notNull().default(false),
  monthlySubscribersIsManual: boolean("monthly_subscribers_is_manual").notNull().default(false),
  featuredBusinessesIsManual: boolean("featured_businesses_is_manual").notNull().default(false),
  recentlyOpenedIsManual: boolean("recently_opened_is_manual").notNull().default(false),
  activeBusinessUsersIsManual: boolean("active_business_users_is_manual").notNull().default(false),
  isManualMode: boolean("is_manual_mode").notNull().default(false), // Global fallback for legacy compatibility
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
  updatedBy: text("updated_by").default("admin"), // Track who updated the stats
});

// Category statistics management table
export const categoryStats = pgTable("category_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: text("category_id").notNull().unique(), // e.g., 'food-drink', 'retail', etc.
  categoryName: text("category_name").notNull(), // e.g., 'Food & Drink'
  listingCount: integer("listing_count").notNull().default(0),
  isManualMode: boolean("is_manual_mode").notNull().default(true), // Switch between manual/automated counts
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
  isPopular: boolean("is_popular").default(false), // Show on home page popular cities
  popularOrder: integer("popular_order").default(0), // Order in popular cities list
  launchDate: timestamp("launch_date"),
  waitlistCount: integer("waitlist_count").default(0),
  businessCount: integer("business_count").default(0),
  addedBy: text("added_by").default("system"), // 'manual' or 'auto' or admin username
  // New fields for organic city approval
  isApproved: boolean("is_approved").default(false), // Admin approval for city launch
  approvedBy: text("approved_by"), // Which admin approved it
  approvedAt: timestamp("approved_at"), // When it was approved
  submissionSource: text("submission_source").default("business_listing"), // "business_listing", "manual", "import"
  adminNotes: text("admin_notes"), // Admin notes about the city
  hasCustomSEO: boolean("has_custom_seo").default(false), // Whether custom SEO has been generated
  seoGeneratedAt: timestamp("seo_generated_at"), // When SEO was last generated
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Categories table for managing business categories and subcategories
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(), // Main category (e.g., "Food & Drink")
  subcategory: text("subcategory").notNull(), // Subcategory (e.g., "Italian Restaurant")
  slug: text("slug").notNull(), // URL-friendly version (e.g., "italian-restaurant")
  isActive: boolean("is_active").default(true),
  isPopular: boolean("is_popular").default(false), // Show on homepage
  popularOrder: integer("popular_order").default(0),
  businessCount: integer("business_count").default(0), // Count of businesses in this category
  icon: text("icon").default("🏢"), // Emoji icon for display
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Static content management table for footer and site-wide content
export const staticContent = pgTable("static_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  section: text("section").notNull(), // 'company', 'social', 'legal', 'newsletter', 'newsletter_stats'
  key: text("key").notNull(), // 'company_name', 'address', 'phone', 'facebook_url', 'use_live_data', 'subscriber_count', etc.
  value: text("value").notNull(), // The actual content/URL
  displayOrder: integer("display_order").default(0), // For ordering items within sections
  isActive: boolean("is_active").default(true),
  updatedBy: text("updated_by").default("admin"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Composite unique constraint to allow multiple keys per section
  sectionKeyUnique: sql`UNIQUE (section, key)`
}));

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

// Email tracking and management system
export const emailLogs = pgTable("email_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emailType: text("email_type").notNull(), // 'business_approval', 'weekly_digest', 'admin_notification', etc.
  recipientEmail: text("recipient_email").notNull(),
  recipientName: text("recipient_name"),
  subject: text("subject").notNull(),
  status: text("status", { 
    enum: ["pending", "sent", "failed", "bounced", "opened", "clicked"] 
  }).notNull().default("pending"),
  businessId: varchar("business_id"), // Optional - if email relates to a business
  sentAt: timestamp("sent_at"),
  openedAt: timestamp("opened_at"),
  clickedAt: timestamp("clicked_at"),
  errorMessage: text("error_message"), // If failed
  templateUsed: text("template_used"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Alert configuration system
export const alertConfigs = pgTable("alert_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  alertType: text("alert_type").notNull().unique(), // 'new_business_submission', 'payment_received', etc.
  isEnabled: boolean("is_enabled").default(true),
  adminEmails: json("admin_emails").$type<string[]>().default([]), // Array of admin emails to notify
  emailTemplate: text("email_template"),
  slackWebhookUrl: text("slack_webhook_url"), // Optional Slack integration
  cooldownMinutes: integer("cooldown_minutes").default(0), // Prevent spam - min time between alerts
  lastTriggeredAt: timestamp("last_triggered_at"),
  triggerCount: integer("trigger_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Email settings configuration table
export const emailSettings = pgTable("email_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromEmail: text("from_email").notNull().default("contact@nextupnearme.com"),
  inboundEmail: text("inbound_email").notNull().default("contact@nextupnearme.com"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Inbound emails table for inbox functionality
export const inboundEmails = pgTable("inbound_emails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: text("message_id").unique(),
  fromEmail: text("from_email").notNull(),
  fromName: text("from_name"),
  toEmail: text("to_email").notNull(),
  subject: text("subject").notNull(),
  textContent: text("text_content"),
  htmlContent: text("html_content"),
  attachments: text("attachments").array(),
  isRead: boolean("is_read").default(false),
  isReplied: boolean("is_replied").default(false),
  priority: text("priority").default("normal"), // normal, high, urgent
  tags: text("tags").array(),
  receivedAt: timestamp("received_at").defaultNow(),
  readAt: timestamp("read_at"),
  repliedAt: timestamp("replied_at"),
});

export type InboundEmail = typeof inboundEmails.$inferSelect;
export type InsertInboundEmail = typeof inboundEmails.$inferInsert;

// Email template management
export const emailTemplates = pgTable("email_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateKey: text("template_key").notNull().unique(), // 'business_approval', 'welcome_email', etc.
  templateName: text("template_name").notNull(),
  subject: text("subject").notNull(),
  htmlContent: text("html_content").notNull(),
  textContent: text("text_content"),
  variables: json("variables").$type<string[]>().default([]), // Available template variables
  category: text("category").notNull(), // 'business', 'admin', 'marketing', 'system'
  isActive: boolean("is_active").default(true),
  lastUsedAt: timestamp("last_used_at"),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by"), // Admin who created the template
});

// Role-based admin accounts system
export const adminAccounts = pgTable("admin_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").unique().notNull(),
  email: text("email").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { 
    enum: [
      "super_admin",        // Full access (you) - all permissions
      "content_moderator",  // Junior Admin A - listing reviews & approvals
      "business_support",   // Junior Admin B - customer support & communications
      "revenue_manager"     // Junior Admin C - revenue, sponsorships, reporting
    ]
  }).notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  isActive: boolean("is_active").default(true),
  permissions: json("permissions").$type<{
    // Content Management
    canApproveListings?: boolean;
    canRejectListings?: boolean;
    canFlagListings?: boolean;
    canManageCategories?: boolean;
    canManageDuplicates?: boolean;
    
    // Business Support
    canViewBusinessAccounts?: boolean;
    canUpdateBusinessInfo?: boolean;
    canManageNotifications?: boolean;
    canHandleSupport?: boolean;
    canManageCityWaitlists?: boolean;
    
    // Revenue & Sponsorship
    canViewRevenue?: boolean;
    canManageFeaturedSlots?: boolean;
    canManageSponsorship?: boolean;
    canAccessReports?: boolean;
    canManagePayments?: boolean;
    
    // Super Admin Only
    canManageAdmins?: boolean;
    canManageGlobalSettings?: boolean;
    canAccessSystemSettings?: boolean;
    canManageBranding?: boolean;
    canViewTechnicalLogs?: boolean;
  }>(),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by"), // ID of admin who created this account
});

// About page statistics configuration
export const aboutPageStats = pgTable("about_page_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalListings: integer("total_listings").notNull().default(0),
  totalCities: integer("total_cities").notNull().default(0),
  weeklySubscribers: integer("weekly_subscribers").notNull().default(0),
  eventsThisMonth: integer("events_this_month").notNull().default(0),
  useLiveData: boolean("use_live_data").notNull().default(true),
  isVisible: boolean("is_visible").notNull().default(true),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
  updatedBy: varchar("updated_by"), // Admin who last updated
});

// Customer and business testimonials/success stories
export const testimonials = pgTable("testimonials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email"),
  businessId: varchar("business_id"), // FK to businesses table
  businessName: text("business_name"), // Fallback for businesses not in our system
  city: text("city"),
  story: text("story").notNull(),
  rating: integer("rating").notNull().default(5),
  userType: text("user_type", { enum: ["customer", "business"] }).notNull().default("customer"),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  canContact: boolean("can_contact").notNull().default(false),
  isDisplayed: boolean("is_displayed").notNull().default(false), // Whether to show on homepage
  displayOrder: integer("display_order"), // For ordering testimonials
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  approvedAt: timestamp("approved_at"),
  approvedBy: varchar("approved_by"), // Admin who approved
});

// Business spotlight for monthly newsletters
export const businessSpotlights = pgTable("business_spotlights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id"), // Reference to the actual business if auto-generated
  businessName: text("business_name").notNull(),
  location: text("location").notNull(), // Full address or just city/state
  businessDescription: text("business_description").notNull(), // General info about the business
  ownerName: text("owner_name"), // Name of the business owner
  qaContent: text("qa_content"), // Q&A responses from business owner (optional for auto-generated)
  photoUrl: text("photo_url"), // URL to the spotlight photo
  photoAltText: text("photo_alt_text"), // Alt text for accessibility
  isActive: boolean("is_active").notNull().default(true), // Whether to include in newsletters
  isAutoGenerated: boolean("is_auto_generated").notNull().default(false), // Whether this was auto-generated from business listing
  monthYear: text("month_year").notNull(), // Format: "January 2025" - which month this spotlight is for
  displayOrder: integer("display_order").default(0), // For ordering if multiple spotlights
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdBy: varchar("created_by").default("admin"), // Admin who created this
});

// Spotlight city settings - manages which city to feature each month
export const spotlightCitySettings = pgTable("spotlight_city_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  monthYear: text("month_year").notNull().unique(), // Format: "January 2025"
  targetCity: text("target_city").notNull(), // City to pick businesses from
  targetState: text("target_state"), // State for the city
  isActive: boolean("is_active").notNull().default(true),
  autoGenerationEnabled: boolean("auto_generation_enabled").notNull().default(true), // Whether to auto-generate spotlight
  lastGeneratedAt: timestamp("last_generated_at"), // When spotlight was last auto-generated
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdBy: varchar("created_by").default("admin"),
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

export const insertMonthlyDigestSchema = createInsertSchema(monthlyDigests).omit({
  id: true,
  createdAt: true,
  lastSent: true,
});

export const insertFeaturedAlertSchema = createInsertSchema(featuredAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertDuplicateFlagSchema = createInsertSchema(duplicateFlags).omit({
  id: true,
  createdAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export const insertStaticContentSchema = createInsertSchema(staticContent).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type StaticContent = typeof staticContent.$inferSelect;
export type InsertStaticContent = z.infer<typeof insertStaticContentSchema>;

export const insertBusinessSpotlightSchema = createInsertSchema(businessSpotlights).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type BusinessSpotlight = typeof businessSpotlights.$inferSelect;
export type InsertBusinessSpotlight = z.infer<typeof insertBusinessSpotlightSchema>;

export const insertSpotlightCitySettingsSchema = createInsertSchema(spotlightCitySettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type SpotlightCitySettings = typeof spotlightCitySettings.$inferSelect;
export type InsertSpotlightCitySettings = z.infer<typeof insertSpotlightCitySettingsSchema>;

export const insertAboutPageStatsSchema = createInsertSchema(aboutPageStats).omit({
  id: true,
  lastUpdated: true,
});

export type AboutPageStats = typeof aboutPageStats.$inferSelect;
export type InsertAboutPageStats = z.infer<typeof insertAboutPageStatsSchema>;

export const insertSubmissionRateLimitSchema = createInsertSchema(submissionRateLimit).omit({
  id: true,
  lastSubmission: true,
  resetAt: true,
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

export const insertEmailLogSchema = createInsertSchema(emailLogs).omit({
  id: true,
  createdAt: true,
});

export const insertAlertConfigSchema = createInsertSchema(alertConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastTriggeredAt: true,
});

export const insertEmailSettingsSchema = createInsertSchema(emailSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmailTemplateSchema = createInsertSchema(emailTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastUsedAt: true,
});

export const insertAdminAccountSchema = createInsertSchema(adminAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLoginAt: true,
});

export const insertTestimonialSchema = createInsertSchema(testimonials).omit({
  id: true,
  submittedAt: true,
  approvedAt: true,
  approvedBy: true,
  status: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Business = typeof businesses.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertMonthlyDigest = z.infer<typeof insertMonthlyDigestSchema>;
export type MonthlyDigest = typeof monthlyDigests.$inferSelect;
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
export type InsertDuplicateFlag = z.infer<typeof insertDuplicateFlagSchema>;
export type DuplicateFlag = typeof duplicateFlags.$inferSelect;
export type InsertSubmissionRateLimit = z.infer<typeof insertSubmissionRateLimitSchema>;
export type SubmissionRateLimit = typeof submissionRateLimit.$inferSelect;
export type InsertEmailLog = z.infer<typeof insertEmailLogSchema>;
export type EmailLog = typeof emailLogs.$inferSelect;
export type InsertAlertConfig = z.infer<typeof insertAlertConfigSchema>;
export type AlertConfig = typeof alertConfigs.$inferSelect;
export type InsertEmailSettings = z.infer<typeof insertEmailSettingsSchema>;
export type EmailSettings = typeof emailSettings.$inferSelect;
export type InsertEmailTemplate = z.infer<typeof insertEmailTemplateSchema>;
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertAdminAccount = z.infer<typeof insertAdminAccountSchema>;
export type AdminAccount = typeof adminAccounts.$inferSelect;
export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type Testimonial = typeof testimonials.$inferSelect;

export const insertCategoryStatsSchema = createInsertSchema(categoryStats).omit({
  id: true,
  lastUpdated: true,
});

export type InsertCategoryStats = z.infer<typeof insertCategoryStatsSchema>;
export type CategoryStats = typeof categoryStats.$inferSelect;

// Payment Intents table for tracking Stripe payments and revenue
export const paymentIntents = pgTable("payment_intents", {
  id: varchar("id").primaryKey(), // Stripe payment intent ID
  businessId: varchar("business_id").references(() => businesses.id),
  amount: integer("amount").notNull(), // Amount in cents
  status: text("status", { 
    enum: ["requires_payment_method", "requires_confirmation", "requires_action", "processing", "requires_capture", "canceled", "succeeded"] 
  }).notNull(),
  tier: text("tier", { enum: ["tier2", "tier3"] }),
  created: integer("created").notNull(), // Unix timestamp
  description: text("description"),
  metadata: text("metadata"), // JSON string of additional data
});

export const insertPaymentIntentSchema = createInsertSchema(paymentIntents);
export type PaymentIntent = typeof paymentIntents.$inferSelect;
export type InsertPaymentIntent = z.infer<typeof insertPaymentIntentSchema>;

// Pricing Configuration table for managing tier pricing
export const pricingConfig = pgTable("pricing_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tier: text("tier", { enum: ["tier2", "tier3"] }).notNull().unique(),
  name: text("name").notNull(), // "Enhanced" or "Featured"
  price: integer("price").notNull(), // Price in cents
  description: text("description"),
  features: json("features").$type<string[]>(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const insertPricingConfigSchema = createInsertSchema(pricingConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type PricingConfig = typeof pricingConfig.$inferSelect;
export type InsertPricingConfig = z.infer<typeof insertPricingConfigSchema>;

// Business Accounts table for Featured tier dashboard access
export const businessAccounts = pgTable("business_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  email: varchar("email").notNull(),
  passwordHash: varchar("password_hash").notNull(),
  isFirstLogin: boolean("is_first_login").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  lastLoginAt: timestamp("last_login_at"),
});

export const insertBusinessAccountSchema = createInsertSchema(businessAccounts).omit({
  id: true,
  createdAt: true,
});

export type BusinessAccount = typeof businessAccounts.$inferSelect;
export type InsertBusinessAccount = z.infer<typeof insertBusinessAccountSchema>;

// Authentication tokens table for secure business login sessions
export const authTokens = pgTable("auth_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  token: varchar("token").notNull().unique(),
  type: text("type", { enum: ["login", "auto_login", "password_reset"] }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertAuthTokenSchema = createInsertSchema(authTokens).omit({
  id: true,
  createdAt: true,
});

export type AuthToken = typeof authTokens.$inferSelect;
export type InsertAuthToken = z.infer<typeof insertAuthTokenSchema>;
