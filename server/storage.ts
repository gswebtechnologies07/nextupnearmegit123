import { type User, type InsertUser, type Business, type InsertBusiness, type Notification, type InsertNotification, type WeeklyDigest, type InsertWeeklyDigest } from "@shared/schema";
import { randomUUID } from "crypto";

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
  }): Promise<Business[]>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: string, updates: Partial<Business>): Promise<Business | undefined>;
  deleteBusiness(id: string): Promise<boolean>;
  
  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByBusiness(businessId: string): Promise<Notification[]>;
  getNotificationsByEmail(email: string): Promise<Notification[]>;
  
  // Weekly Digests
  createWeeklyDigest(digest: InsertWeeklyDigest): Promise<WeeklyDigest>;
  getWeeklyDigestsByCity(city: string): Promise<WeeklyDigest[]>;
  getWeeklyDigestByEmail(email: string, city: string): Promise<WeeklyDigest | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private businesses: Map<string, Business>;
  private notifications: Map<string, Notification>;
  private weeklyDigests: Map<string, WeeklyDigest>;

  constructor() {
    this.users = new Map();
    this.businesses = new Map();
    this.notifications = new Map();
    this.weeklyDigests = new Map();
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

    // Sort by featured first, then by submission date
    businesses.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

    if (filters.limit) {
      businesses = businesses.slice(0, filters.limit);
    }

    return businesses;
  }

  async createBusiness(insertBusiness: InsertBusiness): Promise<Business> {
    const id = randomUUID();
    const now = new Date();
    const business: Business = {
      ...insertBusiness,
      id,
      status: "approved", // Auto-approve for demo
      submittedAt: now,
      expiresAt: insertBusiness.openingDate ? 
        new Date(new Date(insertBusiness.openingDate).getTime() + 30 * 24 * 60 * 60 * 1000) : // 30 days after opening
        new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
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

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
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

  async createWeeklyDigest(insertWeeklyDigest: InsertWeeklyDigest): Promise<WeeklyDigest> {
    const id = randomUUID();
    const digest: WeeklyDigest = {
      ...insertWeeklyDigest,
      id,
      createdAt: new Date(),
    };
    this.weeklyDigests.set(id, digest);
    return digest;
  }

  async getWeeklyDigestsByCity(city: string): Promise<WeeklyDigest[]> {
    return Array.from(this.weeklyDigests.values()).filter(
      d => d.city.toLowerCase() === city.toLowerCase() && d.isActive
    );
  }

  async getWeeklyDigestByEmail(email: string, city: string): Promise<WeeklyDigest | undefined> {
    return Array.from(this.weeklyDigests.values()).find(
      d => d.email === email && d.city.toLowerCase() === city.toLowerCase() && d.isActive
    );
  }
}

export const storage = new MemStorage();
