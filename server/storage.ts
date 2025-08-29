import { 
  type User, 
  type InsertUser, 
  type Business, 
  type InsertBusiness, 
  type Notification, 
  type InsertNotification, 
  type MonthlyDigest, 
  type InsertMonthlyDigest,
  type FeaturedAlert,
  type InsertFeaturedAlert,
  type StatusTransition,
  type InsertStatusTransition,
  type PlatformStats,
  type InsertPlatformStats,
  type City,
  type InsertCity,
  type CityWaitlist,
  type InsertCityWaitlist,
  type AdminAccount,
  type InsertAdminAccount,
  type CategoryStats,
  type InsertCategoryStats,
  type EmailSettings,
  type InsertEmailSettings,
  type InboundEmail,
  type InsertInboundEmail,
  type AboutPageStats,
  type InsertAboutPageStats,
  type Category,
  type PricingConfig,
  type BusinessSpotlight,
  type InsertBusinessSpotlight,
  type SpotlightCitySettings,
  type InsertSpotlightCitySettings
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, count, sql, and, ilike } from "drizzle-orm";
import {
  businesses,
  notifications,
  monthlyDigests,
  featuredAlerts,
  statusTransitions,
  platformStats,
  cities,
  cityWaitlist,
  adminAccounts,
  categories,
  categoryStats,
  users,
  paymentIntents,
  pricingConfig,
  emailSettings,
  inboundEmails,
  aboutPageStats
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Businesses
  getBusiness(id: string): Promise<Business | undefined>;
  getBusinesses(filters?: {
    city?: string;
    category?: string;
    status?: string;
    isFeatured?: boolean;
    isJustOpened?: boolean;
    limit?: number;
    sortBy?: string; // "recent", "featured", "soonest", etc.
  }): Promise<Business[]>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: string, updates: Partial<Business>): Promise<Business | undefined>;
  deleteBusiness(id: string): Promise<boolean>;
  updateBusinessStatus(id: string, newStatus: string, reason?: string, triggeredBy?: string): Promise<Business | undefined>;
  updateBusinessTier(id: string, tier: 'free' | 'tier2' | 'tier3'): Promise<Business | undefined>;
  flagBusiness(id: string, reason: string): Promise<Business | undefined>;
  
  // Business Login & Dashboard
  createBusinessLogin(businessId: string, password?: string): Promise<{ email: string; password: string } | boolean>;
  getBusinessLoginByBusinessId(businessId: string): Promise<{ email: string; password: string; token: string; lastLogin: Date | null } | undefined>;
  authenticateBusiness(email: string, password: string): Promise<{ business: Business; token: string } | null>;
  getBusinessByEmail(email: string): Promise<Business | undefined>;
  getBusinessByToken(token: string): Promise<Business | undefined>;
  getAllBusinesses(): Promise<Business[]>;
  storePasswordResetToken(businessId: string, token: string, expiry: Date): Promise<void>;
  getBusinessDashboard(businessId: string): Promise<{
    business: Business;
    analytics: { views: number; clicks: number; follows: number; weeklyGrowth: number };
    notifications: Array<{ id: string; type: string; message: string; date: string }>;
  } | undefined>;
  updateBusinessAnalytics(businessId: string, analytics: { views?: number; clicks?: number; follows?: number }): Promise<Business | undefined>;
  uploadBusinessPhotos(businessId: string, imageUrls: string[]): Promise<Business | undefined>;

  // Admin Business Account Management
  getAllBusinessAccounts(): Promise<Array<{
    id: string;
    name: string;
    email: string;
    tier: string;
    status: string;
    city: string;
    state: string;
    category: string;
    submittedAt: string;
    openingDate: string | null;
    hasLoginAccess: boolean;
    loginCredentials?: {
      email: string;
      password: string;
      lastLogin: string | null;
    };
    phone?: string;
    website?: string;
    flagCount: number;
    views: number;
    clicks: number;
  }>>;
  removeBusinessLogin(businessId: string): Promise<boolean>;
  resetBusinessPassword(businessId: string, newPassword: string): Promise<boolean>;
  updateBusinessAccount(businessId: string, updateData: any): Promise<Business | undefined>;
  
  // Lifecycle Management
  processLifecycleUpdates(): Promise<number>; // Returns number of businesses updated
  checkOpeningDates(): Promise<Business[]>; // Check for businesses opening today
  checkExpirationDates(): Promise<Business[]>; // Check for businesses/events to archive
  extendVisibility(id: string, additionalDays: number): Promise<Business | undefined>; // Tier 3 upgrade
  
  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByBusiness(businessId: string): Promise<Notification[]>;
  getNotificationsByEmail(email: string): Promise<Notification[]>;
  deleteNotification(id: string): Promise<boolean>;
  
  // Payment Methods
  updateBusinessTier(businessId: string, tier: 'tier2' | 'tier3'): Promise<Business | undefined>;
  updatePaymentIntentStatus(paymentIntentId: string, status: string, businessName?: string): Promise<void>;
  createPaymentIntent(businessId: string, amount: number, tier: string): Promise<{ id: string; client_secret: string }>;
  upgradeBusiness(businessId: string, tier: 'tier2' | 'tier3'): Promise<Business | undefined>;
  
  // Monthly Digests
  createMonthlyDigest(digest: InsertMonthlyDigest): Promise<MonthlyDigest>;
  getMonthlyDigestsByCity(city: string): Promise<MonthlyDigest[]>;
  getMonthlyDigestByEmail(email: string, city: string): Promise<MonthlyDigest | undefined>;
  getMonthlyDigestByEmailAndCity(email: string, city: string): Promise<MonthlyDigest | undefined>;
  getMonthlyDigests(): Promise<MonthlyDigest[]>;
  
  // Featured Alerts
  createFeaturedAlert(alert: InsertFeaturedAlert): Promise<FeaturedAlert>;
  getFeaturedAlerts(): Promise<FeaturedAlert[]>;
  getFeaturedAlertsByCategory(category: string): Promise<FeaturedAlert[]>;
  notifyFeaturedSpotAvailable(category: string): Promise<number>;
  
  // Status Transitions
  createStatusTransition(transition: InsertStatusTransition): Promise<StatusTransition>;
  getStatusTransitionsByBusiness(businessId: string): Promise<StatusTransition[]>;
  
  // Platform Statistics
  getPlatformStats(): Promise<PlatformStats | undefined>;
  updatePlatformStats(stats: Partial<InsertPlatformStats>): Promise<PlatformStats>;
  generateAutomatedStats(): Promise<PlatformStats>;
  
  // City Management
  getCities(): Promise<City[]>;
  getCity(id: string): Promise<City | undefined>;
  getCityByName(name: string, state?: string): Promise<City | undefined>;
  createCity(city: InsertCity): Promise<City>;
  updateCity(id: string, updates: Partial<InsertCity>): Promise<City | undefined>;
  
  // Category Statistics Management
  getCategoryStats(): Promise<CategoryStats[]>;
  getCategoryStatsById(id: string): Promise<CategoryStats | undefined>;
  createCategoryStats(data: InsertCategoryStats): Promise<CategoryStats>;
  updateCategoryStats(id: string, data: Partial<InsertCategoryStats>): Promise<CategoryStats>;
  deleteCategoryStats(id: string): Promise<void>;
  launchCity(id: string): Promise<{ city: City; emailsSent: number }>;
  getPopularCities(): Promise<City[]>;
  
  // City Waitlist
  createCityWaitlistEntry(entry: InsertCityWaitlist): Promise<CityWaitlist>;
  getCityWaitlistByCity(cityName: string): Promise<CityWaitlist[]>;
  getCityWaitlistByEmail(email: string, cityName: string): Promise<CityWaitlist | undefined>;
  notifyCityWaitlist(cityName: string): Promise<number>;
  
  // Admin Accounts
  createAdminAccount(admin: InsertAdminAccount): Promise<AdminAccount>;
  getAdminAccount(id: string): Promise<AdminAccount | undefined>;
  getAdminAccountByUsername(username: string): Promise<AdminAccount | undefined>;
  getAdminAccountByEmail(email: string): Promise<AdminAccount | undefined>;
  updateAdminAccount(id: string, updates: Partial<AdminAccount>): Promise<AdminAccount | undefined>;
  deactivateAdminAccount(id: string): Promise<boolean>;
  getAllAdminAccounts(): Promise<AdminAccount[]>;
  getAdminAccounts(): Promise<AdminAccount[]>;
  
  // Categories
  getAllCategories(): Promise<Category[]>;
  
  // Advertising Stats
  getAdvertisingStats(): Promise<Array<{ key: string; label: string; value: string }>>;
  updateAdvertisingStat(key: string, value: string): Promise<{ key: string; label: string; value: string }>;

  // Pricing Configuration
  getPricingConfig(): Promise<PricingConfig[]>;
  getTierPrice(tier: 'tier2' | 'tier3'): Promise<number>;
  
  // Email Settings
  getEmailSettings(): Promise<EmailSettings>;
  updateEmailSettings(settings: Partial<EmailSettings>): Promise<EmailSettings>;
  
  // About Page Statistics
  getAboutPageStats(): Promise<AboutPageStats | null>;
  updateAboutPageStats(stats: Partial<InsertAboutPageStats>, updatedBy?: string): Promise<AboutPageStats>;
  getLiveAboutPageStats(): Promise<Partial<AboutPageStats>>;

  // Business Spotlights
  getBusinessSpotlights(): Promise<BusinessSpotlight[]>;
  getBusinessSpotlight(id: string): Promise<BusinessSpotlight | undefined>;
  getActiveBusinessSpotlight(monthYear?: string): Promise<BusinessSpotlight | undefined>;
  createBusinessSpotlight(spotlight: InsertBusinessSpotlight): Promise<BusinessSpotlight>;
  updateBusinessSpotlight(id: string, updates: Partial<BusinessSpotlight>): Promise<BusinessSpotlight | undefined>;
  deleteBusinessSpotlight(id: string): Promise<boolean>;
  generateAutoSpotlight(monthYear: string): Promise<BusinessSpotlight | null>;

  // Spotlight City Settings
  getSpotlightCitySettings(): Promise<SpotlightCitySettings[]>;
  getSpotlightCitySettingsByMonth(monthYear: string): Promise<SpotlightCitySettings | undefined>;
  createSpotlightCitySettings(settings: InsertSpotlightCitySettings): Promise<SpotlightCitySettings>;
  updateSpotlightCitySettings(id: string, updates: Partial<SpotlightCitySettings>): Promise<SpotlightCitySettings | undefined>;
  deleteSpotlightCitySettings(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private businesses: Map<string, Business>;
  private notifications: Map<string, Notification>;
  private monthlyDigests: Map<string, MonthlyDigest>;
  private featuredAlerts: Map<string, FeaturedAlert>;
  private statusTransitions: Map<string, StatusTransition>;
  private platformStats: PlatformStats | null;
  private cities: Map<string, City>;
  private cityWaitlist: Map<string, CityWaitlist>;
  private adminAccounts: Map<string, AdminAccount>;
  private businessLogins: Map<string, {
    businessId: string;
    email: string;
    password: string;
    token: string;
    createdAt: Date;
    lastLogin: Date | null;
  }>;
  private passwordResetTokens: Map<string, {
    businessId: string;
    token: string;
    expiry: Date;
  }>;
  private businessSpotlights: Map<string, BusinessSpotlight>;
  private spotlightCitySettings: Map<string, SpotlightCitySettings>;

  constructor() {
    this.users = new Map();
    this.businesses = new Map();
    this.notifications = new Map();
    this.monthlyDigests = new Map();
    this.featuredAlerts = new Map();
    this.statusTransitions = new Map();
    this.platformStats = null;
    this.cities = new Map();
    this.cityWaitlist = new Map();
    this.adminAccounts = new Map();
    this.businessLogins = new Map();
    this.passwordResetTokens = new Map();
    this.businessSpotlights = new Map();
    this.spotlightCitySettings = new Map();
    
    // Initialize platform stats and sample cities
    this.initPlatformStats();
    this.initSampleCities();
    
    // Add sample data for demo
    this.initSampleData();
    this.initSampleLoginData();
  }

  private initSampleLoginData() {
    // Add demo login for Joe's Pizza (matches ownerEmail in business record)
    this.businessLogins.set("1", {
      businessId: "1",
      email: "joe@joespizza.com",
      password: "business123",
      token: this.generateToken(),
      createdAt: new Date(),
      lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
    });

    // Add demo login for Sweat Society (matches ownerEmail in business record)
    this.businessLogins.set("2", {
      businessId: "2",
      email: "sarah@sweatsociety.com", 
      password: "business123",
      token: this.generateToken(),
      createdAt: new Date(),
      lastLogin: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
    });

    // Add demo login for Brew & Bites Café (matches ownerEmail in business record)
    this.businessLogins.set("3", {
      businessId: "3",
      email: "mike@brewandbites.com",
      password: "business123",
      token: this.generateToken(),
      createdAt: new Date(),
      lastLogin: new Date(Date.now() - 6 * 60 * 60 * 1000) // 6 hours ago
    });
  }

  private generateToken(): string {
    return `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initSampleData() {
    const now = new Date();
    const futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
    const pastDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
    const recentlyOpened = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000); // 3 days ago
    
    // Create different listDate values for testing enhanced sorting
    const listDate1 = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000); // 1 day ago
    const listDate2 = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 days ago  
    const listDate3 = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000); // 4 days ago
    const listDate4 = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000); // 5 days ago
    
    // Featured businesses (should always appear first regardless of sort)
    this.businesses.set("1", {
      id: "1",
      name: "Joe's Pizza",
      description: "Authentic wood-fired pizza with locally sourced ingredients",
      genericDescription: "Restaurant serving pizza and Italian cuisine",
      category: "Restaurant",
      address: "123 Main Street",
      city: "Atlanta",
      state: "GA",
      zipCode: "30301",
      phone: "(404) 555-0123",
      email: "info@joespizza.com",
      website: "https://joespizza.com",
      socialMedia: {
        facebook: "https://facebook.com/joespizza",
        instagram: "https://instagram.com/joespizza"
      },
      openingDate: futureDate,
      status: "approved",
      listingType: "business",
      tier: "tier3",
      isFeatured: true, // FEATURED - should appear first
      isJustOpened: false,
      isSponsored: false,
      isVerified: true,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      images: [
        "/images/joespizza1.jpg",
        "/images/joespizza2.jpg",
        "/images/joespizza3.jpg"
      ],
      specialOffers: "Grand opening special: 20% off all pizzas",
      submittedAt: listDate3, // Older submission
      listDate: listDate1, // Most recent list date (should be top featured)
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Joe Smith",
      ownerEmail: "joe@joespizza.com",
      categoryFlagged: false,
      automaticTransitions: true,
      businessPassword: "hashed_business123",
      businessLoginCreated: true,
      lastLoginAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
      analytics: {
        views: 1247,
        clicks: 89,
        follows: 23,
        forwards: 45,
        notified: 12
      },
      extendedVisibilityDays: 30
    });

    this.businesses.set("2", {
      id: "2",
      name: "Sweat Society",
      description: "Modern fitness studio with state-of-the-art equipment",
      category: "Fitness",
      address: "456 Oak Avenue",
      city: "Atlanta",
      state: "GA",
      zipCode: "30302",
      phone: "(404) 555-0124",
      email: "hello@sweatsociety.com",
      website: "https://sweatsociety.com",
      openingDate: futureDate,
      status: "approved",
      listingType: "business",
      tier: "tier3",
      isFeatured: true, // FEATURED - should appear at top
      isJustOpened: false,
      images: [],
      specialOffers: "First month free for early members",
      submittedAt: listDate2,
      listDate: listDate2, // Older list date than Joe's Pizza (should be 2nd featured)
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Sarah Johnson",
      ownerEmail: "sarah@sweatsociety.com",
      businessPassword: "hashed_business123",
      businessLoginCreated: true,
      lastLoginAt: new Date(now.getTime() - 4 * 60 * 60 * 1000), // 4 hours ago
      isSponsored: false,
      isVerified: true,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      categoryFlagged: false,
      automaticTransitions: true,
      analytics: {
        views: 892,
        clicks: 67,
        follows: 18,
        forwards: 28,
        notified: 8
      },
      extendedVisibilityDays: 30
    });

    this.businesses.set("3", {
      id: "3",
      name: "Brew & Bites Café",
      description: "Specialty coffee and fresh pastries in a cozy atmosphere",
      category: "Coffee Shop",
      address: "789 Pine Street",
      city: "Atlanta",
      state: "GA",
      zipCode: "30303",
      phone: "(404) 555-0125",
      email: "info@brewandbites.com",
      website: "https://brewandbites.com",
      openingDate: futureDate,
      status: "approved",
      listingType: "business",
      tier: "tier3",
      isFeatured: true,
      isJustOpened: false,
      images: [],
      specialOffers: "Free pastry with any coffee purchase on opening week",
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Mike Chen",
      ownerEmail: "mike@brewandbites.com",
      businessPassword: "hashed_business123",
      businessLoginCreated: true,
      lastLoginAt: new Date(now.getTime() - 6 * 60 * 60 * 1000) // 6 hours ago
    });

    // Recently opened businesses
    // Non-featured business - should appear after featured businesses, sorted by listDate
    this.businesses.set("4", {
      id: "4",
      name: "Sweet Roots Café",
      description: null, // Free tier - no description
      genericDescription: "Restaurant serving healthy meals and fresh ingredients",
      category: "Restaurant",
      address: "321 Elm Street",
      city: "Atlanta",
      state: "GA",
      zipCode: "30304",
      phone: null, // Free tier - no contact info
      email: null, // Free tier - no contact info
      website: null, // Free tier - no contact info
      openingDate: pastDate,
      status: "approved",
      listingType: "business",
      tier: "free",
      isFeatured: false, // NOT FEATURED - should appear after featured businesses
      isJustOpened: true,
      isSponsored: false,
      isVerified: false,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: pastDate,
      images: [],
      specialOffers: null, // Free tier - no special offers
      submittedAt: new Date(pastDate.getTime() - 7 * 24 * 60 * 60 * 1000),
      listDate: listDate3, // Should be 2nd non-featured (older list date than business 3)
      expiresAt: new Date(pastDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Lisa Wong",
      ownerEmail: "lisa@sweetroots.com",
      categoryFlagged: false,
      automaticTransitions: true,
      extendedVisibilityDays: 60
    });

    this.businesses.set("5", {
      id: "5",
      name: "The Vinyl Lounge",
      description: "Record store and listening lounge for music enthusiasts",
      category: "Entertainment",
      address: "654 Music Row",
      city: "Atlanta",
      state: "GA",
      zipCode: "30305",
      phone: "(404) 555-0127",
      email: "info@vinyllounge.com",
      website: "https://vinyllounge.com",
      openingDate: pastDate,
      status: "approved",
      listingType: "business",
      tier: "tier2",
      isFeatured: false,
      isJustOpened: true,
      images: [],
      specialOffers: "Opening week: 10% off all vinyl",
      submittedAt: new Date(pastDate.getTime() - 5 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(pastDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Dave Martinez",
      ownerEmail: "dave@vinyllounge.com"
    });

    // Add Tier 2 business example
    this.businesses.set("6", {
      id: "6",
      name: "Urban Yoga Studio",
      description: "Modern yoga studio offering classes for all levels with experienced instructors",
      category: "Fitness",
      address: "987 Wellness Way",
      city: "Atlanta",
      state: "GA",
      zipCode: "30306",
      phone: "(404) 555-0128",
      email: "hello@urbanyoga.com",
      website: "https://urbanyoga.com",
      openingDate: futureDate,
      status: "approved",
      listingType: "business",
      tier: "tier2",
      isFeatured: false,
      isJustOpened: false,
      images: [],
      specialOffers: "First class free for new students",
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Maya Patel",
      ownerEmail: "maya@urbanyoga.com"
    });

    // Comprehensive status examples
    this.businesses.set("20", {
      id: "20",
      name: "Draft Coffee Shop",
      description: "Modern coffee shop with artisanal blends",
      category: "Coffee Shop",
      address: "555 Main St",
      city: "Atlanta",
      state: "GA", 
      zipCode: "30301",
      phone: "(404) 555-0301",
      email: "info@draftcoffee.com",
      website: null,
      openingDate: futureDate,
      status: "draft",
      listingType: "business",
      tier: "free",
      isFeatured: false,
      isJustOpened: false,
      isSponsored: false,
      isVerified: false,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      images: [],
      specialOffers: null,
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Mary Williams",
      ownerEmail: "mary@draftcoffee.com",
      extendedVisibilityDays: 30
    });

    // Add businesses with new lifecycle statuses
    this.businesses.set("30", {
      id: "30",
      name: "Today's Grand Opening Cafe",
      description: "Coffee shop opening today with grand opening specials",
      category: "Coffee Shop",
      address: "123 Opening Ave",
      city: "Atlanta",
      state: "GA",
      zipCode: "30301",
      phone: "(404) 555-0330",
      email: "info@todaysopening.com",
      website: "https://todaysopening.com",
      openingDate: now,
      status: "open_today",
      listingType: "business",
      tier: "tier2",
      isFeatured: false,
      isJustOpened: true,
      isSponsored: false,
      isVerified: true,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      images: [],
      specialOffers: "Grand opening 20% off all drinks",
      submittedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Sarah Johnson",
      ownerEmail: "sarah@todaysopening.com",
      extendedVisibilityDays: 30
    });

    this.businesses.set("31", {
      id: "31",
      name: "Extended Visibility Gym",
      description: "Premium fitness center with extended visibility package",
      category: "Fitness",
      address: "456 Fitness Blvd",
      city: "Atlanta",
      state: "GA",
      zipCode: "30302",
      phone: "(404) 555-0331",
      email: "info@extendedgym.com",
      website: "https://extendedgym.com",
      openingDate: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000), // 45 days ago
      status: "extended_visibility",
      listingType: "business",
      tier: "tier3",
      isFeatured: true,
      isJustOpened: false,
      isSponsored: false,
      isVerified: true,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      images: [],
      specialOffers: "First month membership 50% off",
      submittedAt: new Date(now.getTime() - 50 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000), // Extended visibility
      ownerName: "Mike Thompson",
      ownerEmail: "mike@extendedgym.com",
      extendedVisibilityDays: 90
    });

    this.businesses.set("32", {
      id: "32",
      name: "Summer Music Festival",
      description: "Three-day outdoor music festival featuring local and national acts",
      category: "Event",
      address: "789 Festival Grounds",
      city: "Atlanta",
      state: "GA",
      zipCode: "30303",
      phone: "(404) 555-0332",
      email: "info@summerfest.com",
      website: "https://summerfestatlanta.com",
      openingDate: null, // Events don't have opening dates
      eventDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      eventEndDate: new Date(now.getTime() + 16 * 24 * 60 * 60 * 1000), // 3-day event
      status: "active",
      listingType: "event",
      tier: "tier2",
      isFeatured: false,
      isJustOpened: false,
      isSponsored: false,
      isVerified: true,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      images: [],
      specialOffers: "Early bird tickets available until next week",
      submittedAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 16 * 24 * 60 * 60 * 1000), // Expires after event
      ownerName: "Festival Productions LLC",
      ownerEmail: "contact@summerfest.com",
      extendedVisibilityDays: 30
    });

    this.businesses.set("25", {
      id: "25",
      name: "Pending Review Bakery",
      description: "Artisanal bakery with fresh daily breads",
      category: "Bakery",
      address: "222 Oak Ave",
      city: "Atlanta",
      state: "GA",
      zipCode: "30302",
      phone: "(404) 555-0325",
      email: "info@pendingreview.com",
      website: null,
      openingDate: futureDate,
      status: "pending",
      listingType: "business",
      tier: "free",
      isFeatured: false,
      isJustOpened: false,
      isSponsored: false,
      isVerified: false,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      images: [],
      specialOffers: null,
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "John Baker",
      ownerEmail: "john@pendingreview.com"
    });

    this.businesses.set("26", {
      id: "26",
      name: "Recently Opened Gym",
      description: "State-of-the-art fitness facility",
      category: "Fitness",
      address: "333 Pine St",
      city: "Austin",
      state: "TX",
      zipCode: "78702",
      phone: "(512) 555-0326",
      email: "info@recentgym.com",
      website: "https://recentgym.com",
      openingDate: recentlyOpened,
      status: "recently_opened",
      listingType: "business",
      tier: "tier2",
      isFeatured: false,
      isJustOpened: true,
      isSponsored: false,
      isVerified: true,
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: recentlyOpened,
      images: [],
      specialOffers: "First month free for new members!",
      submittedAt: new Date(recentlyOpened.getTime() - 7 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(recentlyOpened.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Fitness Pro",
      ownerEmail: "owner@recentgym.com"
    });

    this.businesses.set("27", {
      id: "27",
      name: "Flagged Restaurant",
      description: "Restaurant reported for incorrect information",
      category: "Restaurant",
      address: "444 Elm St",
      city: "Austin",
      state: "TX",
      zipCode: "78703",
      phone: "(512) 555-0327",
      email: "info@flaggedrest.com",
      website: null,
      openingDate: futureDate,
      status: "flagged",
      listingType: "business",
      tier: "free",
      isFeatured: false,
      isJustOpened: false,
      isSponsored: false,
      isVerified: false,
      flagCount: 3,
      flagReasons: ["Wrong opening date", "Duplicate listing", "Inaccurate contact info"],
      lastStatusChange: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      images: [],
      specialOffers: null,
      submittedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Restaurant Owner",
      ownerEmail: "owner@flaggedrest.com"
    });

    this.businesses.set("28", {
      id: "28",
      name: "Under Review Premium Spa",
      description: "Luxury spa with premium treatments",
      category: "Spa",
      address: "555 Wellness Dr",
      city: "Austin",
      state: "TX",
      zipCode: "78704",
      phone: "(512) 555-0328",
      email: "info@premiumspa.com",
      website: "https://premiumspa.com",
      openingDate: futureDate,
      status: "under_review",
      listingType: "business",
      tier: "tier3",
      isFeatured: true,
      isJustOpened: false,
      isSponsored: false,
      isVerified: false, // Not yet verified by admin
      flagCount: 0,
      flagReasons: [],
      lastStatusChange: now,
      images: [],
      specialOffers: "Grand opening: 50% off first treatment",
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Spa Manager",
      ownerEmail: "manager@premiumspa.com"
    });

    this.businesses.set("21", {
      id: "21",
      name: "Austin Tech Hub",
      description: "Co-working space for tech entrepreneurs",
      category: "Co-working Space",
      address: "100 Congress Ave",
      city: "Austin",
      state: "TX",
      zipCode: "78701",
      phone: "(512) 555-0200",
      email: "info@austintechhub.com",
      website: "https://austintechhub.com",
      openingDate: futureDate,
      status: "approved",
      listingType: "business",
      tier: "tier2",
      isFeatured: false,
      isJustOpened: false,
      images: [],
      specialOffers: "First week free for new members",
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "Alex Rodriguez",
      ownerEmail: "alex@austintechhub.com"
    });

    this.businesses.set("22", {
      id: "22",
      name: "Fresh Juice Bar",
      description: "Cold-pressed juices and smoothies",
      category: "Health Food",
      address: "123 Health Ave",
      city: "Austin",
      state: "TX",
      zipCode: "78702",
      phone: "(512) 555-0302",
      email: "info@freshjuicebar.com",
      website: "https://freshjuicebar.com",
      openingDate: futureDate,
      status: "pending",
      listingType: "business",
      tier: "tier3",
      isFeatured: false,
      isJustOpened: false,
      images: [],
      specialOffers: "Buy 5 juices, get 1 free",
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      ownerName: "David Green",
      ownerEmail: "david@freshjuicebar.com"
    });

    this.businesses.set("23", {
      id: "23",
      name: "Summer Music Festival",
      description: "Three-day outdoor music festival featuring local artists",
      category: "Music Festival",
      address: "Centennial Olympic Park",
      city: "Atlanta",
      state: "GA",
      zipCode: "30313",
      phone: "(404) 555-0303",
      email: "tickets@summermusicfest.com",
      website: "https://summermusicfest.com",
      openingDate: new Date(futureDate.getTime() + 60 * 24 * 60 * 60 * 1000),
      status: "approved",
      listingType: "event",
      tier: "tier2",
      isFeatured: false,
      isJustOpened: false,
      images: [],
      specialOffers: "Early bird tickets 30% off",
      submittedAt: now,
      expiresAt: new Date(futureDate.getTime() + 90 * 24 * 60 * 60 * 1000),
      ownerName: "Festival Organizers",
      ownerEmail: "info@summermusicfest.com"
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getBusiness(id: string): Promise<Business | undefined> {
    return this.businesses.get(id);
  }

  async getBusinesses(filters: {
    city?: string;
    category?: string;
    status?: string;
    isFeatured?: boolean;
    isJustOpened?: boolean;
    limit?: number;
    sortBy?: string;
  } = {}): Promise<Business[]> {
    let businesses = Array.from(this.businesses.values());

    if (filters.city) {
      businesses = businesses.filter(b => 
        b.city.toLowerCase().includes(filters.city!.toLowerCase())
      );
    }

    if (filters.category) {
      businesses = businesses.filter(b => 
        b.category.toLowerCase().includes(filters.category!.toLowerCase())
      );
    }

    if (filters.status) {
      businesses = businesses.filter(b => b.status === filters.status);
    }

    if (filters.isFeatured !== undefined) {
      businesses = businesses.filter(b => b.isFeatured === filters.isFeatured);
    }

    if (filters.isJustOpened !== undefined) {
      businesses = businesses.filter(b => b.isJustOpened === filters.isJustOpened);
    }

    // Enhanced sorting logic with featured businesses always at top priority
    businesses.sort((a, b) => {
      // PRIORITY 1: Featured businesses always come first regardless of sort option
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      
      // PRIORITY 2: Apply secondary sorting for non-featured or between featured
      const sortBy = filters.sortBy || "recent";
      
      switch (sortBy) {
        case "recent":
          // Most recent list dates first (use listDate if available, fallback to submittedAt)
          const dateA = a.listDate || a.submittedAt;
          const dateB = b.listDate || b.submittedAt;
          return new Date(dateB).getTime() - new Date(dateA).getTime();
          
        case "featured":
          // Already handled by priority 1, so use list date as secondary
          const featuredDateA = a.listDate || a.submittedAt;
          const featuredDateB = b.listDate || b.submittedAt;
          return new Date(featuredDateB).getTime() - new Date(featuredDateA).getTime();
          
        case "just-opened":
          // Recently opened first, then by opening date
          if (a.isJustOpened && !b.isJustOpened) return -1;
          if (!a.isJustOpened && b.isJustOpened) return 1;
          
          // Both just opened or both not, sort by opening date (most recent first)
          const openingA = a.openingDate ? new Date(a.openingDate) : new Date(0);
          const openingB = b.openingDate ? new Date(b.openingDate) : new Date(0);
          return openingB.getTime() - openingA.getTime();
          
        case "soonest":
          // Soonest opening dates first (future dates only)
          const now = new Date();
          const soonestA = a.openingDate ? new Date(a.openingDate) : new Date("2099-12-31");
          const soonestB = b.openingDate ? new Date(b.openingDate) : new Date("2099-12-31");
          
          // Only consider future dates for "soonest" sorting
          const futureA = soonestA > now ? soonestA : new Date("2099-12-31");
          const futureB = soonestB > now ? soonestB : new Date("2099-12-31");
          
          return futureA.getTime() - futureB.getTime();
          
        default:
          // Fallback to most recent list date
          const defaultDateA = a.listDate || a.submittedAt;
          const defaultDateB = b.listDate || b.submittedAt;
          return new Date(defaultDateB).getTime() - new Date(defaultDateA).getTime();
      }
    });

    if (filters.limit) {
      businesses = businesses.slice(0, filters.limit);
    }

    return businesses;
  }

  private calculateExpirationDate(openingDate: Date | null, tier: string, listingType: string): Date {
    const now = new Date();
    
    // For events, expire 1 day after event date
    if (listingType === 'event') {
      return openingDate ? 
        new Date(new Date(openingDate).getTime() + 1 * 24 * 60 * 60 * 1000) : 
        new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 1 week from now if no date
    }
    
    // For businesses, tier determines duration
    let daysAfterOpening = 30; // Default
    switch (tier) {
      case 'free':
        daysAfterOpening = 60; // Free tier gets longer duration
        break;
      case 'tier2':
        daysAfterOpening = 45;
        break;
      case 'tier3':
        daysAfterOpening = 30;
        break;
    }
    
    return openingDate ? 
      new Date(new Date(openingDate).getTime() + daysAfterOpening * 24 * 60 * 60 * 1000) : 
      new Date(now.getTime() + daysAfterOpening * 24 * 60 * 60 * 1000);
  }

  async createBusiness(insertBusiness: InsertBusiness): Promise<Business> {
    const id = randomUUID();
    const now = new Date();
    const business: Business = {
      ...insertBusiness,
      id,
      status: "approved", // Auto-approve for demo
      submittedAt: now,
      description: insertBusiness.description || null,
      phone: insertBusiness.phone || null,
      email: insertBusiness.email || null,
      website: insertBusiness.website || null,
      socialMediaLinks: insertBusiness.socialMediaLinks || null,
      specialOffers: insertBusiness.specialOffers || null,
      images: insertBusiness.images || [],
      expiresAt: this.calculateExpirationDate(insertBusiness.openingDate, insertBusiness.tier || 'free', insertBusiness.listingType || 'business'),
      isJustOpened: insertBusiness.openingDate ? 
        (now.getTime() - new Date(insertBusiness.openingDate).getTime()) < (30 * 24 * 60 * 60 * 1000) &&
        (now.getTime() - new Date(insertBusiness.openingDate).getTime()) > 0 : false,
    };
    this.businesses.set(id, business);
    return business;
  }

  async updateBusiness(id: string, updates: Partial<Business>): Promise<Business | undefined> {
    const business = this.businesses.get(id);
    if (!business) return undefined;

    const updated = { ...business, ...updates };
    this.businesses.set(id, updated);
    return updated;
  }

  async deleteBusiness(id: string): Promise<boolean> {
    return this.businesses.delete(id);
  }

  async updateBusinessStatus(id: string, newStatus: string, reason?: string, triggeredBy: string = "system"): Promise<Business | undefined> {
    const business = this.businesses.get(id);
    if (!business) return undefined;

    const oldStatus = business.status;
    const now = new Date();

    // Create status transition record
    const transition: StatusTransition = {
      id: randomUUID(),
      businessId: id,
      fromStatus: oldStatus,
      toStatus: newStatus,
      reason: reason || `Status changed from ${oldStatus} to ${newStatus}`,
      triggeredBy,
      automatedAt: triggeredBy === "system" ? now : null,
      createdAt: now
    };
    this.statusTransitions.set(transition.id, transition);

    // Update business status and related fields
    const updatedBusiness: Business = {
      ...business,
      status: newStatus as any,
      lastStatusChange: now,
      isVerified: newStatus === "active_featured" || newStatus === "active_free" || newStatus === "active_basic" ? true : business.isVerified
    };

    this.businesses.set(id, updatedBusiness);
    return updatedBusiness;
  }

  async updateBusinessTier(id: string, tier: 'free' | 'tier2' | 'tier3'): Promise<Business | undefined> {
    const business = this.businesses.get(id);
    if (!business) return undefined;

    // ENFORCE FEATURED TIER LIMITS FOR MEMSTORAGE UPDATES
    if (tier === 'tier3' && business.tier !== 'tier3') {
      const MAX_FEATURED_PER_CATEGORY_CITY = 1;
      
      const currentFeaturedCount = Array.from(this.businesses.values()).filter(b =>
        b.tier === 'tier3' &&
        b.city.toLowerCase().trim() === business.city.toLowerCase().trim() &&
        b.category === business.category &&
        b.id !== id &&
        ['live', 'pending', 'featured', 'approved', 'flagged'].includes(b.status)
      ).length;
      
      if (currentFeaturedCount >= MAX_FEATURED_PER_CATEGORY_CITY) {
        console.log(`❌ MEMSTORAGE BLOCKED: ${business.city}/${business.category} already has ${currentFeaturedCount}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
        throw new Error(`Featured slot unavailable. Only ${MAX_FEATURED_PER_CATEGORY_CITY} Featured listing allowed per city/category in ${business.city}.`);
      }
      
      console.log(`✅ MemStorage Featured upgrade allowed: ${business.city}/${business.category} has ${currentFeaturedCount}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
    }

    const updatedBusiness: Business = {
      ...business,
      tier,
      isFeatured: tier === 'tier3',
      lastStatusChange: new Date()
    };

    this.businesses.set(id, updatedBusiness);
    return updatedBusiness;
  }

  async flagBusiness(id: string, reason: string): Promise<Business | undefined> {
    const business = this.businesses.get(id);
    if (!business) return undefined;

    const updatedBusiness: Business = {
      ...business,
      status: "flagged",
      flagCount: business.flagCount + 1,
      flagReasons: [...(business.flagReasons || []), reason],
      lastStatusChange: new Date()
    };

    this.businesses.set(id, updatedBusiness);
    
    // Create status transition
    await this.updateBusinessStatus(id, "flagged", `Flagged: ${reason}`, "user");
    
    return updatedBusiness;
  }

  // Lifecycle Management Functions
  async processLifecycleUpdates(): Promise<number> {
    const now = new Date();
    let updatedCount = 0;

    for (const business of this.businesses.values()) {
      let newStatus = business.status;
      let shouldUpdate = false;

      // Check for opening date transitions
      if (business.openingDate) {
        const openingDate = new Date(business.openingDate);
        const daysSinceOpening = Math.floor((now.getTime() - openingDate.getTime()) / (24 * 60 * 60 * 1000));
        
        // Business opening today
        if (daysSinceOpening === 0 && business.status === "upcoming") {
          newStatus = "open_today";
          shouldUpdate = true;
        }
        // Business recently opened (1-30 days)
        else if (daysSinceOpening >= 1 && daysSinceOpening <= 30 && business.status === "open_today") {
          newStatus = "recently_opened";
          shouldUpdate = true;
        }
        // Business should be archived (30+ days)
        else if (daysSinceOpening > 30 && business.status === "recently_opened" && business.listingType === "business") {
          newStatus = "archived";
          shouldUpdate = true;
        }
      }

      // Check for event date transitions
      if (business.listingType === "event" && business.eventDate) {
        const eventDate = new Date(business.eventDate);
        const eventEndDate = business.eventEndDate ? new Date(business.eventEndDate) : eventDate;
        
        // Event is over, archive it
        if (now > eventEndDate && business.status === "active") {
          newStatus = "archived";
          shouldUpdate = true;
        }
      }

      if (shouldUpdate) {
        await this.updateBusinessStatus(business.id, newStatus, "Automated lifecycle update", "system");
        updatedCount++;
      }
    }

    return updatedCount;
  }

  async checkOpeningDates(): Promise<Business[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return Array.from(this.businesses.values()).filter(business => {
      if (!business.openingDate) return false;
      
      const openingDate = new Date(business.openingDate);
      openingDate.setHours(0, 0, 0, 0);
      
      return openingDate.getTime() === today.getTime() && business.status === "upcoming";
    });
  }

  async checkExpirationDates(): Promise<Business[]> {
    const now = new Date();
    
    return Array.from(this.businesses.values()).filter(business => {
      // Check businesses that should be archived (30+ days post-opening)
      if (business.listingType === "business" && business.openingDate) {
        const daysSinceOpening = Math.floor((now.getTime() - new Date(business.openingDate).getTime()) / (24 * 60 * 60 * 1000));
        return daysSinceOpening > 30 && business.status === "recently_opened";
      }
      
      // Check events that have ended
      if (business.listingType === "event" && business.eventDate) {
        const eventEndDate = business.eventEndDate ? new Date(business.eventEndDate) : new Date(business.eventDate);
        return now > eventEndDate && business.status === "active";
      }
      
      return false;
    });
  }

  async extendVisibility(id: string, additionalDays: number): Promise<Business | undefined> {
    const business = this.businesses.get(id);
    if (!business) return undefined;

    const newExpirationDate = business.expiresAt ? 
      new Date(new Date(business.expiresAt).getTime() + additionalDays * 24 * 60 * 60 * 1000) :
      new Date(Date.now() + additionalDays * 24 * 60 * 60 * 1000);

    const updatedBusiness: Business = {
      ...business,
      status: "extended_visibility",
      expiresAt: newExpirationDate,
      extendedVisibilityDays: (business.extendedVisibilityDays || 30) + additionalDays,
      lastStatusChange: new Date()
    };

    this.businesses.set(id, updatedBusiness);
    
    // Create status transition
    await this.updateBusinessStatus(id, "extended_visibility", `Extended visibility by ${additionalDays} days`, "admin");
    
    return updatedBusiness;
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      isActive: insertNotification.isActive ?? true,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async getNotificationsByBusiness(businessId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values()).filter(
      n => n.businessId === businessId && n.isActive
    );
  }

  async getNotificationsByEmail(email: string): Promise<Notification[]> {
    return Array.from(this.notifications.values()).filter(
      n => n.email === email && n.isActive
    );
  }

  async createMonthlyDigest(insertMonthlyDigest: InsertMonthlyDigest): Promise<MonthlyDigest> {
    const id = randomUUID();
    const digest: MonthlyDigest = {
      ...insertMonthlyDigest,
      id,
      isActive: insertMonthlyDigest.isActive ?? true,
      createdAt: new Date(),
      lastSent: null, // Initialize as null, will be set when digest is actually sent
    };
    this.monthlyDigests.set(id, digest);
    return digest;
  }

  async getMonthlyDigestsByCity(city: string): Promise<MonthlyDigest[]> {
    return Array.from(this.monthlyDigests.values()).filter(
      d => d.city.toLowerCase() === city.toLowerCase() && d.isActive
    );
  }

  async getMonthlyDigestByEmail(email: string, city: string): Promise<MonthlyDigest | undefined> {
    return Array.from(this.monthlyDigests.values()).find(
      d => d.email === email && d.city.toLowerCase() === city.toLowerCase() && d.isActive
    );
  }

  async getMonthlyDigestByEmailAndCity(email: string, city: string): Promise<MonthlyDigest | undefined> {
    return this.getMonthlyDigestByEmail(email, city);
  }

  async deleteNotification(id: string): Promise<boolean> {
    return this.notifications.delete(id);
  }

  async updateBusinessTier(businessId: string, tier: 'tier2' | 'tier3'): Promise<Business | undefined> {
    const business = this.businesses.get(businessId);
    if (!business) return undefined;
    
    // ENFORCE FEATURED TIER LIMITS FOR MEMSTORAGE PAYMENT UPDATES
    if (tier === 'tier3' && business.tier !== 'tier3') {
      const MAX_FEATURED_PER_CATEGORY_CITY = 1;
      
      const currentFeaturedCount = Array.from(this.businesses.values()).filter(b =>
        b.tier === 'tier3' &&
        b.city.toLowerCase().trim() === business.city.toLowerCase().trim() &&
        b.category === business.category &&
        b.id !== businessId &&
        ['live', 'pending', 'featured', 'approved', 'flagged'].includes(b.status)
      ).length;
      
      if (currentFeaturedCount >= MAX_FEATURED_PER_CATEGORY_CITY) {
        console.log(`❌ PAYMENT MEMSTORAGE BLOCKED: ${business.city}/${business.category} already has ${currentFeaturedCount}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
        throw new Error(`Featured slot unavailable. Only ${MAX_FEATURED_PER_CATEGORY_CITY} Featured listing allowed per city/category in ${business.city}.`);
      }
      
      console.log(`✅ Payment MemStorage Featured upgrade allowed: ${business.city}/${business.category} has ${currentFeaturedCount}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
    }
    
    business.tier = tier;
    business.isFeatured = tier === 'tier3';
    this.businesses.set(businessId, business);
    
    return business;
  }

  async updatePaymentIntentStatus(paymentIntentId: string, status: string, businessName?: string): Promise<void> {
    // Mock implementation for in-memory storage
    console.log(`Updated payment intent ${paymentIntentId} to status: ${status}${businessName ? ` for business: ${businessName}` : ''}`);
  }

  // Featured Alerts
  async createFeaturedAlert(alert: InsertFeaturedAlert): Promise<FeaturedAlert> {
    const newAlert: FeaturedAlert = {
      id: randomUUID(),
      ...alert,
      createdAt: new Date()
    };
    this.featuredAlerts.set(newAlert.id, newAlert);
    return newAlert;
  }

  async getFeaturedAlerts(): Promise<FeaturedAlert[]> {
    return Array.from(this.featuredAlerts.values()).filter(alert => alert.isActive);
  }

  async getFeaturedAlertsByCategory(category: string): Promise<FeaturedAlert[]> {
    return Array.from(this.featuredAlerts.values()).filter(
      alert => alert.category === category && alert.isActive
    );
  }

  async notifyFeaturedSpotAvailable(category: string): Promise<number> {
    const alerts = await this.getFeaturedAlertsByCategory(category);
    const now = new Date();
    const upgradeWindow = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes

    let notifiedCount = 0;
    for (const alert of alerts) {
      if (!alert.notificationSent) {
        // Mark as notified and set upgrade window
        const updatedAlert: FeaturedAlert = {
          ...alert,
          notificationSent: true,
          upgradeWindowExpires: upgradeWindow
        };
        this.featuredAlerts.set(alert.id, updatedAlert);
        notifiedCount++;
      }
    }

    return notifiedCount;
  }

  // Status Transitions
  async createStatusTransition(transition: InsertStatusTransition): Promise<StatusTransition> {
    const newTransition: StatusTransition = {
      id: randomUUID(),
      ...transition,
      createdAt: new Date()
    };
    this.statusTransitions.set(newTransition.id, newTransition);
    return newTransition;
  }

  async getStatusTransitionsByBusiness(businessId: string): Promise<StatusTransition[]> {
    return Array.from(this.statusTransitions.values()).filter(
      transition => transition.businessId === businessId
    );
  }

  // Platform Statistics
  private initPlatformStats(): void {
    this.platformStats = {
      id: randomUUID(),
      totalListings: 2847,
      totalCities: 156,
      monthlySubscribers: 43291,
      featuredBusinesses: 420,
      recentlyOpened: 180,
      pendingApprovals: 23,
      activeBusinessUsers: 156,
      isManualMode: true,
      lastUpdated: new Date(),
      updatedBy: 'system'
    };
  }

  async getPlatformStats(): Promise<PlatformStats | undefined> {
    return this.platformStats || undefined;
  }

  async updatePlatformStats(stats: Partial<InsertPlatformStats>): Promise<PlatformStats> {
    if (!this.platformStats) {
      this.initPlatformStats();
    }
    
    const updatedStats: PlatformStats = {
      ...this.platformStats!,
      ...stats,
      lastUpdated: new Date()
    };
    
    this.platformStats = updatedStats;
    return updatedStats;
  }

  async generateAutomatedStats(): Promise<PlatformStats> {
    // Get total businesses from database 
    const [businessCountResult] = await db
      .select({ count: count() })
      .from(businessTable);
    const totalListings = businessCountResult.count;
    
    // Get unique cities from database
    const uniqueCities = await db
      .selectDistinct({ city: businessTable.city })
      .from(businessTable)
      .where(sql`${businessTable.city} IS NOT NULL AND ${businessTable.city} != ''`);
    const totalCities = uniqueCities.length;
    const monthlySubscribers = this.monthlyDigests.size;
    // Count tier3 businesses as featured (consistent with admin stats)
    const [tier3CountResult] = await db
      .select({ count: count() })
      .from(businessTable)
      .where(eq(businessTable.tier, 'tier3'));
    const featuredBusinesses = tier3CountResult.count;
    const recentlyOpened = Array.from(this.businesses.values()).filter(b => b.isJustOpened).length;
    const pendingApprovals = Array.from(this.businesses.values()).filter(b => b.status === 'pending').length;
    
    // For business users, count tier3 businesses (they get dashboard access)
    const activeBusinessUsers = Array.from(this.businesses.values()).filter(b => b.tier === 'tier3').length;

    const automatedStats: PlatformStats = {
      id: this.platformStats?.id || randomUUID(),
      totalListings,
      totalCities,
      monthlySubscribers,
      featuredBusinesses,
      recentlyOpened,
      pendingApprovals,
      activeBusinessUsers,
      isManualMode: false,
      lastUpdated: new Date(),
      updatedBy: 'system'
    };

    this.platformStats = automatedStats;
    return automatedStats;
  }

  // Initialize sample cities
  private initSampleCities(): void {
    const sampleCities = [
      { name: "Atlanta", state: "GA", isActive: true, isLaunched: true, businessCount: 15, waitlistCount: 234 },
      { name: "Austin", state: "TX", isActive: true, isLaunched: true, businessCount: 12, waitlistCount: 189 },
      { name: "Nashville", state: "TN", isActive: true, isLaunched: false, businessCount: 3, waitlistCount: 156 },
      { name: "Charlotte", state: "NC", isActive: false, isLaunched: false, businessCount: 0, waitlistCount: 87 },
      { name: "Raleigh", state: "NC", isActive: false, isLaunched: false, businessCount: 0, waitlistCount: 67 }
    ];

    sampleCities.forEach((cityData, index) => {
      const city: City = {
        id: randomUUID(),
        name: cityData.name,
        state: cityData.state,
        isActive: cityData.isActive,
        isLaunched: cityData.isLaunched,
        launchDate: cityData.isLaunched ? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) : null,
        waitlistCount: cityData.waitlistCount,
        businessCount: cityData.businessCount,
        addedBy: "system",
        createdAt: new Date(),
        updatedAt: new Date(),
        isPopular: index < 2, // Make first 2 cities (Atlanta, Austin) popular by default
        popularOrder: index < 2 ? index + 1 : null
      };
      this.cities.set(city.id, city);
    });
  }

  // City Management Methods
  async getCities(): Promise<City[]> {
    return Array.from(this.cities.values()).sort((a, b) => 
      a.name.localeCompare(b.name)
    );
  }

  async getPopularCities(): Promise<City[]> {
    return Array.from(this.cities.values())
      .filter(city => city.isPopular)
      .sort((a, b) => (a.popularOrder || 0) - (b.popularOrder || 0));
  }

  async getCity(id: string): Promise<City | undefined> {
    return this.cities.get(id);
  }

  async getCityByName(name: string, state?: string): Promise<City | undefined> {
    return Array.from(this.cities.values()).find(city => 
      city.name.toLowerCase() === name.toLowerCase() && 
      (!state || city.state === state)
    );
  }

  async createCity(insertCity: InsertCity): Promise<City> {
    const id = randomUUID();
    const city: City = {
      ...insertCity,
      id,
      waitlistCount: 0,
      businessCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.cities.set(id, city);
    return city;
  }

  async updateCity(id: string, updates: Partial<InsertCity>): Promise<City | undefined> {
    const city = this.cities.get(id);
    if (!city) return undefined;

    const updatedCity: City = {
      ...city,
      ...updates,
      updatedAt: new Date()
    };
    this.cities.set(id, updatedCity);
    return updatedCity;
  }

  async launchCity(id: string): Promise<{ city: City; emailsSent: number }> {
    const city = this.cities.get(id);
    if (!city) throw new Error("City not found");

    // Update city status
    const launchedCity: City = {
      ...city,
      isActive: true,
      isLaunched: true,
      launchDate: new Date(),
      updatedAt: new Date()
    };
    this.cities.set(id, launchedCity);

    // Get waitlist for this city and mark as notified
    const waitlist = Array.from(this.cityWaitlist.values()).filter(
      entry => entry.city.toLowerCase() === city.name.toLowerCase() && 
               entry.isActive && 
               !entry.hasBeenNotified
    );

    let emailsSent = 0;
    for (const entry of waitlist) {
      const updatedEntry: CityWaitlist = {
        ...entry,
        hasBeenNotified: true,
        notificationSentAt: new Date()
      };
      this.cityWaitlist.set(entry.id, updatedEntry);
      emailsSent++;
    }

    return { city: launchedCity, emailsSent };
  }

  // City Waitlist Methods
  async createCityWaitlistEntry(insertEntry: InsertCityWaitlist): Promise<CityWaitlist> {
    const id = randomUUID();
    const entry: CityWaitlist = {
      ...insertEntry,
      id,
      isActive: true,
      hasBeenNotified: false,
      createdAt: new Date()
    };
    this.cityWaitlist.set(id, entry);

    // Update city waitlist count
    const city = await this.getCityByName(entry.city, entry.state);
    if (city) {
      const updatedCity: City = {
        ...city,
        waitlistCount: (city.waitlistCount || 0) + 1,
        updatedAt: new Date()
      };
      this.cities.set(city.id, updatedCity);
    }

    return entry;
  }

  async getCityWaitlistByCity(cityName: string): Promise<CityWaitlist[]> {
    return Array.from(this.cityWaitlist.values()).filter(
      entry => entry.city.toLowerCase() === cityName.toLowerCase() && entry.isActive
    );
  }

  async getCityWaitlistByEmail(email: string, cityName: string): Promise<CityWaitlist | undefined> {
    return Array.from(this.cityWaitlist.values()).find(
      entry => entry.email === email && 
               entry.city.toLowerCase() === cityName.toLowerCase() && 
               entry.isActive
    );
  }

  async notifyCityWaitlist(cityName: string): Promise<number> {
    const waitlist = await this.getCityWaitlistByCity(cityName);
    const unnotified = waitlist.filter(entry => !entry.hasBeenNotified);
    
    for (const entry of unnotified) {
      const updatedEntry: CityWaitlist = {
        ...entry,
        hasBeenNotified: true,
        notificationSentAt: new Date()
      };
      this.cityWaitlist.set(entry.id, updatedEntry);
    }

    return unnotified.length;
  }

  // Business Login & Dashboard
  async createBusinessLogin(businessId: string, password?: string): Promise<{ email: string; password: string } | boolean> {
    const business = this.businesses.get(businessId);
    if (!business || business.tier !== 'tier3') {
      return false;
    }
    
    // Generate secure credentials if called without password (admin function)
    if (!password) {
      const email = business.ownerEmail || business.email || `business${businessId}@example.com`;
      const generatedPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12).toUpperCase() + "123!";
      
      this.businessLogins.set(businessId, {
        businessId,
        email,
        password: generatedPassword,
        token: this.generateToken(),
        createdAt: new Date(),
        lastLogin: null
      });
      
      return { email, password: generatedPassword };
    }
    
    // Hash password (in production, use proper bcrypt)
    const hashedPassword = `hashed_${password}`;
    business.businessPassword = hashedPassword;
    business.businessLoginCreated = true;
    this.businesses.set(businessId, business);
    
    return true;
  }

  async getBusinessLoginByBusinessId(businessId: string): Promise<{ email: string; password: string; token: string; lastLogin: Date | null } | undefined> {
    return this.businessLogins.get(businessId);
  }

  async getBusinessByEmail(email: string): Promise<Business | undefined> {
    return Array.from(this.businesses.values()).find(b => 
      b.ownerEmail === email || b.email === email
    );
  }

  async getBusinessByToken(token: string): Promise<Business | undefined> {
    // For development, find the first tier 3 business with login access
    // In production, you would validate the token properly
    return Array.from(this.businesses.values()).find(
      business => business.tier === 'tier3' && business.businessPassword
    );
  }

  async storePasswordResetToken(businessId: string, token: string, expiry: Date): Promise<void> {
    this.passwordResetTokens.set(token, {
      businessId,
      token,
      expiry
    });
  }

  async getBusinessDashboard(businessId: string): Promise<{
    business: Business;
    analytics: { views: number; clicks: number; follows: number; forwards: number; notified: number };
    notifications: Array<{ id: string; type: string; message: string; date: string }>;
  } | undefined> {
    const business = this.businesses.get(businessId);
    if (!business || business.tier !== 'tier3') {
      return undefined;
    }
    
    const analytics = business.analytics || {
      views: 0,
      clicks: 0, 
      follows: 0,
      forwards: 0,
      notified: 0
    };
    
    const notifications = [
      {
        id: "1",
        type: "success",
        message: "Your business listing is now live and featured!",
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "2", 
        type: "info",
        message: "Your listing has received 47 views this week",
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "3",
        type: "warning", 
        message: "Consider adding more photos to improve engagement",
        date: new Date().toISOString()
      }
    ];
    
    return { business, analytics, notifications };
  }

  async updateBusinessAnalytics(businessId: string, analytics: { views?: number; clicks?: number; follows?: number; forwards?: number; notified?: number }): Promise<Business | undefined> {
    const business = this.businesses.get(businessId);
    if (!business) {
      return undefined;
    }
    
    const currentAnalytics = business.analytics || {
      views: 0,
      clicks: 0,
      follows: 0,
      forwards: 0,
      notified: 0
    };
    
    business.analytics = {
      ...currentAnalytics,
      ...analytics,
      forwards: (currentAnalytics.forwards || 0) + Math.floor(Math.random() * 5), // Random forwards 0-4
      notified: (currentAnalytics.notified || 0) + Math.floor(Math.random() * 3) // Random notified 0-2
    };
    
    this.businesses.set(businessId, business);
    return business;
  }

  async uploadBusinessPhotos(businessId: string, imageUrls: string[]): Promise<Business | undefined> {
    const business = this.businesses.get(businessId);
    if (!business || business.tier !== 'tier3') {
      return undefined;
    }
    
    const existingImages = business.images || [];
    const totalImages = existingImages.length + imageUrls.length;
    
    // Tier 3 can have up to 5 photos total
    if (totalImages > 5) {
      throw new Error("Cannot upload more than 5 photos total");
    }
    
    business.images = [...existingImages, ...imageUrls];
    this.businesses.set(businessId, business);
    
    return business;
  }

  // ==== ADMIN BUSINESS ACCOUNT MANAGEMENT ====

  async getAllBusinessAccounts(): Promise<Array<{
    id: string;
    name: string;
    email: string;
    tier: string;
    status: string;
    city: string;
    state: string;
    category: string;
    submittedAt: string;
    openingDate: string | null;
    hasLoginAccess: boolean;
    loginCredentials?: {
      email: string;
      password: string;
      lastLogin: string | null;
    };
    phone?: string;
    website?: string;
    flagCount: number;
    views: number;
    clicks: number;
  }>> {
    const accounts = [];
    
    for (const business of this.businesses.values()) {
      const hasLogin = this.businessLogins.has(business.id);
      const loginData = hasLogin ? this.businessLogins.get(business.id) : null;
      
      accounts.push({
        id: business.id,
        name: business.name,
        email: business.ownerEmail || business.email || "",
        tier: business.tier,
        status: business.status,
        city: business.city,
        state: business.state,
        category: business.category,
        submittedAt: business.submittedAt.toISOString(),
        openingDate: business.openingDate?.toISOString() || null,
        hasLoginAccess: hasLogin,
        loginCredentials: loginData ? {
          email: loginData.email,
          password: loginData.password,
          lastLogin: loginData.lastLogin?.toISOString() || null,
        } : undefined,
        phone: business.phone || undefined,
        website: business.website || undefined,
        flagCount: business.flagCount || 0,
        views: business.analytics?.views || 0,
        clicks: business.analytics?.clicks || 0,
      });
    }
    
    return accounts.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  async removeBusinessLogin(businessId: string): Promise<boolean> {
    return this.businessLogins.delete(businessId);
  }

  async resetBusinessPassword(businessId: string, newPassword: string): Promise<boolean> {
    const loginData = this.businessLogins.get(businessId);
    if (!loginData) {
      throw new Error("No login access found for this business");
    }
    
    loginData.password = newPassword;
    loginData.token = this.generateToken();
    
    this.businessLogins.set(businessId, loginData);
    return true;
  }

  async updateBusinessAccount(businessId: string, updateData: any): Promise<Business | undefined> {
    const business = this.businesses.get(businessId);
    if (!business) {
      return undefined;
    }
    
    // Update business fields
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        (business as any)[key] = updateData[key];
      }
    });
    
    business.lastStatusChange = new Date();
    this.businesses.set(businessId, business);
    
    return business;
  }

  // Lifecycle Management
  async processLifecycleUpdates(): Promise<number> {
    let updatedCount = 0;
    
    for (const [id, business] of this.businesses.entries()) {
      const now = new Date();
      let statusChanged = false;
      
      // Check if business should become "Recently Opened"
      if (business.status === "approved" && business.openingDate && 
          business.openingDate <= now && 
          (now.getTime() - business.openingDate.getTime()) < (7 * 24 * 60 * 60 * 1000)) {
        business.status = "recently-opened";
        statusChanged = true;
      }
      
      // Check if business should become "Open Today"  
      if (business.openingDate && 
          business.openingDate.toDateString() === now.toDateString()) {
        business.status = "open-today";
        statusChanged = true;
      }
      
      // Check if business should expire
      if (business.openingDate && business.status !== "expired") {
        const daysSinceOpening = (now.getTime() - business.openingDate.getTime()) / (24 * 60 * 60 * 1000);
        if (daysSinceOpening > 30) {
          business.status = "expired";
          statusChanged = true;
        }
      }
      
      if (statusChanged) {
        business.lastStatusChange = now;
        this.businesses.set(id, business);
        updatedCount++;
      }
    }
    
    return updatedCount;
  }

  async checkOpeningDates(): Promise<Business[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return Array.from(this.businesses.values()).filter(business => {
      if (!business.openingDate) return false;
      const openingDate = new Date(business.openingDate);
      openingDate.setHours(0, 0, 0, 0);
      return openingDate.getTime() === today.getTime();
    });
  }

  async checkExpirationDates(): Promise<Business[]> {
    const now = new Date();
    const expiring = [];
    
    for (const business of this.businesses.values()) {
      if (business.openingDate && business.status !== "expired") {
        const daysSinceOpening = (now.getTime() - business.openingDate.getTime()) / (24 * 60 * 60 * 1000);
        if (daysSinceOpening > 30) {
          expiring.push(business);
        }
      }
    }
    
    return expiring;
  }

  async extendVisibility(id: string, additionalDays: number): Promise<Business | undefined> {
    const business = this.businesses.get(id);
    if (!business || business.tier !== 'tier3') {
      return undefined;
    }
    
    // Extend visibility for Featured tier businesses
    if (business.openingDate) {
      const extendedDate = new Date(business.openingDate.getTime() + (additionalDays * 24 * 60 * 60 * 1000));
      business.openingDate = extendedDate;
    }
    
    this.businesses.set(id, business);
    return business;
  }

  // Platform Statistics
  async getPlatformStats(): Promise<PlatformStats | undefined> {
    if (this.platformStats.size === 0) {
      // Initialize default stats
      const defaultStats: PlatformStats = {
        id: "main",
        totalListings: 0,
        activeCities: 0,
        weeklyDigestSubscribers: 0,
        totalBusinessesOpened: 0,
        averageRating: 4.8,
        totalReviews: 0,
        isManual: false,
        lastUpdated: new Date()
      };
      this.platformStats.set("main", defaultStats);
    }
    
    return this.platformStats.get("main");
  }

  async updatePlatformStats(stats: Partial<PlatformStats>): Promise<PlatformStats | undefined> {
    const currentStats = await this.getPlatformStats();
    if (!currentStats) return undefined;
    
    const updatedStats = {
      ...currentStats,
      ...stats,
      lastUpdated: new Date()
    };
    
    this.platformStats.set("main", updatedStats);
    return updatedStats;
  }

  async getCalculatedStats(): Promise<PlatformStats> {
    const totalListings = this.businesses.size;
    const activeCities = new Set(Array.from(this.businesses.values()).map(b => b.city)).size;
    const weeklyDigestSubscribers = this.monthlyDigests.size;
    const totalBusinessesOpened = Array.from(this.businesses.values()).filter(
      b => b.status === "approved" || b.status === "recently-opened" || b.status === "open-today"
    ).length;
    
    return {
      id: "main",
      totalListings,
      activeCities,
      weeklyDigestSubscribers,
      totalBusinessesOpened,
      averageRating: 4.8,
      totalReviews: totalListings * 3, // Approximate
      isManual: false,
      lastUpdated: new Date()
    };
  }

  // === TESTIMONIAL METHODS ===
  
  // Get all testimonials (admin only)
  getAllTestimonials(): Testimonial[] {
    return Array.from(this.testimonials.values())
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  // Get only approved testimonials (public)
  getApprovedTestimonials(): Testimonial[] {
    return Array.from(this.testimonials.values())
      .filter(testimonial => testimonial.status === "approved")
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  // Update testimonial status (approve/reject)
  updateTestimonialStatus(id: string, status: "approved" | "rejected", reviewedBy: string, adminNotes?: string): Testimonial | null {
    const testimonial = this.testimonials.get(id);
    if (!testimonial) {
      return null;
    }

    const updatedTestimonial = {
      ...testimonial,
      status,
      approvedBy: reviewedBy,
      approvedAt: new Date().toISOString(),
      adminNotes: adminNotes || null
    };

    this.testimonials.set(id, updatedTestimonial);
    return updatedTestimonial;
  }

  // Create testimonial (always starts as pending)
  createTestimonial(testimonial: Omit<Testimonial, 'id' | 'submittedAt' | 'status' | 'approvedAt' | 'approvedBy'>): Testimonial {
    const id = randomUUID();
    const newTestimonial: Testimonial = {
      ...testimonial,
      id,
      status: "pending",
      submittedAt: new Date().toISOString(),
      approvedAt: null,
      approvedBy: null
    };
    this.testimonials.set(id, newTestimonial);
    return newTestimonial;
  }
}

// Additional imports for database implementation
import { eq as eqDb, and as andDb, desc as descDb, asc, ilike as ilikeDb, or, sql as sqlDb, count as countDb } from "drizzle-orm";
import { 
  businesses as businessTable, 
  monthlyDigests as monthlyDigestsTable,
  platformStats as platformStatsTable,
  users as usersTable
} from "@shared/schema";

// Database storage implementation
export class DatabaseStorage implements IStorage {
  // Business operations
  async getBusinesses(filters: BusinessFilters = {}): Promise<Business[]> {
    let query = db.select().from(businessTable);
    
    const conditions = [];
    
    if (filters.city) {
      conditions.push(ilikeDb(businessTable.city, `%${filters.city}%`));
    }
    if (filters.category) {
      conditions.push(ilikeDb(businessTable.category, `%${filters.category}%`));
    }
    if (filters.status) {
      conditions.push(eqDb(businessTable.status, filters.status));
    }
    if (filters.isFeatured !== undefined) {
      conditions.push(eqDb(businessTable.isFeatured, filters.isFeatured));
    }
    if (filters.isJustOpened !== undefined) {
      conditions.push(eqDb(businessTable.isJustOpened, filters.isJustOpened));
    }
    
    if (conditions.length > 0) {
      query = query.where(andDb(...conditions));
    }
    
    // Apply sorting - ALWAYS prioritize Featured businesses first
    if (filters.sortBy === "opening-date") {
      query = query.orderBy(
        descDb(businessTable.isFeatured), // Featured first
        asc(businessTable.openingDate), // Then by opening date
        descDb(businessTable.submittedAt) // Finally by submission date
      );
    } else {
      // All other sorts: Featured first, then secondary sort
      query = query.orderBy(
        descDb(businessTable.isFeatured), // PRIORITY 1: Featured businesses always first
        descDb(businessTable.submittedAt) // PRIORITY 2: Most recent
      );
    }
    
    if (filters.limit) {
      query = query.limit(filters.limit);
    }
    
    return await query;
  }

  async getBusiness(id: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businessTable).where(eqDb(businessTable.id, id));
    return business;
  }

  async createBusiness(business: Omit<Business, 'id' | 'submittedAt' | 'lastStatusChange'>): Promise<Business> {
    // ENFORCE FEATURED TIER LIMITS FOR ALL BUSINESS CREATION  
    if (business.tier === 'tier3') {
      const MAX_FEATURED_PER_CATEGORY_CITY = 1;
      
      // Use raw SQL with correct column names from database
      const currentFeaturedCount = await db.execute(sql`
        SELECT COUNT(*)::int as count 
        FROM businesses 
        WHERE TRIM(LOWER(city)) = TRIM(LOWER(${business.city}))
          AND category = ${business.category}
          AND tier = 'tier3'
          AND status IN ('live', 'pending', 'featured', 'approved', 'flagged')
      `);
      
      const count = Number(currentFeaturedCount.rows[0]?.count || 0);
      if (count >= MAX_FEATURED_PER_CATEGORY_CITY) {
        console.log(`❌ CREATION BLOCKED: ${business.city}/${business.category} already has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
        throw new Error(`Featured slot unavailable. Only ${MAX_FEATURED_PER_CATEGORY_CITY} Featured listing allowed per city/category in ${business.city}. Please choose Enhanced tier instead.`);
      }
      
      console.log(`✅ Featured creation allowed: ${business.city}/${business.category} has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
    }

    const [newBusiness] = await db
      .insert(businessTable)
      .values({
        ...business,
        // Automatically set isFeatured for tier3 businesses
        isFeatured: business.tier === 'tier3' ? true : (business.isFeatured || false),
        submittedAt: new Date(),
        lastStatusChange: new Date()
      })
      .returning();
    return newBusiness;
  }

  async updateBusiness(id: string, updates: Partial<Business>): Promise<Business | undefined> {
    const [updatedBusiness] = await db
      .update(businessTable)
      .set({
        ...updates,
        lastStatusChange: new Date()
      })
      .where(eq(businessTable.id, id))
      .returning();
    return updatedBusiness;
  }

  async deleteBusiness(id: string): Promise<boolean> {
    const result = await db.delete(businessTable).where(eq(businessTable.id, id));
    return result.rowCount > 0;
  }

  // Weekly digest operations
  async createMonthlyDigest(digest: Omit<MonthlyDigest, 'id' | 'subscribedAt'>): Promise<MonthlyDigest> {
    const [newDigest] = await db
      .insert(monthlyDigestsTable)
      .values({
        ...digest,
        subscribedAt: new Date()
      })
      .returning();
    return newDigest;
  }

  async getMonthlyDigests(): Promise<MonthlyDigest[]> {
    return await db.select().from(monthlyDigestsTable);
  }

  // Platform stats operations
  async getPlatformStats(): Promise<PlatformStats | undefined> {
    const [stats] = await db.select().from(platformStatsTable).limit(1);
    return stats;
  }

  async updatePlatformStats(stats: Partial<PlatformStats>): Promise<PlatformStats | undefined> {
    const existing = await this.getPlatformStats();
    
    if (!existing) {
      const [newStats] = await db
        .insert(platformStatsTable)
        .values({
          ...stats,
          lastUpdated: new Date()
        } as PlatformStats)
        .returning();
      return newStats;
    }
    
    const [updatedStats] = await db
      .update(platformStatsTable)
      .set({
        ...stats,
        lastUpdated: new Date()
      })
      .where(eq(platformStatsTable.id, existing.id))
      .returning();
    return updatedStats;
  }

  async getCalculatedStats(): Promise<PlatformStats> {
    const totalListings = await db.select({ count: sql<number>`count(*)` }).from(businessTable);
    const activeCitiesQuery = await db.selectDistinct({ city: businessTable.city }).from(businessTable);
    const weeklyDigestSubscribers = await db.select({ count: sql<number>`count(*)` }).from(monthlyDigestsTable);
    const totalBusinessesOpened = await db.select({ count: sql<number>`count(*)` })
      .from(businessTable)
      .where(or(
        eq(businessTable.status, "approved"),
        eq(businessTable.status, "recently_opened"),
        eq(businessTable.status, "open_today")
      ));
    
    return {
      id: "main",
      totalListings: totalListings[0]?.count || 0,
      activeCities: activeCitiesQuery.length,
      weeklyDigestSubscribers: weeklyDigestSubscribers[0]?.count || 0,
      totalBusinessesOpened: totalBusinessesOpened[0]?.count || 0,
      averageRating: 4.8,
      totalReviews: (totalListings[0]?.count || 0) * 3,
      isManual: false,
      lastUpdated: new Date()
    };
  }

  // Business account operations (using users table for now)
  async createBusinessAccount(account: Omit<BusinessAccount, 'id' | 'createdAt'>): Promise<BusinessAccount> {
    // Map to users table structure
    const [newAccount] = await db
      .insert(usersTable)
      .values({
        username: account.email,
        password: account.hashedPassword || 'temp_password'
      })
      .returning();
    
    // Return with BusinessAccount structure
    return {
      id: newAccount.id,
      email: account.email,
      businessId: account.businessId,
      hashedPassword: account.hashedPassword || 'temp_password',
      isVerified: account.isVerified || false,
      lastLoginAt: account.lastLoginAt,
      tier: account.tier || 'free',
      createdAt: new Date()
    };
  }

  async getBusinessAccount(email: string): Promise<BusinessAccount | undefined> {
    const [account] = await db.select().from(usersTable).where(eq(usersTable.username, email));
    if (!account) return undefined;
    
    // Map back to BusinessAccount structure
    return {
      id: account.id,
      email: account.username,
      businessId: '', // Will need to be linked properly
      hashedPassword: account.password,
      isVerified: true,
      lastLoginAt: undefined,
      tier: 'free',
      createdAt: new Date()
    };
  }

  async getAllBusinessAccounts(): Promise<BusinessAccount[]> {
    const accounts = await db.select().from(usersTable);
    return accounts.map(account => ({
      id: account.id,
      email: account.username,
      businessId: '',
      hashedPassword: account.password,
      isVerified: true,
      lastLoginAt: undefined,
      tier: 'free' as const,
      createdAt: new Date()
    }));
  }

  async updateBusinessAccount(id: string, updates: Partial<BusinessAccount>): Promise<BusinessAccount | undefined> {
    const [updatedAccount] = await db
      .update(usersTable)
      .set({
        username: updates.email,
        password: updates.hashedPassword
      })
      .where(eq(usersTable.id, id))
      .returning();
    
    if (!updatedAccount) return undefined;
    
    return {
      id: updatedAccount.id,
      email: updatedAccount.username,
      businessId: updates.businessId || '',
      hashedPassword: updatedAccount.password,
      isVerified: updates.isVerified || true,
      lastLoginAt: updates.lastLoginAt,
      tier: updates.tier || 'free',
      createdAt: new Date()
    };
  }

  // Business login operations
  async createBusinessLogin(businessId: string): Promise<{ email: string; password: string }> {
    const business = await this.getBusiness(businessId);
    if (!business) {
      throw new Error('Business not found');
    }
    
    const password = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12).toUpperCase() + "123!";
    
    // Update business with login credentials
    await this.updateBusiness(businessId, {
      businessPassword: password,
      businessLoginCreated: true
    });
    
    return {
      email: business.ownerEmail || business.email || '',
      password: password
    };
  }

  async removeBusinessLogin(businessId: string): Promise<void> {
    await this.updateBusiness(businessId, {
      businessPassword: null,
      businessLoginCreated: false
    });
  }

  async resetBusinessPassword(businessId: string, newPassword: string): Promise<void> {
    await this.updateBusiness(businessId, {
      businessPassword: newPassword
    });
  }

  async authenticateBusiness(email: string, password: string): Promise<{ businessId: string; token: string } | null> {
    // Find business by owner email
    const businesses = await db.select().from(businessTable).where(eq(businessTable.ownerEmail, email));
    
    const business = businesses.find(b => b.businessPassword === password && b.tier === 'tier3');
    
    if (!business) {
      return null;
    }
    
    // Generate a simple token (in production, use proper JWT)
    const token = Math.random().toString(36).slice(-8) + Date.now().toString(36);
    
    return {
      businessId: business.id,
      token: token
    };
  }

  async getBusinessDashboard(businessId: string): Promise<any> {
    const business = await this.getBusiness(businessId);
    if (!business) {
      return null;
    }
    
    return {
      business: business,
      analytics: business.analytics || {
        views: 0,
        clicks: 0,
        follows: 0,
        forwards: 0,
        notified: 0
      }
    };
  }

  async uploadBusinessPhotos(businessId: string, imageUrls: string[]): Promise<Business | null> {
    const business = await this.getBusiness(businessId);
    if (!business) {
      return null;
    }
    
    const currentImages = business.images || [];
    const updatedImages = [...currentImages, ...imageUrls];
    
    return await this.updateBusiness(businessId, {
      images: updatedImages
    });
  }

  // Notification operations
  async createNotification(notification: any): Promise<any> {
    // For now, just return the notification as notifications table needs to be implemented
    return {
      id: Math.random().toString(36).slice(-8),
      ...notification,
      createdAt: new Date()
    };
  }

  // Weekly digest operations with email lookup
  async getMonthlyDigestByEmail(email: string, city: string): Promise<any> {
    const digests = await db.select().from(monthlyDigestsTable)
      .where(and(
        eq(monthlyDigestsTable.email, email),
        ilike(monthlyDigestsTable.city, `%${city}%`)
      ));
    return digests[0];
  }

  // Status and business management operations
  async updateBusinessStatus(businessId: string, status: string, reason?: string): Promise<Business | undefined> {
    return await this.updateBusiness(businessId, { status: status as any });
  }

  async flagBusiness(businessId: string, reason: string): Promise<void> {
    const business = await this.getBusiness(businessId);
    if (business) {
      const currentReasons = business.flagReasons || [];
      await this.updateBusiness(businessId, {
        flagCount: (business.flagCount || 0) + 1,
        flagReasons: [...currentReasons, reason],
        status: 'flagged'
      });
    }
  }

  async getStatusTransitionsByBusiness(businessId: string): Promise<any[]> {
    // Return empty array for now as status transitions table needs to be implemented
    return [];
  }

  // Location search operations
  async searchLocations(query: string): Promise<Array<{ name: string; state: string; country: string }>> {
    // For now, return empty array since this was using external API
    // This can be enhanced later with a locations table or external API integration
    return [];
  }

  // Additional methods needed by routes
  async createFeaturedAlert(alert: any): Promise<any> {
    return { id: Math.random().toString(36).slice(-8), ...alert, createdAt: new Date() };
  }

  async getFeaturedAlertsByCategory(category: string): Promise<any[]> {
    return [];
  }

  async notifyFeaturedSpotAvailable(category: string): Promise<number> {
    return 0;
  }

  async processLifecycleUpdates(): Promise<void> {
    // Placeholder for business lifecycle automation
  }

  async checkOpeningDates(): Promise<void> {
    // Placeholder for opening date checks
  }

  async checkExpirationDates(): Promise<void> {
    // Placeholder for expiration date checks
  }

  async extendVisibility(businessId: string, days: number): Promise<void> {
    // Placeholder for visibility extension
  }

  async generateAutomatedStats(): Promise<any> {
    return await this.getCalculatedStats();
  }

  async getCities(): Promise<City[]> {
    try {
      return await db.select().from(cities).orderBy(cities.name);
    } catch (error) {
      console.error('Error fetching cities:', error);
      return [];
    }
  }

  async getPopularCities(): Promise<City[]> {
    try {
      return await db
        .select()
        .from(cities)
        .where(eq(cities.isPopular, true))
        .orderBy(cities.popularOrder || sql`0`);
    } catch (error) {
      console.error('Error fetching popular cities:', error);
      return [];
    }
  }

  async createCity(city: any): Promise<any> {
    console.log(`🔧 DatabaseStorage.createCity called with:`, JSON.stringify(city, null, 2));
    
    try {
      const { cities } = await import('@shared/schema');
      
      const insertData = {
        name: city.name,
        state: city.state || null,
        isActive: city.isActive || false,
        isLaunched: city.isLaunched || false,
        isPopular: city.isPopular || false,
        popularOrder: city.popularOrder || 0,
        launchDate: city.launchDate || null,
        waitlistCount: city.waitlistCount || 0,
        businessCount: city.businessCount || 0,
        addedBy: city.addedBy || 'auto',
        isApproved: city.isApproved || false,
        approvedBy: city.approvedBy || null,
        approvedAt: city.approvedAt || null,
        submissionSource: city.submissionSource || 'business_listing',
        adminNotes: city.adminNotes || null,
        hasCustomSEO: city.hasCustomSEO || false,
        seoGeneratedAt: city.seoGeneratedAt || null
      };
      
      console.log(`📝 Inserting city data:`, JSON.stringify(insertData, null, 2));
      
      const [newCity] = await db.insert(cities).values(insertData).returning();
      
      console.log(`✅ City saved to database: ${newCity.name}, ${newCity.state} (ID: ${newCity.id})`);
      return newCity;
    } catch (error) {
      console.error('❌ Error saving city to database:', error);
      console.error('❌ Error details:', error.message);
      console.error('❌ Stack trace:', error.stack);
      throw error;
    }
  }

  async updateCity(id: string, updates: any): Promise<any> {
    return { id, ...updates };
  }

  async launchCity(cityId: string): Promise<void> {
    // Placeholder for city launch
  }

  async getCityWaitlistByCity(city: string): Promise<any[]> {
    return [];
  }

  async getCityWaitlistByEmail(email: string): Promise<any> {
    return null;
  }

  async getCityByName(name: string): Promise<any> {
    return null;
  }

  async createCityWaitlistEntry(entry: any): Promise<any> {
    return { id: Math.random().toString(36).slice(-8), ...entry, createdAt: new Date() };
  }

  async updateBusinessTier(businessId: string, tier: string): Promise<Business | undefined> {
    const result = await this.updateBusiness(businessId, { tier: tier as any });
    
    if (result && (tier === 'tier2' || tier === 'tier3')) {
      // Track revenue for tier upgrades
      const tierPrices = { tier2: 999, tier3: 2999 }; // Prices in cents
      const revenue = tierPrices[tier as 'tier2' | 'tier3'];
      
      try {
        // Create a successful payment record to track revenue
        await db.insert(paymentIntents).values({
          id: `sim_${Date.now()}_${businessId}`,
          businessId: businessId,
          amount: revenue,
          status: 'succeeded',
          tier,
          created: Math.floor(Date.now() / 1000),
          description: `Admin tier upgrade to ${tier === 'tier2' ? 'Enhanced' : 'Featured'}`,
          metadata: JSON.stringify({ businessId, tier, source: 'admin_upgrade' })
        });
        console.log(`💰 Revenue tracked: $${revenue/100} for ${tier} upgrade (Business: ${result.name})`);
      } catch (error) {
        console.error('Failed to track tier upgrade revenue:', error);
      }
    }
    
    return result;
  }

  // Admin Account Methods
  async createAdminAccount(admin: InsertAdminAccount): Promise<AdminAccount> {
    const id = randomUUID();
    const now = new Date();
    
    const [newAdmin] = await db.insert(adminAccounts).values({
      ...admin,
      id,
      createdAt: now,
      updatedAt: now
    }).returning();
    
    return newAdmin;
  }

  async getAdminAccount(id: string): Promise<AdminAccount | undefined> {
    const [admin] = await db.select().from(adminAccounts).where(eq(adminAccounts.id, id));
    return admin;
  }

  async getAdminAccountByUsername(username: string): Promise<AdminAccount | undefined> {
    const [admin] = await db.select().from(adminAccounts).where(eq(adminAccounts.username, username));
    return admin;
  }

  async getAdminAccountByEmail(email: string): Promise<AdminAccount | undefined> {
    const [admin] = await db.select().from(adminAccounts).where(eq(adminAccounts.email, email));
    return admin;
  }

  async updateAdminAccount(id: string, updates: Partial<AdminAccount>): Promise<AdminAccount | undefined> {
    const [updatedAdmin] = await db.update(adminAccounts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adminAccounts.id, id))
      .returning();
    
    return updatedAdmin;
  }

  async deactivateAdminAccount(id: string): Promise<boolean> {
    const result = await db.update(adminAccounts)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(adminAccounts.id, id))
      .returning();
    
    return result.length > 0;
  }

  async getAllAdminAccounts(): Promise<AdminAccount[]> {
    return await db.select().from(adminAccounts).where(eq(adminAccounts.isActive, true));
  }

  async getAdminAccounts(): Promise<AdminAccount[]> {
    return await db.select().from(adminAccounts).where(eq(adminAccounts.isActive, true));
  }

  async getAllCategories(): Promise<Category[]> {
    // Use raw SQL query to avoid import issues
    const result = await db.execute(sql`SELECT * FROM categories ORDER BY name ASC`);
    return result as Category[];
  }

  // Category Statistics Management
  async getCategoryStats(): Promise<CategoryStats[]> {
    return await db.select().from(categoryStats).orderBy(categoryStats.categoryName);
  }

  async getCategoryStatsById(id: string): Promise<CategoryStats | undefined> {
    const [stats] = await db.select().from(categoryStats).where(eq(categoryStats.id, id));
    return stats;
  }

  async createCategoryStats(data: InsertCategoryStats): Promise<CategoryStats> {
    const [newStats] = await db.insert(categoryStats).values({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return newStats;
  }

  async updateCategoryStats(id: string, data: Partial<InsertCategoryStats>): Promise<CategoryStats> {
    const [updatedStats] = await db.update(categoryStats)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(categoryStats.id, id))
      .returning();
    return updatedStats;
  }

  async deleteCategoryStats(id: string): Promise<void> {
    await db.delete(categoryStats).where(eq(categoryStats.id, id));
  }

  async generateAutomatedCategoryStats(): Promise<CategoryStats[]> {
    const { ALL_CATEGORIES } = await import("@shared/home-config");
    const updatedStats: CategoryStats[] = [];

    for (const category of ALL_CATEGORIES) {
      // Get actual count from businesses table
      const [countResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(businessTable)
        .where(eq(businessTable.category, category.name));
      
      const actualCount = countResult?.count || 0;

      // Check if category stat already exists
      const existingStat = await this.getCategoryStatsById(category.id);
      
      if (existingStat) {
        // Update existing stat with automatic mode and actual count
        const updated = await this.updateCategoryStats(existingStat.id, {
          listingCount: actualCount,
          isManualMode: false,
          updatedBy: 'system'
        });
        updatedStats.push(updated);
      } else {
        // Create new stat with actual count
        const created = await this.createCategoryStats({
          categoryId: category.id,
          categoryName: category.name,
          listingCount: actualCount,
          isManualMode: false,
          updatedBy: 'system'
        });
        updatedStats.push(created);
      }
    }

    return updatedStats;
  }

  // Advertising Stats methods
  async getAdvertisingStats(): Promise<Array<{ key: string; label: string; value: string }>> {
    const stats = await this.getPlatformStats();
    
    if (!stats) {
      // Return default advertising stats
      return [
        { key: 'monthlyActiveUsers', label: 'Monthly Active Users', value: '2.3M+' },
        { key: 'citiesCovered', label: 'Cities Covered', value: '156' },
        { key: 'businessListings', label: 'Business Listings', value: '43K+' },
        { key: 'monthlyPageViews', label: 'Monthly Page Views', value: '8.7M+' },
      ];
    }

    return [
      { key: 'monthlyActiveUsers', label: 'Monthly Active Users', value: stats.monthlyActiveUsers || '2.3M+' },
      { key: 'citiesCovered', label: 'Cities Covered', value: stats.citiesCovered || '156' },
      { key: 'businessListings', label: 'Business Listings', value: stats.businessListings || '43K+' },
      { key: 'monthlyPageViews', label: 'Monthly Page Views', value: stats.monthlyPageViews || '8.7M+' },
    ];
  }

  async updateAdvertisingStat(key: string, value: string): Promise<{ key: string; label: string; value: string }> {
    const existing = await this.getPlatformStats();
    
    if (!existing) {
      // Create new stats record
      const newStats = await db
        .insert(platformStatsTable)
        .values({
          [key]: value,
          lastUpdated: new Date(),
          updatedBy: 'admin'
        } as any)
        .returning();
    } else {
      // Update existing stats
      await db
        .update(platformStatsTable)
        .set({
          [key]: value,
          lastUpdated: new Date(),
          updatedBy: 'admin'
        })
        .where(eq(platformStatsTable.id, existing.id));
    }

    const labels: { [key: string]: string } = {
      'monthlyActiveUsers': 'Monthly Active Users',
      'citiesCovered': 'Cities Covered', 
      'businessListings': 'Business Listings',
      'monthlyPageViews': 'Monthly Page Views'
    };

    return { key, label: labels[key] || key, value };
  }

  // ===== EMAIL SETTINGS MANAGEMENT =====

  async getEmailSettings(): Promise<EmailSettings> {
    // Try to get existing settings, or create default if none exist
    const [existingSettings] = await db
      .select()
      .from(emailSettings)
      .limit(1);

    if (existingSettings) {
      return existingSettings;
    }

    // Create default settings if none exist
    const [newSettings] = await db
      .insert(emailSettings)
      .values({
        fromEmail: "contact@nextupnearme.com",
        inboundEmail: "contact@nextupnearme.com",
      })
      .returning();

    return newSettings;
  }

  async updateEmailSettings(settings: Partial<EmailSettings>): Promise<EmailSettings> {
    // Get existing settings first
    const existingSettings = await this.getEmailSettings();

    // Update the settings
    const [updatedSettings] = await db
      .update(emailSettings)
      .set({
        ...settings,
        updatedAt: new Date(),
      })
      .where(eq(emailSettings.id, existingSettings.id))
      .returning();

    return updatedSettings;
  }

  // ===== INBOUND EMAIL MANAGEMENT =====

  async createInboundEmail(email: InsertInboundEmail): Promise<InboundEmail> {
    const [newEmail] = await db.insert(inboundEmails).values(email).returning();
    return newEmail;
  }

  async getInboundEmails(filters?: {
    isRead?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<InboundEmail[]> {
    let query = db.select().from(inboundEmails);
    
    if (filters?.isRead !== undefined) {
      query = query.where(eq(inboundEmails.isRead, filters.isRead));
    }
    
    query = query.orderBy(desc(inboundEmails.receivedAt));
    
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }
    
    return await query;
  }

  async getInboundEmail(id: string): Promise<InboundEmail | undefined> {
    const [email] = await db.select().from(inboundEmails).where(eq(inboundEmails.id, id));
    return email;
  }

  async markEmailAsRead(id: string): Promise<InboundEmail | undefined> {
    const [updatedEmail] = await db
      .update(inboundEmails)
      .set({ 
        isRead: true, 
        readAt: new Date() 
      })
      .where(eq(inboundEmails.id, id))
      .returning();
    return updatedEmail;
  }

  async markEmailAsReplied(id: string): Promise<InboundEmail | undefined> {
    const [updatedEmail] = await db
      .update(inboundEmails)
      .set({ 
        isReplied: true, 
        repliedAt: new Date() 
      })
      .where(eq(inboundEmails.id, id))
      .returning();
    return updatedEmail;
  }

  async getInboundEmailStats(): Promise<{
    total: number;
    unread: number;
    replied: number;
  }> {
    const [totalCount] = await db.select({ count: count() }).from(inboundEmails);
    const [unreadCount] = await db
      .select({ count: count() })
      .from(inboundEmails)
      .where(eq(inboundEmails.isRead, false));
    const [repliedCount] = await db
      .select({ count: count() })
      .from(inboundEmails)
      .where(eq(inboundEmails.isReplied, true));

    return {
      total: totalCount.count,
      unread: unreadCount.count,
      replied: repliedCount.count,
    };
  }

  // About Page Statistics methods
  async getAboutPageStats(): Promise<AboutPageStats | null> {
    try {
      const [stats] = await db.select().from(aboutPageStats).limit(1);
      return stats || null;
    } catch (error) {
      console.error('Error fetching about page stats:', error);
      return null;
    }
  }

  async updateAboutPageStats(stats: Partial<InsertAboutPageStats>, updatedBy?: string): Promise<AboutPageStats> {
    try {
      const existing = await this.getAboutPageStats();
      
      if (existing) {
        const [updated] = await db
          .update(aboutPageStats)
          .set({
            ...stats,
            updatedBy,
            lastUpdated: new Date()
          })
          .where(eq(aboutPageStats.id, existing.id))
          .returning();
        return updated;
      } else {
        const [created] = await db
          .insert(aboutPageStats)
          .values({
            ...stats,
            updatedBy,
            lastUpdated: new Date()
          })
          .returning();
        return created;
      }
    } catch (error) {
      console.error('Error updating about page stats:', error);
      throw error;
    }
  }

  async getLiveAboutPageStats(): Promise<Partial<AboutPageStats>> {
    try {
      // Calculate live statistics from database
      const [businessCount] = await db
        .select({ count: count() })
        .from(businessTable);

      const [cityCount] = await db
        .select({ count: count() })
        .from(cities)
        .where(eq(cities.isActive, true));

      const [subscriberCount] = await db
        .select({ count: count() })
        .from(monthlyDigestsTable)
        .where(sql`created_at >= NOW() - INTERVAL '7 days'`);

      // Events this month (businesses with opening dates this month)
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const endOfMonth = new Date(startOfMonth);
      endOfMonth.setMonth(endOfMonth.getMonth() + 1);
      
      const [eventsCount] = await db
        .select({ count: count() })
        .from(businessTable)
        .where(and(
          sql`opening_date >= ${startOfMonth}`,
          sql`opening_date < ${endOfMonth}`,
          eq(businessTable.listingType, 'event')
        ));

      return {
        totalListings: businessCount.count || 0,
        totalCities: cityCount.count || 0,
        weeklySubscribers: subscriberCount.count || 0,
        eventsThisMonth: eventsCount.count || 0
      };
    } catch (error) {
      console.error('Error calculating live about page stats:', error);
      return {
        totalListings: 0,
        totalCities: 0,
        weeklySubscribers: 0,
        eventsThisMonth: 0
      };
    }
  }

  async updateBusinessTier(businessId: string, tier: 'tier2' | 'tier3'): Promise<Business | undefined> {
    try {
      const { businesses } = await import('@shared/schema');
      
      // Get current business for Featured tier checks
      const currentBusiness = await db
        .select()
        .from(businesses)
        .where(eq(businesses.id, businessId))
        .limit(1);

      if (!currentBusiness.length) {
        console.error(`Business ${businessId} not found for tier update`);
        return undefined;
      }

      const business = currentBusiness[0];

      // ENFORCE FEATURED LIMITS FOR ALL TIER3 UPGRADES
      if (tier === 'tier3') {
        const MAX_FEATURED_PER_CATEGORY_CITY = 1;
        
        // Use same SQL query as createBusiness for consistency
        const currentFeaturedCount = await db.execute(sql`
          SELECT COUNT(*)::int as count 
          FROM businesses 
          WHERE TRIM(LOWER(city)) = TRIM(LOWER(${business.city}))
            AND category = ${business.category}
            AND tier = 'tier3'
            AND id != ${businessId}
            AND status IN ('live', 'pending', 'featured', 'approved', 'flagged')
        `);
        
        const count = Number(currentFeaturedCount.rows[0]?.count || 0);
        if (count >= MAX_FEATURED_PER_CATEGORY_CITY) {
          console.log(`❌ ADMIN BLOCKED: ${business.city}/${business.category} already has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
          throw new Error(`Featured slot unavailable. Only ${MAX_FEATURED_PER_CATEGORY_CITY} Featured listing allowed per city/category in ${business.city}.`);
        }
        
        console.log(`✅ Admin Featured upgrade allowed: ${business.city}/${business.category} has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
      }
      
      const [updatedBusiness] = await db.update(businesses)
        .set({ 
          tier,
          isFeatured: tier === 'tier3',
          status: tier === 'tier3' ? 'featured' : 'live'
        })
        .where(eq(businesses.id, businessId))
        .returning();
      
      console.log(`✅ ADMIN: Business ${business.name} upgraded to ${tier}`);
      return updatedBusiness;
    } catch (error) {
      console.error('Error updating business tier:', error);
      throw error;
    }
  }

  // Fix Featured tier duplicates by downgrading excess businesses
  async fixFeaturedDuplicates(): Promise<void> {
    try {
      console.log('🔧 Starting Featured tier duplicate cleanup...');
      
      // Get all Featured businesses
      const featuredBusinesses = await db
        .select()
        .from(businesses)
        .where(eq(businesses.tier, 'tier3'))
        .orderBy(businesses.submittedAt); // Keep oldest first
      
      // Group by city + category
      const grouped = new Map<string, typeof featuredBusinesses>();
      
      for (const business of featuredBusinesses) {
        const key = `${business.city.toLowerCase().trim()}-${business.category}`;
        if (!grouped.has(key)) {
          grouped.set(key, []);
        }
        grouped.get(key)!.push(business);
      }
      
      let downgraded = 0;
      
      // For each group with multiple Featured businesses, downgrade extras
      for (const [key, group] of grouped) {
        if (group.length > 1) {
          console.log(`📍 Found ${group.length} Featured in ${key}, keeping oldest`);
          
          // Keep first (oldest), downgrade the rest
          for (let i = 1; i < group.length; i++) {
            const business = group[i];
            await db
              .update(businesses)
              .set({ 
                tier: 'tier2',
                isFeatured: false,
                status: 'live'
              })
              .where(eq(businesses.id, business.id));
            
            console.log(`⬇️ Downgraded ${business.name} from Featured to Enhanced`);
            downgraded++;
          }
        }
      }
      
      console.log(`✅ Featured cleanup complete: ${downgraded} businesses downgraded`);
    } catch (error) {
      console.error('❌ Error fixing Featured duplicates:', error);
    }
  }

  async updatePaymentIntentStatus(paymentIntentId: string, status: string, businessName?: string): Promise<void> {
    try {
      const { paymentIntents } = await import('@shared/schema');
      
      await db.update(paymentIntents)
        .set({ 
          status,
          ...(businessName && { businessName })
        })
        .where(eq(paymentIntents.paymentIntentId, paymentIntentId));
      
      console.log(`Updated payment intent ${paymentIntentId} to status: ${status}${businessName ? ` for business: ${businessName}` : ''}`);
    } catch (error) {
      console.error('Error updating payment intent status:', error);
    }
  }

  async getBusinessByToken(token: string): Promise<Business | undefined> {
    // Simple implementation - in production this should use proper JWT validation
    try {
      const business = await db.select()
        .from(businesses)
        .where(eq(businesses.businessPassword, token))
        .limit(1);
      return business[0];
    } catch (error) {
      console.error('Error getting business by token:', error);
      return undefined;
    }
  }

  async getAllBusinesses(): Promise<Business[]> {
    return await this.getBusinesses();
  }

  async storePasswordResetToken(businessId: string, token: string, expiry: Date): Promise<void> {
    // Simple implementation - store in business record for now
    try {
      await db.update(businesses)
        .set({ businessPassword: token })
        .where(eq(businesses.id, businessId));
    } catch (error) {
      console.error('Error storing password reset token:', error);
    }
  }

  async createPaymentIntent(paymentData: any): Promise<{ id: string; client_secret: string }> {
    try {
      // Save payment intent to database for admin tracking
      await db.insert(paymentIntents).values({
        id: paymentData.id,
        businessId: paymentData.businessId,
        amount: paymentData.amount,
        status: paymentData.status || 'pending',
        tier: paymentData.tier,
        created: paymentData.created || Math.floor(Date.now() / 1000),
        description: paymentData.description || '',
        metadata: paymentData.metadata || '{}'
      });
      
      console.log(`💰 Payment intent saved: ${paymentData.id} - $${paymentData.amount/100} for business ${paymentData.businessId}`);
      
      return {
        id: paymentData.id,
        client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`
      };
    } catch (error) {
      console.error('Error creating payment intent:', error);
      // Return mock values if database fails to prevent webhook crashes
      return {
        id: paymentData.id || `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`
      };
    }
  }

  async upgradeBusiness(businessId: string, tier: 'tier2' | 'tier3'): Promise<Business | undefined> {
    return await this.updateBusinessTier(businessId, tier);
  }

  // Business Spotlights
  async getBusinessSpotlights(): Promise<BusinessSpotlight[]> {
    try {
      const spotlights = await db.select().from(businessSpotlights).orderBy(desc(businessSpotlights.createdAt));
      return spotlights;
    } catch (error) {
      console.error('Error fetching business spotlights:', error);
      return [];
    }
  }

  async getBusinessSpotlight(id: string): Promise<BusinessSpotlight | undefined> {
    try {
      const spotlight = await db.select()
        .from(businessSpotlights)
        .where(eq(businessSpotlights.id, id))
        .limit(1);
      return spotlight[0];
    } catch (error) {
      console.error('Error fetching business spotlight:', error);
      return undefined;
    }
  }

  async getActiveBusinessSpotlight(monthYear?: string): Promise<BusinessSpotlight | undefined> {
    try {
      let query = db.select()
        .from(businessSpotlights)
        .where(eq(businessSpotlights.isActive, true));
      
      if (monthYear) {
        query = query.where(eq(businessSpotlights.monthYear, monthYear));
      }
      
      const spotlight = await query
        .orderBy(desc(businessSpotlights.displayOrder), desc(businessSpotlights.createdAt))
        .limit(1);
      
      return spotlight[0];
    } catch (error) {
      console.error('Error fetching active business spotlight:', error);
      return undefined;
    }
  }

  async createBusinessSpotlight(spotlight: InsertBusinessSpotlight): Promise<BusinessSpotlight> {
    try {
      const id = randomUUID();
      const now = new Date();
      const newSpotlight: BusinessSpotlight = {
        ...spotlight,
        id,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.insert(businessSpotlights).values(newSpotlight);
      return newSpotlight;
    } catch (error) {
      console.error('Error creating business spotlight:', error);
      throw error;
    }
  }

  async updateBusinessSpotlight(id: string, updates: Partial<BusinessSpotlight>): Promise<BusinessSpotlight | undefined> {
    try {
      const updatedSpotlight = {
        ...updates,
        updatedAt: new Date(),
      };
      
      await db.update(businessSpotlights)
        .set(updatedSpotlight)
        .where(eq(businessSpotlights.id, id));
      
      return await this.getBusinessSpotlight(id);
    } catch (error) {
      console.error('Error updating business spotlight:', error);
      return undefined;
    }
  }

  async deleteBusinessSpotlight(id: string): Promise<boolean> {
    try {
      await db.delete(businessSpotlights).where(eq(businessSpotlights.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting business spotlight:', error);
      return false;
    }
  }

  async generateAutoSpotlight(monthYear: string): Promise<BusinessSpotlight | null> {
    try {
      // Get spotlight city settings for this month
      const citySettings = await this.getSpotlightCitySettingsByMonth(monthYear);
      if (!citySettings || !citySettings.autoGenerationEnabled) {
        console.log(`No auto-generation enabled for ${monthYear}`);
        return null;
      }

      // Get businesses from the target city
      const allBusinesses = await this.getBusinesses();
      const cityBusinesses = allBusinesses.filter(business => 
        business.city?.toLowerCase().includes(citySettings.targetCity.toLowerCase()) ||
        (citySettings.targetState && business.state?.toLowerCase().includes(citySettings.targetState.toLowerCase()))
      );

      // Filter for good candidates (approved, with description, etc.)
      const candidates = cityBusinesses.filter(business => 
        business.status === 'approved' || 
        business.status === 'live' || 
        business.status === 'featured' || 
        business.tier === 'tier2' || 
        business.tier === 'tier3'
      );

      if (candidates.length === 0) {
        console.log(`No suitable businesses found in ${citySettings.targetCity}`);
        return null;
      }

      // Randomly select a business
      const selectedBusiness = candidates[Math.floor(Math.random() * candidates.length)];
      
      // Generate auto-spotlight content
      const autoSpotlight = await this.createBusinessSpotlight({
        businessId: selectedBusiness.id,
        businessName: selectedBusiness.name,
        location: `${selectedBusiness.address}, ${selectedBusiness.city}, ${selectedBusiness.state}`,
        businessDescription: selectedBusiness.description || selectedBusiness.genericDescription || `${selectedBusiness.name} is a local ${selectedBusiness.category.toLowerCase()} business in ${selectedBusiness.city}.`,
        ownerName: selectedBusiness.ownerName,
        qaContent: null, // Auto-generated spotlights don't have Q&A
        photoUrl: selectedBusiness.images?.[0] || null, // Use first business image if available
        photoAltText: selectedBusiness.images?.[0] ? `Photo of ${selectedBusiness.name}` : null,
        monthYear,
        isActive: true,
        isAutoGenerated: true,
        displayOrder: 0,
        createdBy: 'auto-system'
      });

      // Update city settings last generated timestamp
      await this.updateSpotlightCitySettings(citySettings.id, {
        lastGeneratedAt: new Date()
      });

      console.log(`Auto-generated spotlight for ${selectedBusiness.name} from ${citySettings.targetCity}`);
      return autoSpotlight;

    } catch (error) {
      console.error('Error generating auto spotlight:', error);
      return null;
    }
  }

  // Spotlight City Settings methods
  async getSpotlightCitySettings(): Promise<SpotlightCitySettings[]> {
    try {
      const settings = await db.select().from(spotlightCitySettings).orderBy(desc(spotlightCitySettings.createdAt));
      return settings;
    } catch (error) {
      console.error('Error fetching spotlight city settings:', error);
      return [];
    }
  }

  async getSpotlightCitySettingsByMonth(monthYear: string): Promise<SpotlightCitySettings | undefined> {
    try {
      const settings = await db.select()
        .from(spotlightCitySettings)
        .where(eq(spotlightCitySettings.monthYear, monthYear))
        .limit(1);
      return settings[0];
    } catch (error) {
      console.error('Error fetching spotlight city settings by month:', error);
      return undefined;
    }
  }

  async createSpotlightCitySettings(settings: InsertSpotlightCitySettings): Promise<SpotlightCitySettings> {
    try {
      const id = randomUUID();
      const now = new Date();
      const newSettings: SpotlightCitySettings = {
        ...settings,
        id,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.insert(spotlightCitySettings).values(newSettings);
      return newSettings;
    } catch (error) {
      console.error('Error creating spotlight city settings:', error);
      throw error;
    }
  }

  async updateSpotlightCitySettings(id: string, updates: Partial<SpotlightCitySettings>): Promise<SpotlightCitySettings | undefined> {
    try {
      const updatedSettings = {
        ...updates,
        updatedAt: new Date(),
      };
      
      await db.update(spotlightCitySettings)
        .set(updatedSettings)
        .where(eq(spotlightCitySettings.id, id));
      
      // Get the updated record
      const settings = await db.select()
        .from(spotlightCitySettings)
        .where(eq(spotlightCitySettings.id, id))
        .limit(1);
      
      return settings[0];
    } catch (error) {
      console.error('Error updating spotlight city settings:', error);
      return undefined;
    }
  }

  async deleteSpotlightCitySettings(id: string): Promise<boolean> {
    try {
      await db.delete(spotlightCitySettings).where(eq(spotlightCitySettings.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting spotlight city settings:', error);
      return false;
    }
  }
}

export const storage = new DatabaseStorage();
