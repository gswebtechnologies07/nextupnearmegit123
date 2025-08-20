import { Router } from 'express';
import { db } from '../db';
import { businesses, weeklyDigests, featuredAlerts, cities, insertCitySchema } from '@shared/schema';
import { eq, and, sql, count, ilike, or } from 'drizzle-orm';
import { statusManager } from '../status-manager';

const router = Router();

// Admin Statistics API - Real data for dashboard
router.get('/stats', async (req, res) => {
  try {
    // Get business counts by status
    const statusCounts = await db
      .select({
        status: businesses.status,
        count: count()
      })
      .from(businesses)
      .groupBy(businesses.status);
    
    const stats = statusCounts.reduce((acc, stat) => {
      acc[stat.status] = stat.count;
      return acc;
    }, {} as Record<string, number>);

    // Get total counts
    const totalListings = await db.select({ count: count() }).from(businesses);
    const weeklySubscribers = await db.select({ count: count() }).from(weeklyDigests);
    
    // Get unique cities count
    const uniqueCities = await db
      .selectDistinct({ city: businesses.city })
      .from(businesses)
      .where(sql`${businesses.city} IS NOT NULL AND ${businesses.city} != ''`);

    // Calculate revenue (mock for now - will be real when Stripe is integrated)
    const featuredCount = stats['featured'] || 0;
    const enhancedCount = stats['enhanced'] || 0;
    const totalRevenue = (featuredCount * 29.99) + (enhancedCount * 9.99);

    const adminStats = {
      totalListings: totalListings[0].count,
      liveListings: stats['approved'] || 0,
      featuredListings: stats['featured'] || 0,
      comingSoonListings: stats['coming_soon'] || 0,
      recentlyOpenedListings: stats['recently_opened'] || 0,
      pendingListings: stats['pending'] || 0,
      expiredListings: stats['expired'] || 0,
      flaggedListings: stats['flagged'] || 0,
      underReviewListings: stats['under_review'] || 0,
      totalUsers: 0, // Will track when user system is implemented
      totalCities: uniqueCities.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      weeklySubscribers: weeklySubscribers[0].count,
    };

    res.json(adminStats);
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Failed to fetch admin statistics' });
  }
});

// Status Management Routes
router.get('/businesses', async (req, res) => {
  try {
    const { status = 'all', search = '' } = req.query;
    
    let query = db.select().from(businesses);
    
    const conditions = [];
    
    if (status !== 'all') {
      conditions.push(eq(businesses.status, status as string));
    }
    
    if (search) {
      conditions.push(
        or(
          ilike(businesses.name, `%${search}%`),
          ilike(businesses.city, `%${search}%`),
          ilike(businesses.category, `%${search}%`)
        )
      );
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    const result = await query.orderBy(businesses.lastStatusChange);
    res.json(result);
  } catch (error) {
    console.error('Error fetching businesses:', error);
    res.status(500).json({ error: 'Failed to fetch businesses' });
  }
});

router.get('/status-stats', async (req, res) => {
  try {
    const stats = await db
      .select({
        status: businesses.status,
        count: count()
      })
      .from(businesses)
      .groupBy(businesses.status);
    
    const statsObject = stats.reduce((acc, stat) => {
      acc[stat.status] = stat.count;
      return acc;
    }, {} as Record<string, number>);
    
    res.json(statsObject);
  } catch (error) {
    console.error('Error fetching status stats:', error);
    res.status(500).json({ error: 'Failed to fetch status statistics' });
  }
});

router.post('/update-status', async (req, res) => {
  try {
    const { businessId, newStatus, reason, adminNotes } = req.body;
    
    if (!businessId || !newStatus) {
      return res.status(400).json({ error: 'Business ID and new status are required' });
    }
    
    // Update status using status manager
    const result = await statusManager.updateStatus({
      businessId,
      newStatus,
      reason,
      adminId: 'admin' // TODO: Get from authenticated admin user
    });
    
    // Update admin notes if provided
    if (adminNotes) {
      await db.update(businesses)
        .set({ adminNotes })
        .where(eq(businesses.id, businessId));
    }
    
    res.json(result);
  } catch (error) {
    console.error('Error updating business status:', error);
    res.status(500).json({ error: 'Failed to update business status' });
  }
});

router.post('/bulk-status-update', async (req, res) => {
  try {
    const { businessIds, newStatus, reason } = req.body;
    
    if (!businessIds || !Array.isArray(businessIds) || !newStatus) {
      return res.status(400).json({ error: 'Business IDs and new status are required' });
    }
    
    const results = [];
    for (const businessId of businessIds) {
      try {
        const result = await statusManager.updateStatus({
          businessId,
          newStatus,
          reason: reason || 'Bulk status update',
          adminId: 'admin'
        });
        results.push({ businessId, success: true, ...result });
      } catch (error: any) {
        results.push({ businessId, success: false, error: error.message });
      }
    }
    
    res.json({ results });
  } catch (error) {
    console.error('Error in bulk status update:', error);
    res.status(500).json({ error: 'Failed to perform bulk status update' });
  }
});

// Social Media Management Routes
router.get('/social-media', async (req, res) => {
  try {
    const { tier = 'all', search = '' } = req.query;
    
    let query = db.select({
      id: businesses.id,
      name: businesses.name,
      tier: businesses.tier,
      city: businesses.city,
      category: businesses.category,
      status: businesses.status,
      socialMedia: businesses.socialMedia,
    }).from(businesses);
    
    const conditions = [];
    
    if (tier !== 'all') {
      conditions.push(eq(businesses.tier, tier as string));
    }
    
    if (search) {
      conditions.push(
        or(
          ilike(businesses.name, `%${search}%`),
          ilike(businesses.city, `%${search}%`)
        )
      );
    }
    
    // Only include businesses that have some social media data
    conditions.push(sql`${businesses.socialMedia} IS NOT NULL`);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    const result = await query.orderBy(businesses.name);
    
    // Add computed socialMediaVisible field
    const enrichedResult = result.map(business => ({
      ...business,
      socialMediaVisible: business.tier !== 'free' // Tier 2+ are always visible, admin can override for free
    }));
    
    res.json(enrichedResult);
  } catch (error) {
    console.error('Error fetching social media data:', error);
    res.status(500).json({ error: 'Failed to fetch social media data' });
  }
});

router.get('/social-stats', async (req, res) => {
  try {
    // Count businesses with social media
    const totalWithSocial = await db
      .select({ count: count() })
      .from(businesses)
      .where(sql`${businesses.socialMedia} IS NOT NULL AND ${businesses.socialMedia} != '{}'`);
    
    // Count visible social media (tier2 and tier3)
    const visibleSocial = await db
      .select({ count: count() })
      .from(businesses)
      .where(
        and(
          sql`${businesses.socialMedia} IS NOT NULL`,
          sql`${businesses.tier} != 'free'`
        )
      );
    
    // Count hidden social media (free tier)
    const hiddenSocial = await db
      .select({ count: count() })
      .from(businesses)
      .where(
        and(
          sql`${businesses.socialMedia} IS NOT NULL`,
          eq(businesses.tier, 'free')
        )
      );
    
    // Count businesses with incomplete social profiles (less than 2 platforms)
    const allBusinesses = await db.select({
      socialMedia: businesses.socialMedia
    }).from(businesses).where(sql`${businesses.socialMedia} IS NOT NULL`);
    
    const needsUpdate = allBusinesses.filter(business => {
      if (!business.socialMedia) return true;
      const socialData = business.socialMedia as any;
      const filledPlatforms = Object.values(socialData).filter(value => value && typeof value === 'string' && value.trim() !== '').length;
      return filledPlatforms < 2;
    }).length;
    
    res.json({
      totalWithSocial: totalWithSocial[0]?.count || 0,
      visibleSocial: visibleSocial[0]?.count || 0,
      hiddenSocial: hiddenSocial[0]?.count || 0,
      needsUpdate
    });
  } catch (error) {
    console.error('Error fetching social stats:', error);
    res.status(500).json({ error: 'Failed to fetch social media statistics' });
  }
});

router.post('/update-social-media', async (req, res) => {
  try {
    const { businessId, socialMedia, forceVisible } = req.body;
    
    if (!businessId) {
      return res.status(400).json({ error: 'Business ID is required' });
    }
    
    const updateData: any = { socialMedia };
    
    // If forceVisible is set for a free tier business, we could add a flag
    // This would require adding a socialMediaForceVisible field to the schema
    if (forceVisible) {
      // For now, we'll handle this in the business logic
      // In a full implementation, you'd add a field to track admin overrides
    }
    
    await db.update(businesses)
      .set(updateData)
      .where(eq(businesses.id, businessId));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating social media:', error);
    res.status(500).json({ error: 'Failed to update social media' });
  }
});

router.post('/toggle-social-visibility', async (req, res) => {
  try {
    const { businessId, visible } = req.body;
    
    if (!businessId || typeof visible !== 'boolean') {
      return res.status(400).json({ error: 'Business ID and visibility flag are required' });
    }
    
    // In a full implementation, you'd add a socialMediaForceVisible field
    // For now, we'll add it to admin notes to track the override
    const business = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    
    if (!business.length) {
      return res.status(404).json({ error: 'Business not found' });
    }
    
    const currentNotes = business[0].adminNotes || '';
    const visibilityNote = visible ? '[SOCIAL_VISIBLE_OVERRIDE]' : '';
    const cleanNotes = currentNotes.replace('[SOCIAL_VISIBLE_OVERRIDE]', '').trim();
    const newNotes = visible ? `${cleanNotes} ${visibilityNote}`.trim() : cleanNotes;
    
    await db.update(businesses)
      .set({ adminNotes: newNotes })
      .where(eq(businesses.id, businessId));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling social visibility:', error);
    res.status(500).json({ error: 'Failed to toggle social media visibility' });
  }
});

// Category Management Routes
router.get('/flagged-categories', async (req, res) => {
  try {
    const { search = '' } = req.query;
    
    let query = db.select().from(businesses).where(eq(businesses.categoryFlagged, true));
    
    if (search) {
      query = query.where(
        or(
          ilike(businesses.name, `%${search}%`),
          ilike(businesses.category, `%${search}%`),
          ilike(businesses.city, `%${search}%`)
        )
      );
    }
    
    const result = await query.orderBy(businesses.submittedAt);
    res.json(result);
  } catch (error) {
    console.error('Error fetching flagged categories:', error);
    res.status(500).json({ error: 'Failed to fetch flagged categories' });
  }
});

router.get('/category-stats', async (req, res) => {
  try {
    const totalFlagged = await db
      .select({ count: count() })
      .from(businesses)
      .where(eq(businesses.categoryFlagged, true));
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const approvedToday = await db
      .select({ count: count() })
      .from(businesses)
      .where(
        and(
          eq(businesses.categoryFlagged, false),
          sql`${businesses.lastStatusChange} >= ${today.toISOString()}`
        )
      );
    
    res.json({
      totalFlagged: totalFlagged[0]?.count || 0,
      newCategories: totalFlagged[0]?.count || 0, // Same as flagged for now
      approvedToday: approvedToday[0]?.count || 0,
      rejectedToday: 0 // Would need rejected status tracking
    });
  } catch (error) {
    console.error('Error fetching category stats:', error);
    res.status(500).json({ error: 'Failed to fetch category statistics' });
  }
});

router.post('/category-action', async (req, res) => {
  try {
    const { businessId, categoryAction, adminNotes } = req.body;
    
    if (!businessId || !categoryAction) {
      return res.status(400).json({ error: 'Business ID and category action are required' });
    }
    
    let updateData: any = {
      categoryFlagged: false,
      lastStatusChange: new Date(),
    };
    
    if (adminNotes) {
      updateData.adminNotes = adminNotes;
    }
    
    switch (categoryAction) {
      case 'approve':
        updateData.status = 'approved';
        break;
      case 'reject':
        updateData.status = 'rejected';
        break;
      case 'flag':
        updateData.categoryFlagged = true;
        updateData.status = 'flagged';
        break;
    }
    
    await db.update(businesses)
      .set(updateData)
      .where(eq(businesses.id, businessId));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error processing category action:', error);
    res.status(500).json({ error: 'Failed to process category action' });
  }
});

// Automatic Status Processing Endpoint
router.post('/process-automatic-transitions', async (req, res) => {
  try {
    await statusManager.processAutomaticTransitions();
    res.json({ success: true, message: 'Automatic status transitions processed' });
  } catch (error) {
    console.error('Error processing automatic transitions:', error);
    res.status(500).json({ error: 'Failed to process automatic transitions' });
  }
});

// Manual Business Creation for Admin
router.post('/create-manual-business', async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      subcategory,
      address,
      city,
      state,
      zipCode,
      phone,
      email,
      website,
      openingDate,
      tier,
      status,
      socialMedia
    } = req.body;
    
    if (!name || !category || !address) {
      return res.status(400).json({ error: 'Name, category, and address are required' });
    }
    
    // Create business entry
    const [newBusiness] = await db.insert(businesses).values({
      name,
      description: description || `A new ${category.toLowerCase()} in ${city}`,
      category,
      subcategory: subcategory || category,
      address,
      city: city || 'Atlanta',
      state: state || 'GA',
      zipCode,
      phone,
      email,
      website,
      openingDate: openingDate ? new Date(openingDate) : null,
      tier: tier || 'free',
      status: status || 'approved',
      socialMedia: socialMedia || {},
      submittedAt: new Date(),
      lastStatusChange: new Date(),
      adminNotes: 'Created manually via admin console',
      categoryFlagged: false,
      isVerified: true
    }).returning();
    
    res.json({ 
      success: true, 
      business: newBusiness,
      message: 'Business created successfully' 
    });
  } catch (error) {
    console.error('Error creating manual business:', error);
    res.status(500).json({ error: 'Failed to create business' });
  }
});

// Popular Cities Management Routes
router.get('/popular-cities', async (req, res) => {
  try {
    const popularCities = await db
      .select()
      .from(cities)
      .where(eq(cities.isPopular, true))
      .orderBy(cities.popularOrder);
    
    res.json(popularCities);
  } catch (error) {
    console.error('Error fetching popular cities:', error);
    res.status(500).json({ error: 'Failed to fetch popular cities' });
  }
});

router.post('/popular-cities/toggle', async (req, res) => {
  try {
    const { cityId, isPopular } = req.body;
    
    if (!cityId || typeof isPopular !== 'boolean') {
      return res.status(400).json({ error: 'City ID and popular status are required' });
    }
    
    // If making popular, find the next order number
    let popularOrder = 0;
    if (isPopular) {
      const maxOrder = await db
        .select({ max: sql<number>`MAX(${cities.popularOrder})` })
        .from(cities)
        .where(eq(cities.isPopular, true));
      popularOrder = (maxOrder[0]?.max || 0) + 1;
    }
    
    await db
      .update(cities)
      .set({ 
        isPopular,
        popularOrder: isPopular ? popularOrder : 0,
        updatedAt: new Date()
      })
      .where(eq(cities.id, cityId));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling popular city:', error);
    res.status(500).json({ error: 'Failed to toggle popular city status' });
  }
});

router.post('/popular-cities/reorder', async (req, res) => {
  try {
    const { cityIds } = req.body;
    
    if (!Array.isArray(cityIds)) {
      return res.status(400).json({ error: 'City IDs array is required' });
    }
    
    // Update order for each city
    for (let i = 0; i < cityIds.length; i++) {
      await db
        .update(cities)
        .set({ 
          popularOrder: i + 1,
          updatedAt: new Date()
        })
        .where(eq(cities.id, cityIds[i]));
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error reordering popular cities:', error);
    res.status(500).json({ error: 'Failed to reorder popular cities' });
  }
});

router.get('/all-cities', async (req, res) => {
  try {
    const allCities = await db
      .select()
      .from(cities)
      .orderBy(cities.name);
    
    res.json(allCities);
  } catch (error) {
    console.error('Error fetching all cities:', error);
    res.status(500).json({ error: 'Failed to fetch cities' });
  }
});

router.post('/cities/add', async (req, res) => {
  try {
    const cityData = insertCitySchema.parse(req.body);
    
    const [newCity] = await db
      .insert(cities)
      .values(cityData)
      .returning();
    
    res.json(newCity);
  } catch (error) {
    console.error('Error adding city:', error);
    res.status(500).json({ error: 'Failed to add city' });
  }
});

// Seed initial cities for testing
router.post('/seed-cities', async (req, res) => {
  try {
    const sampleCities = [
      { name: 'Atlanta', state: 'GA', isLaunched: true, isActive: true, businessCount: 4 },
      { name: 'Austin', state: 'TX', isLaunched: true, isActive: true, businessCount: 0 },
      { name: 'Denver', state: 'CO', isLaunched: false, isActive: false, businessCount: 0 },
      { name: 'Portland', state: 'OR', isLaunched: false, isActive: false, businessCount: 0 },
      { name: 'Seattle', state: 'WA', isLaunched: false, isActive: false, businessCount: 0 },
      { name: 'San Francisco', state: 'CA', isLaunched: false, isActive: false, businessCount: 0 },
      { name: 'New York', state: 'NY', isLaunched: false, isActive: false, businessCount: 0 },
    ];

    // Check if cities already exist
    const existingCities = await db.select().from(cities);
    if (existingCities.length > 0) {
      return res.json({ message: 'Cities already seeded', count: existingCities.length });
    }

    // Insert cities
    const insertedCities = await db
      .insert(cities)
      .values(sampleCities)
      .returning();
    
    res.json({ 
      message: 'Cities seeded successfully', 
      count: insertedCities.length,
      cities: insertedCities 
    });
  } catch (error) {
    console.error('Error seeding cities:', error);
    res.status(500).json({ error: 'Failed to seed cities' });
  }
});

// Update business details
router.put('/businesses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    const { id: _, createdAt, updatedAt, ...cleanData } = updateData;
    
    const [updatedBusiness] = await db
      .update(businessListings)
      .set({
        ...cleanData,
        updatedAt: new Date(),
      })
      .where(eq(businessListings.id, id))
      .returning();
    
    if (!updatedBusiness) {
      return res.status(404).json({ error: 'Business not found' });
    }
    
    res.json(updatedBusiness);
  } catch (error) {
    console.error('Error updating business:', error);
    res.status(500).json({ error: 'Failed to update business' });
  }
});

// Category Management Routes
router.get('/categories', async (req, res) => {
  try {
    // For now, return hardcoded categories - you can implement actual DB later
    const categories = [
      {
        id: '1',
        name: 'Restaurants & Food',
        isPopular: true,
        subcategoryCount: 15,
        businessCount: 45,
        isActive: true
      },
      {
        id: '2', 
        name: 'Retail & Shopping',
        isPopular: true,
        subcategoryCount: 12,
        businessCount: 23,
        isActive: true
      },
      {
        id: '3',
        name: 'Health & Wellness',
        isPopular: false,
        subcategoryCount: 8,
        businessCount: 12,
        isActive: true
      }
    ];
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

router.get('/subcategories', async (req, res) => {
  try {
    const subcategories = [
      {
        id: '1',
        name: 'Italian Restaurant',
        categoryId: '1',
        categoryName: 'Restaurants & Food',
        isPopular: true,
        businessCount: 8,
        isActive: true
      },
      {
        id: '2',
        name: 'Coffee Shop',
        categoryId: '1', 
        categoryName: 'Restaurants & Food',
        isPopular: true,
        businessCount: 12,
        isActive: true
      }
    ];
    res.json(subcategories);
  } catch (error) {
    console.error('Error fetching subcategories:', error);
    res.status(500).json({ error: 'Failed to fetch subcategories' });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const { name } = req.body;
    // Implement category creation logic here
    const newCategory = {
      id: Date.now().toString(),
      name,
      isPopular: false,
      subcategoryCount: 0,
      businessCount: 0,
      isActive: true
    };
    res.json(newCategory);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// Featured Slot Management Routes
router.get('/featured-slots', async (req, res) => {
  try {
    const slots = [
      {
        id: '1',
        cityId: '1',
        cityName: 'Atlanta',
        categoryId: '1',
        categoryName: 'Restaurants & Food',
        subcategoryId: '1',
        subcategoryName: 'Italian Restaurant',
        businessId: null,
        businessName: null,
        isOccupied: false,
        startDate: null,
        endDate: null,
        holdUntil: null,
        isOnHold: false
      }
    ];
    res.json(slots);
  } catch (error) {
    console.error('Error fetching featured slots:', error);
    res.status(500).json({ error: 'Failed to fetch featured slots' });
  }
});

router.post('/featured-slots/assign', async (req, res) => {
  try {
    const { slotId, businessId, startDate, endDate } = req.body;
    // Implement slot assignment logic
    res.json({ success: true });
  } catch (error) {
    console.error('Error assigning slot:', error);
    res.status(500).json({ error: 'Failed to assign slot' });
  }
});

// Content Management Routes  
router.get('/content/home', async (req, res) => {
  try {
    const homeContent = {
      heroTitle: 'Find What\'s Opening Near You',
      heroSubtitle: 'Discover new businesses, restaurants, and events opening in your city before everyone else knows about them.',
      heroCtaText: 'Explore Your City',
      featuredCitiesTitle: 'Popular Cities',
      categoriesTitle: 'Browse by Category',
      statsTitle: 'NextUpNearMe by the Numbers'
    };
    res.json(homeContent);
  } catch (error) {
    console.error('Error fetching home content:', error);
    res.status(500).json({ error: 'Failed to fetch home content' });
  }
});

router.get('/content/pages', async (req, res) => {
  try {
    const pages = [
      {
        id: '1',
        slug: 'about',
        title: 'About NextUpNearMe',
        content: '# About NextUpNearMe\n\nWe help you discover what\'s opening near you...',
        metaDescription: 'Learn about NextUpNearMe and our mission to help you discover new businesses.',
        lastUpdated: new Date().toISOString()
      },
      {
        id: '2',
        slug: 'privacy',
        title: 'Privacy Policy',
        content: '# Privacy Policy\n\nYour privacy is important to us...',
        metaDescription: 'NextUpNearMe privacy policy and data handling practices.',
        lastUpdated: new Date().toISOString()
      }
    ];
    res.json(pages);
  } catch (error) {
    console.error('Error fetching static pages:', error);
    res.status(500).json({ error: 'Failed to fetch static pages' });
  }
});

router.put('/content/home', async (req, res) => {
  try {
    const content = req.body;
    // Implement home content update logic
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating home content:', error);
    res.status(500).json({ error: 'Failed to update home content' });
  }
});

export default router;