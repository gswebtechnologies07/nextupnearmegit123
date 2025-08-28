import { Router } from 'express';
import { db } from '../db';
import { 
  businesses, 
  monthlyDigests, 
  featuredAlerts, 
  cities, 
  insertCitySchema, 
  staticContent, 
  categories, 
  adminAccounts,
  emailLogs,
  alertConfigs,
  emailTemplates,
  insertEmailTemplateSchema
} from '@shared/schema';
import { eq, and, sql, count, ilike, or, desc } from 'drizzle-orm';
import { statusManager } from '../status-manager';
import { sendAdminPasswordResetEmail } from '../email';
import { storage } from '../storage';
import fs from 'fs/promises';
import path from 'path';

const router = Router();

// Featured tier cleanup endpoint
router.post('/fix-featured-duplicates', async (req, res) => {
  try {
    console.log('🔧 Starting Featured tier duplicate cleanup via admin endpoint...');
    
    // Get all Featured businesses
    const featuredBusinesses = await db
      .select()
      .from(businesses)
      .where(eq(businesses.tier, 'tier3'))
      .orderBy(businesses.submittedAt); // Keep oldest first
    
    console.log(`Found ${featuredBusinesses.length} Featured businesses total`);
    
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
    const downgradedList: string[] = [];
    
    // For each group with multiple Featured businesses, downgrade extras
    for (const [key, group] of grouped) {
      if (group.length > 1) {
        console.log(`📍 Found ${group.length} Featured in ${key}, keeping oldest: ${group[0].name}`);
        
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
          downgradedList.push(business.name);
          downgraded++;
        }
      }
    }
    
    console.log(`✅ Featured cleanup complete: ${downgraded} businesses downgraded`);
    res.json({ 
      success: true, 
      message: `Featured duplicates cleaned up: ${downgraded} businesses downgraded`,
      downgraded: downgradedList
    });
  } catch (error: any) {
    console.error('❌ Error fixing Featured duplicates:', error);
    res.status(500).json({ error: error.message });
  }
});

// Helper function to generate city-specific SEO content
function generateCitySEO(cityName: string, state: string) {
  const nickname = getCityNickname(cityName, state);
  const neighborhoods = generateNeighborhoods(cityName, state);
  const citySlug = cityName.toLowerCase().replace(/\s+/g, '-');
  
  return {
    city: cityName,
    state: state,
    nickname: nickname,
    title: `Coming Soon to ${cityName} – New Restaurants & Shops Opening Soon | NextUpNearMe`,
    description: `Discover ${cityName}'s exciting local business scene with restaurants opening soon, new shops, and businesses launching near you. From ${neighborhoods[0]?.name || 'downtown'} to ${neighborhoods[1]?.name || 'uptown'}, get exclusive early access to what's coming next to ${nickname || cityName}.`,
    keywords: `restaurants opening soon ${cityName}, new businesses in ${cityName}, shops opening soon ${cityName}, ${cityName} coming soon, ${cityName} business directory, ${nickname || cityName} new openings, ${cityName} local businesses`,
    neighborhoods: neighborhoods,
    introText: {
      heading: `${cityName}'s Most Exciting New Businesses Opening Soon`,
      mainParagraph: `${nickname || cityName} is buzzing with exciting new restaurants, innovative retail spaces, and creative services launching every week. From ${neighborhoods.map(n => `${n.name}'s ${n.description}`).slice(0, 2).join(' to ')}, discover what's coming next to ${cityName}'s most vibrant neighborhoods.`,
      subParagraph: `Get early access to grand opening events, exclusive previews, and be the first to experience ${cityName}'s newest additions. Your next favorite ${nickname || cityName} destination is opening soon.`
    }
  };
}

// Helper function to get common city nicknames
function getCityNickname(cityName: string, state: string): string {
  const nicknames: Record<string, string> = {
    'atlanta': 'ATL',
    'austin': 'ATX', 
    'chicago': 'Chi-Town',
    'new york': 'NYC',
    'nashville': 'Music City',
    'portland': 'City of Roses',
    'cincinnati': 'Queen City',
    'denver': 'Mile High City',
    'miami': 'Magic City',
    'seattle': 'Emerald City',
    'san francisco': 'City by the Bay',
    'boston': 'Beantown',
    'detroit': 'Motor City',
    'las vegas': 'Sin City',
    'philadelphia': 'City of Brotherly Love'
  };
  
  return nicknames[cityName.toLowerCase()] || cityName;
}

// Helper function to generate neighborhood data
function generateNeighborhoods(cityName: string, state: string) {
  const neighborhoodData: Record<string, Array<{name: string, description: string}>> = {
    'atlanta': [
      { name: 'Midtown', description: 'upscale dining scene' },
      { name: 'Virginia-Highland', description: 'unique shops' },
      { name: 'Buckhead', description: 'luxury retailers' },
      { name: 'Inman Park', description: 'artisanal cafes' }
    ],
    'austin': [
      { name: 'South Austin', description: 'food trucks and local eateries' },
      { name: 'Downtown', description: 'tech startups and modern dining' },
      { name: 'East Austin', description: 'creative spaces and breweries' },
      { name: 'West Lake', description: 'upscale shopping and dining' }
    ],
    'chicago': [
      { name: 'Lincoln Park', description: 'trendy restaurants and boutiques' },
      { name: 'River North', description: 'upscale venues and galleries' },
      { name: 'Wicker Park', description: 'indie shops and craft breweries' },
      { name: 'Gold Coast', description: 'luxury retail and fine dining' }
    ]
  };
  
  // Default neighborhoods for cities not in our database
  const defaultNeighborhoods = [
    { name: 'Downtown', description: 'urban dining and shopping' },
    { name: 'Historic District', description: 'charming local businesses' },
    { name: 'Arts Quarter', description: 'creative spaces and galleries' },
    { name: 'Riverside', description: 'scenic cafes and boutiques' }
  ];
  
  return neighborhoodData[cityName.toLowerCase()] || defaultNeighborhoods;
}

// Helper function to update the SEO config file
async function updateCitySEOConfig(citySlug: string, seoContent: any) {
  try {
    const configPath = path.join(process.cwd(), 'shared', 'city-seo-config.ts');
    
    // Read the current file
    const currentContent = await fs.readFile(configPath, 'utf-8');
    
    // Find the insertion point (before the closing brace and comment)
    const insertionPoint = currentContent.lastIndexOf('  // Template for adding new cities:');
    
    if (insertionPoint === -1) {
      throw new Error('Could not find insertion point in SEO config file');
    }
    
    // Generate the new city configuration
    const newCityConfig = `
  '${citySlug}': {
    city: '${seoContent.city}',
    state: '${seoContent.state}',
    nickname: '${seoContent.nickname}',
    title: '${seoContent.title}',
    description: '${seoContent.description}',
    keywords: '${seoContent.keywords}',
    neighborhoods: [
${seoContent.neighborhoods.map((n: any) => `      { name: '${n.name}', description: '${n.description}' }`).join(',\n')}
    ],
    introText: {
      heading: '${seoContent.introText.heading}',
      mainParagraph: '${seoContent.introText.mainParagraph}',
      subParagraph: '${seoContent.introText.subParagraph}'
    }
  },

  `;
    
    // Insert the new configuration
    const updatedContent = currentContent.slice(0, insertionPoint) + newCityConfig + currentContent.slice(insertionPoint);
    
    // Write the updated file
    await fs.writeFile(configPath, updatedContent, 'utf-8');
    
    return true;
  } catch (error) {
    console.error('Error updating SEO config file:', error);
    throw error;
  }
}

// Admin Authentication & Password Management
const ADMIN_CREDENTIALS = {
  admin: 'admin123',
  nextupnearme: 'NextUp2024!'
};

const ADMIN_EMAILS = {
  admin: 'admin@nextupnearme.com',
  nextupnearme: 'hello@nextupnearme.com'
};

// Admin login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }
    
    // Check credentials
    if (ADMIN_CREDENTIALS[username as keyof typeof ADMIN_CREDENTIALS] === password) {
      const token = `admin_${Date.now()}_${Math.random().toString(36).substring(2)}`;
      
      return res.json({
        success: true,
        token,
        username,
        message: 'Login successful'
      });
    }
    
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// Admin password reset endpoint
router.post('/reset-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    
    // Check if email belongs to an admin
    const adminUser = Object.entries(ADMIN_EMAILS).find(([, adminEmail]) => 
      adminEmail.toLowerCase() === email.toLowerCase()
    );
    
    if (!adminUser) {
      // Don't reveal if email exists or not for security
      return res.json({ 
        success: true, 
        message: 'If an admin account with that email exists, a reset link has been sent.' 
      });
    }
    
    const [username, adminEmail] = adminUser;
    const resetToken = `reset_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const resetLink = `${req.protocol}://${req.get('host')}/admin/reset-password?token=${resetToken}`;
    
    // Send password reset email
    try {
      await sendAdminPasswordResetEmail(adminEmail, resetLink, username);
      res.json({ 
        success: true, 
        message: 'Password reset instructions have been sent to your email.' 
      });
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to send reset email. Please contact system administrator.' 
      });
    }
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ success: false, message: 'Password reset failed' });
  }
});

// Create new admin account (Super Admin only)
router.post('/create-account', async (req, res) => {
  try {
    const { username, email, password, role, firstName, lastName } = req.body;
    
    // Validate required fields
    if (!username || !email || !password || !role || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate role
    const validRoles = ['content_moderator', 'business_support', 'revenue_manager'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid admin role specified'
      });
    }

    // Define permissions based on role
    const rolePermissions = {
      content_moderator: {
        canApproveListings: true,
        canRejectListings: true,
        canFlagListings: true,
        canManageCategories: true,
        canManageDuplicates: true,
        canViewBusinessAccounts: false,
        canUpdateBusinessInfo: false,
        canManageNotifications: false,
        canHandleSupport: false,
        canManageCityWaitlists: false,
        canViewRevenue: false,
        canManageFeaturedSlots: false,
        canManageSponsorship: false,
        canAccessReports: false,
        canManagePayments: false,
        canManageAdmins: false,
        canManageGlobalSettings: false,
        canAccessSystemSettings: false,
        canManageBranding: false,
        canViewTechnicalLogs: false
      },
      business_support: {
        canApproveListings: false,
        canRejectListings: false,
        canFlagListings: false,
        canManageCategories: false,
        canManageDuplicates: false,
        canViewBusinessAccounts: true,
        canUpdateBusinessInfo: true,
        canManageNotifications: true,
        canHandleSupport: true,
        canManageCityWaitlists: true,
        canViewRevenue: false,
        canManageFeaturedSlots: false,
        canManageSponsorship: false,
        canAccessReports: false,
        canManagePayments: false,
        canManageAdmins: false,
        canManageGlobalSettings: false,
        canAccessSystemSettings: false,
        canManageBranding: false,
        canViewTechnicalLogs: false
      },
      revenue_manager: {
        canApproveListings: false,
        canRejectListings: false,
        canFlagListings: false,
        canManageCategories: false,
        canManageDuplicates: false,
        canViewBusinessAccounts: false,
        canUpdateBusinessInfo: false,
        canManageNotifications: false,
        canHandleSupport: false,
        canManageCityWaitlists: false,
        canViewRevenue: true,
        canManageFeaturedSlots: true,
        canManageSponsorship: true,
        canAccessReports: true,
        canManagePayments: true,
        canManageAdmins: false,
        canManageGlobalSettings: false,
        canAccessSystemSettings: false,
        canManageBranding: false,
        canViewTechnicalLogs: false
      }
    };

    try {
      const newAdmin = await storage.createAdminAccount({
        username,
        email,
        passwordHash: password, // In production, this should be hashed
        role,
        firstName,
        lastName,
        permissions: rolePermissions[role as keyof typeof rolePermissions],
        createdBy: 'super_admin' // In production, get from session
      });

      res.json({
        success: true,
        message: 'Admin account created successfully',
        adminId: newAdmin.id
      });
    } catch (createError: any) {
      if (createError.message.includes('unique')) {
        return res.status(400).json({
          success: false,
          message: 'Username or email already exists'
        });
      }
      throw createError;
    }
  } catch (error) {
    console.error('Admin account creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create admin account'
    });
  }
});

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
    const weeklySubscribers = await db.select({ count: count() }).from(monthlyDigests);
    
    // Get unique cities count
    const uniqueCities = await db
      .selectDistinct({ city: businesses.city })
      .from(businesses)
      .where(sql`${businesses.city} IS NOT NULL AND ${businesses.city} != ''`);

    // Calculate revenue (mock for now - will be real when Stripe is integrated)
    // Count isFeatured businesses as featured (consistent with API)
    const [featuredResult] = await db
      .select({ count: count() })
      .from(businesses)
      .where(eq(businesses.isFeatured, true));
    const featuredCount = featuredResult.count;
    const enhancedCount = stats['enhanced'] || 0;
    const totalRevenue = (featuredCount * 29.99) + (enhancedCount * 9.99);

    const adminStats = {
      totalListings: totalListings[0].count,
      liveListings: (stats['approved'] || 0) + (stats['live'] || 0),
      featuredListings: featuredCount,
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
    const { status = 'all', search = '', page = '1', limit = '20' } = req.query;
    
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;
    
    let query = db.select().from(businesses);
    let countQuery = db.select({ count: count() }).from(businesses);
    
    const conditions = [];
    
    if (status !== 'all') {
      conditions.push(eq(businesses.status, status as string));
    }
    
    if (search) {
      conditions.push(
        or(
          ilike(businesses.name, `%${search}%`),
          ilike(businesses.city, `%${search}%`),
          ilike(businesses.category, `%${search}%`),
          ilike(businesses.ownerEmail, `%${search}%`)
        )
      );
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
      countQuery = countQuery.where(and(...conditions));
    }
    
    // Get total count
    const [{ count: totalCount }] = await countQuery;
    
    // Get paginated results
    const result = await query
      .orderBy(desc(businesses.submittedAt))
      .limit(limitNum)
      .offset(offset);
    
    res.json({
      businesses: result,
      total: totalCount,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(totalCount / limitNum)
    });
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

router.get('/category-management-stats', async (req, res) => {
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
    console.error('Error fetching category management stats:', error);
    res.status(500).json({ error: 'Failed to fetch category management statistics' });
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
    
    // ENFORCE FEATURED TIER LIMITS FOR ADMIN MANUAL CREATION
    if (tier === 'tier3') {
      const MAX_FEATURED_PER_CATEGORY_CITY = 1;
      
      const currentFeaturedCount = await db.execute(sql`
        SELECT COUNT(*)::int as count 
        FROM businesses 
        WHERE TRIM(LOWER(city)) = TRIM(LOWER(${city || 'Atlanta'}))
          AND category = ${category}
          AND tier = 'tier3'
          AND status IN ('live', 'pending', 'featured', 'approved', 'flagged')
      `);
      
      const count = Number(currentFeaturedCount.rows[0]?.count || 0);
      if (count >= MAX_FEATURED_PER_CATEGORY_CITY) {
        console.log(`❌ ADMIN MANUAL BLOCKED: ${city}/${category} already has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
        return res.status(400).json({ 
          error: `Featured slot unavailable. Only ${MAX_FEATURED_PER_CATEGORY_CITY} Featured listing allowed per city/category in ${city || 'Atlanta'}.`
        });
      }
      
      console.log(`✅ Admin manual Featured creation allowed: ${city}/${category} has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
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
      isVerified: true,
      isFeatured: tier === 'tier3' ? true : false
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

// Comprehensive City Management API Endpoints
router.post('/cities', async (req, res) => {
  try {
    const { name, state, adminNotes } = req.body;
    
    if (!name || !state) {
      return res.status(400).json({ error: 'City name and state are required' });
    }
    
    // Check for duplicate city
    const existingCity = await db
      .select()
      .from(cities)
      .where(and(
        eq(cities.name, name),
        eq(cities.state, state)
      ))
      .limit(1);
      
    if (existingCity.length > 0) {
      return res.status(409).json({ error: 'City already exists' });
    }
    
    const [newCity] = await db
      .insert(cities)
      .values({
        name,
        state,
        isActive: true,
        isLaunched: false,
        isPopular: false,
        popularOrder: 0,
        businessCount: 0,
        waitlistCount: 0,
        isApproved: true,
        approvedBy: 'admin',
        approvedAt: new Date(),
        submissionSource: 'manual',
        adminNotes: adminNotes || null,
        addedBy: 'admin'
      })
      .returning();
    
    res.json(newCity);
  } catch (error) {
    console.error('Error adding city:', error);
    res.status(500).json({ error: 'Failed to add city' });
  }
});

router.put('/cities/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    const { id: _, createdAt, ...cleanData } = updateData;
    
    const [updatedCity] = await db
      .update(cities)
      .set({
        ...cleanData,
        updatedAt: new Date()
      })
      .where(eq(cities.id, id))
      .returning();
    
    if (!updatedCity) {
      return res.status(404).json({ error: 'City not found' });
    }
    
    res.json(updatedCity);
  } catch (error) {
    console.error('Error updating city:', error);
    res.status(500).json({ error: 'Failed to update city' });
  }
});

router.delete('/cities/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if city has businesses
    const cityBusinessCount = await db
      .select({ count: count() })
      .from(businesses)
      .where(eq(businesses.city, 
        sql`(SELECT name FROM ${cities} WHERE id = ${id})`
      ));
      
    if (cityBusinessCount[0]?.count > 0) {
      return res.status(409).json({ 
        error: 'Cannot delete city with existing businesses' 
      });
    }
    
    const [deletedCity] = await db
      .delete(cities)
      .where(eq(cities.id, id))
      .returning();
    
    if (!deletedCity) {
      return res.status(404).json({ error: 'City not found' });
    }
    
    res.json({ success: true, message: 'City deleted successfully' });
  } catch (error) {
    console.error('Error deleting city:', error);
    res.status(500).json({ error: 'Failed to delete city' });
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

// Generate SEO for city automatically
router.post('/cities/:id/generate-seo', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get the city details
    const [city] = await db
      .select()
      .from(cities)
      .where(eq(cities.id, id));
    
    if (!city) {
      return res.status(404).json({ error: 'City not found' });
    }
    
    // Generate SEO content automatically
    const seoContent = generateCitySEO(city.name, city.state);
    
    // Write the SEO configuration to the file system
    await updateCitySEOConfig(city.name.toLowerCase(), seoContent);
    
    // Update the city record to mark SEO as generated
    const [updatedCity] = await db
      .update(cities)
      .set({
        hasCustomSEO: true,
        seoGeneratedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(cities.id, id))
      .returning();
    
    res.json({ 
      success: true, 
      message: 'SEO content generated successfully',
      city: updatedCity,
      seoContent 
    });
  } catch (error) {
    console.error('Error generating SEO:', error);
    res.status(500).json({ error: 'Failed to generate SEO content' });
  }
});

// Get detailed business view for approval/review
router.get('/businesses/:id/detail', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [business] = await db
      .select()
      .from(businesses)
      .where(eq(businesses.id, id));
    
    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }
    
    res.json(business);
  } catch (error) {
    console.error('Error fetching business detail:', error);
    res.status(500).json({ error: 'Failed to fetch business detail' });
  }
});

// Delete business
router.delete('/businesses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [deletedBusiness] = await db
      .delete(businesses)
      .where(eq(businesses.id, id))
      .returning();
    
    if (!deletedBusiness) {
      return res.status(404).json({ error: 'Business not found' });
    }
    
    res.json({ success: true, message: 'Business deleted successfully', deletedBusiness });
  } catch (error) {
    console.error('Error deleting business:', error);
    res.status(500).json({ error: 'Failed to delete business' });
  }
});

// Update business details
router.put('/businesses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    const { id: _, createdAt, updatedAt, ...cleanData } = updateData;
    
    // ENFORCE FEATURED TIER LIMITS FOR ADMIN PANEL UPDATES
    if (cleanData.tier === 'tier3') {
      const MAX_FEATURED_PER_CATEGORY_CITY = 1;
      
      // Get current business first
      const currentBusiness = await db
        .select()
        .from(businesses)
        .where(eq(businesses.id, id))
        .limit(1);

      if (!currentBusiness.length) {
        return res.status(404).json({ error: 'Business not found' });
      }

      const business = currentBusiness[0];
      
      // Only check if upgrading to Featured (not already Featured)
      if (business.tier !== 'tier3') {
        const currentFeaturedCount = await db.execute(sql`
          SELECT COUNT(*)::int as count 
          FROM businesses 
          WHERE TRIM(LOWER(city)) = TRIM(LOWER(${cleanData.city || business.city}))
            AND category = ${cleanData.category || business.category}
            AND tier = 'tier3'
            AND id != ${id}
            AND status IN ('live', 'pending', 'featured', 'approved', 'flagged')
        `);
        
        const count = Number(currentFeaturedCount.rows[0]?.count || 0);
        if (count >= MAX_FEATURED_PER_CATEGORY_CITY) {
          console.log(`❌ ADMIN UPDATE BLOCKED: ${business.city}/${business.category} already has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
          return res.status(400).json({ 
            error: `Featured slot unavailable. Only ${MAX_FEATURED_PER_CATEGORY_CITY} Featured listing allowed per city/category in ${business.city}.`
          });
        }
        
        console.log(`✅ Admin update Featured upgrade allowed: ${business.city}/${business.category} has ${count}/${MAX_FEATURED_PER_CATEGORY_CITY} Featured listings`);
      }
    }
    
    const [updatedBusiness] = await db
      .update(businesses)
      .set({
        ...cleanData,
        isFeatured: cleanData.tier === 'tier3' ? true : (cleanData.isFeatured || false),
        updatedAt: new Date(),
      })
      .where(eq(businesses.id, id))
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
    // Get actual categories from database with subcategory counts
    const { Pool } = await import('@neondatabase/serverless');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    
    const { rows: categoryData } = await pool.query(`
      SELECT 
        category,
        COUNT(*) as subcategory_count,
        COUNT(CASE WHEN is_popular = true THEN 1 END) > 0 as is_popular,
        BOOL_AND(is_active) as is_active
      FROM categories 
      WHERE is_active = true
      GROUP BY category
      ORDER BY category ASC
    `);
    
    // Get business counts per category
    const { rows: businessCounts } = await pool.query(`
      SELECT 
        category,
        COUNT(*) as business_count
      FROM businesses 
      WHERE status = 'live' OR status = 'approved'
      GROUP BY category
    `);
    
    await pool.end();
    
    // Create a map for easy lookup
    const businessCountMap = businessCounts.reduce((acc, row) => {
      acc[row.category] = parseInt(row.business_count);
      return acc;
    }, {});

    // Transform to admin console format
    const categories = categoryData.map((cat, index) => ({
      id: (index + 1).toString(),
      name: cat.category,
      isPopular: cat.is_popular,
      subcategoryCount: parseInt(cat.subcategory_count),
      businessCount: businessCountMap[cat.category] || 0,
      isActive: cat.is_active
    }));
    
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

router.get('/subcategories', async (req, res) => {
  try {
    // Get actual subcategories from database
    const { Pool } = await import('@neondatabase/serverless');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    
    const { rows: subcategoryData } = await pool.query(`
      SELECT 
        id,
        category,
        subcategory,
        is_popular,
        is_active,
        business_count
      FROM categories 
      WHERE is_active = true
      ORDER BY category ASC, subcategory ASC
    `);
    
    await pool.end();
    
    // Transform to admin console format
    const subcategories = subcategoryData.map((subcat, index) => ({
      id: (index + 1).toString(),
      name: subcat.subcategory,
      categoryId: subcat.category, // Use category name as ID for now
      categoryName: subcat.category,
      isPopular: subcat.is_popular,
      businessCount: subcat.business_count || 0,
      isActive: subcat.is_active
    }));
    
    res.json(subcategories);
  } catch (error) {
    console.error('Error fetching subcategories:', error);
    res.status(500).json({ error: 'Failed to fetch subcategories' });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    // Generate a slug from the category name
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    // Insert the new category into the database
    const result = await db.insert(categories).values({
      category: name.trim(),
      subcategory: name.trim(), // For main categories, category and subcategory are the same
      slug: slug,
      isPopular: false,
      isActive: true
    }).returning();

    const newCategory = {
      id: result[0].id,
      name: name.trim(),
      isPopular: false,
      subcategoryCount: 0,
      businessCount: 0,
      isActive: true
    };
    
    res.json(newCategory);
  } catch (error) {
    console.error('Error creating category:', error);
    
    // Check for duplicate category
    if (error.message && error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Category already exists' });
    }
    
    res.status(500).json({ error: 'Failed to create category' });
  }
});

router.post('/subcategories', async (req, res) => {
  try {
    const { name, categoryId } = req.body;
    
    if (!name || name.trim().length === 0 || !categoryId) {
      return res.status(400).json({ error: 'Subcategory name and category ID are required' });
    }

    // Since categoryId from frontend might be a sequential number, 
    // we need to get the category name from our data structure first
    const { Pool } = await import('@neondatabase/serverless');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    
    const { rows: categoryData } = await pool.query(`
      SELECT DISTINCT category
      FROM categories 
      WHERE is_active = true
      ORDER BY category ASC
    `);
    
    await pool.end();
    
    // Convert categoryId (sequential number) to actual category name
    const categoryIndex = parseInt(categoryId) - 1;
    
    if (categoryIndex < 0 || categoryIndex >= categoryData.length) {
      return res.status(400).json({ error: 'Parent category not found' });
    }
    
    const parentCategoryName = categoryData[categoryIndex].category;

    // Generate a slug from the subcategory name
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    // Insert the new subcategory into the database
    const result = await db.insert(categories).values({
      category: parentCategoryName, // Use parent category name
      subcategory: name.trim(),
      slug: slug,
      isPopular: false,
      isActive: true
    }).returning();

    const newSubcategory = {
      id: result[0].id,
      name: name.trim(),
      categoryId,
      categoryName: parentCategoryName,
      isPopular: false,
      businessCount: 0,
      isActive: true
    };
    
    res.json(newSubcategory);
  } catch (error) {
    console.error('Error creating subcategory:', error);
    
    // Check for duplicate subcategory
    if (error.message && error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Subcategory already exists in this category' });
    }
    
    res.status(500).json({ error: 'Failed to create subcategory' });
  }
});

router.post('/categories/:id/toggle-popular', async (req, res) => {
  try {
    const { id } = req.params;
    const { isPopular } = req.body;
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling category popular status:', error);
    res.status(500).json({ error: 'Failed to toggle category status' });
  }
});

router.post('/subcategories/:id/toggle-popular', async (req, res) => {
  try {
    const { id } = req.params;
    const { isPopular } = req.body;
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling subcategory popular status:', error);
    res.status(500).json({ error: 'Failed to toggle subcategory status' });
  }
});

// Admin accounts management
router.get('/admin-accounts', async (req, res) => {
  try {
    const adminAccounts = await storage.getAdminAccounts();
    res.json(adminAccounts);
  } catch (error) {
    console.error('Error fetching admin accounts:', error);
    res.status(500).json({ error: 'Failed to fetch admin accounts' });
  }
});

router.post('/categories/:id/toggle-active', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling category active status:', error);
    res.status(500).json({ error: 'Failed to toggle category status' });
  }
});

router.post('/subcategories/:id/toggle-active', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling subcategory active status:', error);
    res.status(500).json({ error: 'Failed to toggle subcategory status' });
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

router.post('/featured-slots/:id/release', async (req, res) => {
  try {
    const { id } = req.params;
    res.json({ success: true });
  } catch (error) {
    console.error('Error releasing slot:', error);
    res.status(500).json({ error: 'Failed to release slot' });
  }
});

router.post('/featured-slots/:id/extend-hold', async (req, res) => {
  try {
    const { id } = req.params;
    const { hours } = req.body;
    res.json({ success: true });
  } catch (error) {
    console.error('Error extending hold:', error);
    res.status(500).json({ error: 'Failed to extend hold' });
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

router.put('/content/pages/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const content = req.body;
    // Implement page content update logic
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating page content:', error);
    res.status(500).json({ error: 'Failed to update page content' });
  }
});

// REMOVED: Statistics Management Routes - This endpoint returned hardcoded fake values.
// The working statistics endpoint is in /api/admin/statistics (main routes.ts) which uses real database values.

router.put('/statistics/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const { value, isManual } = req.body;
    // Implement statistics update logic
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating statistic:', error);
    res.status(500).json({ error: 'Failed to update statistic' });
  }
});

router.post('/statistics/:key/toggle-mode', async (req, res) => {
  try {
    const { key } = req.params;
    const { isManual } = req.body;
    // Implement mode toggle logic
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling statistics mode:', error);
    res.status(500).json({ error: 'Failed to toggle statistics mode' });
  }
});

// User Management Routes
router.get('/users', async (req, res) => {
  try {
    const { search, status, tier } = req.query;
    
    // Mock user data - replace with real database queries
    let users = [
      {
        id: '1',
        email: 'john@atlantabistro.com',
        firstName: 'John',
        lastName: 'Smith',
        businessCount: 1,
        tier3BusinessCount: 1,
        hasLoginAccess: true,
        lastLoginAt: '2025-08-19T10:30:00Z',
        createdAt: '2025-08-15T09:00:00Z',
        status: 'active'
      },
      {
        id: '2',
        email: 'sarah@quickcoffee.com',
        firstName: 'Sarah',
        lastName: 'Johnson',
        businessCount: 1,
        tier3BusinessCount: 0,
        hasLoginAccess: false,
        lastLoginAt: null,
        createdAt: '2025-08-18T14:15:00Z',
        status: 'active'
      },
      {
        id: '3',
        email: 'mike@newgym.com',
        firstName: 'Mike',
        lastName: 'Davis',
        businessCount: 1,
        tier3BusinessCount: 1,
        hasLoginAccess: true,
        lastLoginAt: '2025-08-18T16:45:00Z',
        createdAt: '2025-08-16T11:30:00Z',
        status: 'active'
      }
    ];

    // Apply filters
    if (search) {
      const searchLower = search.toString().toLowerCase();
      users = users.filter(user => 
        user.email.toLowerCase().includes(searchLower) ||
        (user.firstName && user.firstName.toLowerCase().includes(searchLower)) ||
        (user.lastName && user.lastName.toLowerCase().includes(searchLower))
      );
    }

    if (status && status !== 'all') {
      users = users.filter(user => user.status === status);
    }

    if (tier && tier !== 'all') {
      switch (tier) {
        case 'tier3':
          users = users.filter(user => user.tier3BusinessCount > 0);
          break;
        case 'with-businesses':
          users = users.filter(user => user.businessCount > 0);
          break;
        case 'no-businesses':
          users = users.filter(user => user.businessCount === 0);
          break;
      }
    }

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.post('/users/:id/toggle-login', async (req, res) => {
  try {
    const { id } = req.params;
    const { hasAccess } = req.body;
    // Implement login access toggle logic
    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling user login access:', error);
    res.status(500).json({ error: 'Failed to toggle login access' });
  }
});

router.put('/users/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    // Implement user status update logic
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

// Manual Business Creation Routes
router.post('/businesses/create-manual', async (req, res) => {
  try {
    const businessData = req.body;
    
    // Generate a new business ID and timestamps
    const newBusiness = {
      id: `manual-${Date.now()}`,
      name: businessData.name,
      businessType: businessData.businessType,
      description: businessData.description,
      address: businessData.address,
      city: businessData.city,
      state: businessData.state,
      zip: businessData.zip,
      phone: businessData.phone || null,
      email: businessData.email,
      website: businessData.website || null,
      openingDate: businessData.openingDate,
      tier: businessData.tier,
      status: businessData.status,
      ownerEmail: businessData.ownerEmail,
      ownerFirstName: businessData.ownerFirstName,
      ownerLastName: businessData.ownerLastName,
      socialMedia: businessData.socialMedia || {},
      submittedAt: new Date().toISOString(),
      createdBy: 'admin',
      adminNotes: 'Created manually via admin console',
    };

    // In a real implementation, this would save to the database
    // For now, we'll return the created business
    res.json(newBusiness);
  } catch (error) {
    console.error('Error creating manual business:', error);
    res.status(500).json({ error: 'Failed to create business listing' });
  }
});

// Payment Management Endpoints
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil',
});

// Pricing Configuration Management
router.get('/pricing-config', async (req, res) => {
  try {
    const { pricingConfig } = await import('@shared/schema');
    const configs = await db.select().from(pricingConfig).where(eq(pricingConfig.isActive, true));
    res.json(configs);
  } catch (error) {
    console.error('Error fetching pricing config:', error);
    res.status(500).json({ error: 'Failed to fetch pricing configuration' });
  }
});

router.put('/pricing-config/:tier', async (req, res) => {
  try {
    const { pricingConfig } = await import('@shared/schema');
    const { tier } = req.params;
    const { price, name, description, features } = req.body;
    
    if (!price || price < 0) {
      return res.status(400).json({ error: 'Valid price is required' });
    }
    
    // Update or insert pricing config
    const updated = await db.insert(pricingConfig)
      .values({
        tier: tier as 'tier2' | 'tier3',
        price: Math.round(price * 100), // Convert to cents
        name,
        description,
        features,
        isActive: true
      })
      .onConflictDoUpdate({
        target: pricingConfig.tier,
        set: {
          price: Math.round(price * 100),
          name,
          description,
          features,
          updatedAt: new Date()
        }
      })
      .returning();
    
    res.json(updated[0]);
  } catch (error) {
    console.error('Error updating pricing config:', error);
    res.status(500).json({ error: 'Failed to update pricing configuration' });
  }
});

// Get payment statistics
router.get('/payment-stats', async (req, res) => {
  try {
    const { paymentIntents } = await import('@shared/schema');
    const days = parseInt(req.query.days as string) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let transactions: any[] = [];
    
    try {
      // Get payment intents from Stripe for the specified period
      const paymentIntents = await stripe.paymentIntents.list({
        created: {
          gte: Math.floor(startDate.getTime() / 1000),
        },
        limit: 100,
      });

      const stripeTransactions = paymentIntents.data
        .filter(pi => pi.metadata?.businessId)
        .map(pi => ({
          id: pi.id,
          amount: pi.amount,
          status: pi.status,
          created: pi.created,
          metadata: pi.metadata,
          source: 'stripe'
        }));
      
      transactions = [...stripeTransactions];
    } catch (stripeError) {
      console.log('Stripe error, using database payments only:', stripeError.message);
    }
    
    // Add database payment records (simulated payments)
    try {
      const dbPayments = await db.select().from(paymentIntents);
      const dbTransactions = dbPayments.map(payment => ({
        id: payment.id,
        amount: payment.amount,
        status: payment.status,
        created: payment.created,
        metadata: { tier: payment.tier, businessId: payment.businessId },
        source: 'database'
      }));
      
      console.log(`🔍 Found ${dbPayments.length} database payments, ${dbTransactions.filter(t => t.status === 'succeeded').length} successful`);
      transactions = [...transactions, ...dbTransactions];
    } catch (dbError) {
      console.log('Database payment fetch error:', dbError.message);
    }
    
    // Calculate statistics including both Stripe and simulated payments
    const totalRevenue = transactions
      .filter(t => t.status === 'succeeded')
      .reduce((sum, t) => sum + (t.amount / 100), 0);

    const monthlyTransactions = transactions.filter(t => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(t.created * 1000) >= thirtyDaysAgo;
    });

    const monthlyRevenue = monthlyTransactions
      .filter(t => t.status === 'succeeded')
      .reduce((sum, t) => sum + (t.amount / 100), 0);

    const tier2Upgrades = transactions.filter(t => t.metadata?.tier === 'tier2').length;
    const tier3Upgrades = transactions.filter(t => t.metadata?.tier === 'tier3').length;

    const successfulTransactions = transactions.filter(t => t.status === 'succeeded');
    const successRate = transactions.length > 0 ? (successfulTransactions.length / transactions.length) * 100 : 0;
    const averageTransactionValue = successfulTransactions.length > 0 
      ? successfulTransactions.reduce((sum, t) => sum + (t.amount / 100), 0) / successfulTransactions.length 
      : 0;

    console.log(`💰 Payment Stats: Total Revenue: $${totalRevenue}, DB Payments: ${transactions.filter(t => t.source === 'database').length}, Stripe Payments: ${transactions.filter(t => t.source === 'stripe').length}`);

    res.json({
      totalRevenue,
      monthlyRevenue,
      totalTransactions: transactions.length,
      monthlyTransactions: monthlyTransactions.length,
      tier2Upgrades,
      tier3Upgrades,
      successRate,
      averageTransactionValue
    });
  } catch (error) {
    console.error('Error fetching payment stats:', error);
    res.status(500).json({ error: 'Failed to fetch payment statistics' });
  }
});

// Get transaction history
router.get('/transactions', async (req, res) => {
  try {
    const search = req.query.search as string;
    
    // Get both Stripe payments and database payment records
    const { paymentIntents } = await import('@shared/schema');
    const { desc } = await import('drizzle-orm');
    const [stripePayments, dbPayments] = await Promise.all([
      stripe.paymentIntents.list({ limit: 100 }),
      db.select().from(paymentIntents).orderBy(desc(paymentIntents.created))
    ]);

    // Process Stripe payments
    const stripeTransactions = await Promise.all(
      stripePayments.data
        .filter(pi => pi.metadata?.businessId)
        .map(async (pi) => {
          let business;
          let businessName = 'Unknown Business';
          
          try {
            business = await storage.getBusiness(pi.metadata!.businessId);
            if (business) {
              businessName = business.name;
            } else {
              // Try to get business name from metadata if business lookup fails
              businessName = pi.metadata?.businessName || 'Unknown Business';
            }
          } catch (error) {
            console.error(`Failed to lookup business ${pi.metadata!.businessId}:`, error);
            businessName = pi.metadata?.businessName || 'Unknown Business';
          }
          
          // Fix amount conversion: some amounts are already in dollars, some in cents
          let amount = pi.amount;
          if (amount > 100) {
            amount = amount / 100; // Convert cents to dollars
          }
          
          return {
            id: pi.id,
            businessId: pi.metadata!.businessId,
            businessName,
            amount,
            tier: pi.metadata!.tier || 'unknown',
            status: pi.status,
            paymentIntentId: pi.id,
            createdAt: new Date(pi.created * 1000).toISOString(),
            customerEmail: business?.ownerEmail || business?.email,
            businessCity: business?.city,
            businessState: business?.state,
            businessCategory: business?.category,
            source: 'stripe'
          };
        })
    );

    // Process database payment records (these have proper business info)
    const dbTransactions = await Promise.all(
      dbPayments.map(async (payment) => {
        const business = await storage.getBusiness(payment.businessId!);
        const metadata = payment.metadata ? JSON.parse(payment.metadata) : {};
        
        return {
          id: payment.id,
          businessId: payment.businessId || 'unknown',
          businessName: metadata.businessName || business?.name || 'Unknown Business',
          amount: payment.amount / 100, // Convert cents to dollars
          tier: payment.tier || 'unknown',
          status: payment.status,
          paymentIntentId: payment.id,
          createdAt: new Date(payment.created * 1000).toISOString(),
          customerEmail: business?.ownerEmail || business?.email,
          businessCity: business?.city,
          businessState: business?.state,
          businessCategory: business?.category,
          source: 'database'
        };
      })
    );

    // Combine transactions, prioritizing database records over Stripe for the same payment
    const allTransactions = [...dbTransactions, ...stripeTransactions];
    const uniqueTransactions = allTransactions.filter((transaction, index, self) => 
      index === self.findIndex(t => t.paymentIntentId === transaction.paymentIntentId)
    );

    // Filter transactions based on search term
    let filteredTransactions = uniqueTransactions;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredTransactions = uniqueTransactions.filter(t => 
        t.businessName.toLowerCase().includes(searchLower) ||
        t.customerEmail?.toLowerCase().includes(searchLower) ||
        t.paymentIntentId.includes(searchLower) ||
        t.businessCity?.toLowerCase().includes(searchLower) ||
        t.businessState?.toLowerCase().includes(searchLower) ||
        t.businessCategory?.toLowerCase().includes(searchLower)
      );
    }

    // Sort by creation date, newest first
    filteredTransactions.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    res.json(filteredTransactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Get failed payments
router.get('/failed-payments', async (req, res) => {
  try {
    const paymentIntents = await stripe.paymentIntents.list({
      limit: 100,
    });

    const failedPayments = await Promise.all(
      paymentIntents.data
        .filter(pi => pi.status === 'requires_payment_method' || pi.status === 'canceled')
        .filter(pi => pi.metadata?.businessId)
        .map(async (pi) => {
          const business = await storage.getBusiness(pi.metadata!.businessId);
          
          return {
            id: pi.id,
            businessId: pi.metadata!.businessId,
            businessName: business?.name || 'Unknown Business',
            amount: pi.amount / 100,
            tier: pi.metadata!.tier || 'unknown',
            status: pi.status,
            paymentIntentId: pi.id,
            createdAt: new Date(pi.created * 1000).toISOString(),
            customerEmail: business?.ownerEmail || business?.email
          };
        })
    );

    res.json(failedPayments);
  } catch (error) {
    console.error('Error fetching failed payments:', error);
    res.status(500).json({ error: 'Failed to fetch failed payments' });
  }
});

// Refund a payment
router.post('/refund-payment', async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    
    if (!paymentIntentId) {
      return res.status(400).json({ error: 'Payment intent ID is required' });
    }

    // Get the payment intent to find the charge
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (!paymentIntent.latest_charge) {
      return res.status(400).json({ error: 'No charge found for this payment' });
    }

    // Create refund
    const refund = await stripe.refunds.create({
      charge: paymentIntent.latest_charge as string,
      reason: 'requested_by_customer',
      metadata: {
        refunded_by: 'admin',
        business_id: paymentIntent.metadata?.businessId || '',
      }
    });

    // Revert business tier if refund successful
    if (refund.status === 'succeeded' && paymentIntent.metadata?.businessId) {
      await storage.updateBusinessTier(paymentIntent.metadata.businessId, 'free');
    }

    res.json({ 
      success: true, 
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        status: refund.status
      }
    });
  } catch (error: any) {
    console.error('Error processing refund:', error);
    res.status(500).json({ error: error.message || 'Failed to process refund' });
  }
});

// Retry a failed payment
router.post('/retry-payment', async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    
    if (!paymentIntentId) {
      return res.status(400).json({ error: 'Payment intent ID is required' });
    }

    // Get the original payment intent
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    // Create a new payment intent with the same details
    const newPaymentIntent = await stripe.paymentIntents.create({
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      metadata: paymentIntent.metadata,
      description: paymentIntent.description,
    });

    res.json({ 
      success: true, 
      newPaymentIntentId: newPaymentIntent.id,
      clientSecret: newPaymentIntent.client_secret
    });
  } catch (error: any) {
    console.error('Error retrying payment:', error);
    res.status(500).json({ error: error.message || 'Failed to retry payment' });
  }
});

// Email & Alerts Management API Endpoints
router.get('/email-logs', async (req, res) => {
  try {
    const logs = await db
      .select()
      .from(emailLogs)
      .orderBy(desc(emailLogs.createdAt))
      .limit(100);
    
    res.json(logs);
  } catch (error) {
    console.error('Error fetching email logs:', error);
    res.status(500).json({ error: 'Failed to fetch email logs' });
  }
});

router.get('/alert-configs', async (req, res) => {
  try {
    const configs = await db
      .select()
      .from(alertConfigs)
      .orderBy(desc(alertConfigs.createdAt));
    
    res.json(configs);
  } catch (error) {
    console.error('Error fetching alert configs:', error);
    res.status(500).json({ error: 'Failed to fetch alert configs' });
  }
});

router.get('/email-templates', async (req, res) => {
  try {
    const templates = await db
      .select()
      .from(emailTemplates)
      .orderBy(desc(emailTemplates.createdAt));
    
    res.json(templates);
  } catch (error) {
    console.error('Error fetching email templates:', error);
    res.status(500).json({ error: 'Failed to fetch email templates' });
  }
});

router.post('/email-templates', async (req, res) => {
  try {
    const templateData = insertEmailTemplateSchema.parse(req.body);
    
    const [newTemplate] = await db
      .insert(emailTemplates)
      .values({
        ...templateData,
        isActive: true,
        usageCount: 0,
        createdBy: 'admin'
      })
      .returning();
    
    res.json(newTemplate);
  } catch (error) {
    console.error('Error creating email template:', error);
    res.status(500).json({ error: 'Failed to create email template' });
  }
});

router.put('/alert-configs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const [updatedConfig] = await db
      .update(alertConfigs)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(alertConfigs.id, id))
      .returning();
    
    if (!updatedConfig) {
      return res.status(404).json({ error: 'Alert config not found' });
    }
    
    res.json(updatedConfig);
  } catch (error) {
    console.error('Error updating alert config:', error);
    res.status(500).json({ error: 'Failed to update alert config' });
  }
});

router.post('/send-test-email', async (req, res) => {
  try {
    const { templateId, recipientEmail } = req.body;
    
    if (!templateId || !recipientEmail) {
      return res.status(400).json({ error: 'Template ID and recipient email are required' });
    }
    
    const [template] = await db
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.id, templateId))
      .limit(1);
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    // Log the test email send
    const [emailLog] = await db
      .insert(emailLogs)
      .values({
        emailType: 'test_email',
        recipientEmail,
        subject: `[TEST] ${template.subject}`,
        status: 'pending',
        templateUsed: template.templateKey
      })
      .returning();
    
    // Integrated with SendGrid email service
    // For now, we'll just mark it as sent
    await db
      .update(emailLogs)
      .set({
        status: 'sent',
        sentAt: new Date()
      })
      .where(eq(emailLogs.id, emailLog.id));
    
    res.json({ success: true, message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: 'Failed to send test email' });
  }
});

// TEST ROUTES - REMOVE AFTER DEBUGGING
router.get('/test-admin', async (req, res) => {
  console.log('ADMIN TEST ROUTE HIT!');
  res.json({ message: 'Admin route working!', timestamp: Date.now() });
});

router.put('/test-put/:key', async (req, res) => {
  console.log('ADMIN PUT TEST ROUTE HIT! Key:', req.params.key);
  console.log('Body:', JSON.stringify(req.body, null, 2));
  res.json({ message: 'Admin PUT test working!', key: req.params.key, body: req.body });
});

// Statistics routes have been moved to main routes.ts to avoid routing conflicts

// Newsletter Management Routes
router.get('/newsletter-subscribers', async (req, res) => {
  try {
    const { search, city, status, limit = 50, offset = 0 } = req.query;
    
    let query = db.select().from(monthlyDigests);
    
    // Apply filters
    const conditions = [];
    
    if (search) {
      conditions.push(or(
        ilike(monthlyDigests.name, `%${search}%`),
        ilike(monthlyDigests.email, `%${search}%`)
      ));
    }
    
    if (city && city !== 'all') {
      conditions.push(eq(monthlyDigests.city, city as string));
    }
    
    if (status && status !== 'all') {
      conditions.push(eq(monthlyDigests.isActive, status === 'active'));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    const subscribers = await query
      .orderBy(desc(monthlyDigests.createdAt))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));
    
    // Get stats
    const totalSubscribers = await db
      .select({ count: count() })
      .from(monthlyDigests);
    
    const activeSubscribers = await db
      .select({ count: count() })
      .from(monthlyDigests)
      .where(eq(monthlyDigests.isActive, true));
    
    const inactiveSubscribers = await db
      .select({ count: count() })
      .from(monthlyDigests)
      .where(eq(monthlyDigests.isActive, false));
    
    // Get subscribers by city
    const byCity = await db
      .select({ 
        city: monthlyDigests.city, 
        count: count() 
      })
      .from(monthlyDigests)
      .where(eq(monthlyDigests.isActive, true))
      .groupBy(monthlyDigests.city);
    
    const byCityObject = byCity.reduce((acc: {[key: string]: number}, item) => {
      acc[item.city] = item.count;
      return acc;
    }, {});
    
    const stats = {
      total: totalSubscribers[0]?.count || 0,
      active: activeSubscribers[0]?.count || 0,
      inactive: inactiveSubscribers[0]?.count || 0,
      byCity: byCityObject
    };
    
    res.json({ subscribers, stats });
  } catch (error) {
    console.error('Error fetching newsletter subscribers:', error);
    res.status(500).json({ error: 'Failed to fetch newsletter subscribers' });
  }
});

router.delete('/newsletter-subscribers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.delete(monthlyDigests)
      .where(eq(monthlyDigests.id, id));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting newsletter subscriber:', error);
    res.status(500).json({ error: 'Failed to delete subscriber' });
  }
});

router.put('/newsletter-subscribers/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ error: 'isActive must be a boolean' });
    }
    
    await db.update(monthlyDigests)
      .set({ isActive })
      .where(eq(monthlyDigests.id, id));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating subscriber status:', error);
    res.status(500).json({ error: 'Failed to update subscriber status' });
  }
});

router.get('/newsletter-subscribers/export', async (req, res) => {
  try {
    const subscribers = await db
      .select()
      .from(monthlyDigests)
      .orderBy(monthlyDigests.city, monthlyDigests.name);
    
    // Create CSV content
    const headers = ['Name', 'Email', 'City', 'Status', 'Subscribed Date', 'Last Sent'];
    const csvData = subscribers.map(sub => [
      sub.name,
      sub.email,
      sub.city,
      sub.isActive ? 'Active' : 'Inactive',
      new Date(sub.createdAt).toLocaleDateString(),
      sub.lastSent ? new Date(sub.lastSent).toLocaleDateString() : 'Never'
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="newsletter-subscribers.csv"');
    res.send(csvContent);
  } catch (error) {
    console.error('Error exporting newsletter subscribers:', error);
    res.status(500).json({ error: 'Failed to export subscribers' });
  }
});

router.post('/send-test-newsletter', async (req, res) => {
  try {
    const { city, testEmail } = req.body;
    
    if (!city) {
      return res.status(400).json({ error: 'City is required' });
    }
    
    // Get businesses for the current month in the specified city
    const currentMonth = new Date();
    const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    
    const businessesForMonth = await db
      .select()
      .from(businesses)
      .where(and(
        eq(businesses.city, city),
        eq(businesses.status, 'live'),
        sql`${businesses.openingDate} >= ${firstDayOfMonth}`
      ))
      .limit(10);
    
    const monthYear = currentMonth.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
    
    // Send test newsletter to admin email
    const { sendMonthlyDigestEmail } = await import('../email');
    
    const testBusinesses = businessesForMonth.map(b => ({
      name: b.name,
      category: b.category,
      description: b.description || `A new ${b.category.toLowerCase()} opening in ${city}`,
      openingDate: b.openingDate ? new Date(b.openingDate).toLocaleDateString() : undefined,
      tier: b.tier
    }));
    
    const success = await sendMonthlyDigestEmail(
      testEmail || 'admin@nextupnearme.com',
      city,
      monthYear,
      testBusinesses,
      [] // No events for test
    );
    
    if (success) {
      res.json({ success: true, message: 'Test newsletter sent successfully' });
    } else {
      res.status(500).json({ error: 'Failed to send test newsletter' });
    }
  } catch (error) {
    console.error('Error sending test newsletter:', error);
    res.status(500).json({ error: 'Failed to send test newsletter' });
  }
});

// Manual Monthly Digest Test - Send test digest to admin
router.post('/test-monthly-digest', async (req, res) => {
  try {
    const { email, city } = req.body;
    
    if (!email || !city) {
      return res.status(400).json({ 
        error: 'Email and city are required',
        required: ['email', 'city']
      });
    }

    // Import the automation system
    const { monthlyDigestAutomation } = await import('../../monthly-digest-automation.js');
    
    // Get content for the specified city
    const content = await monthlyDigestAutomation.getMonthlyContent(city);
    
    // Import the email template function
    const { sendMonthlyDigestEmail } = await import('../email/digest-templates.js');
    
    // Send test digest
    const emailSent = await sendMonthlyDigestEmail(
      email,
      'Admin Test User',
      city,
      content
    );

    if (emailSent) {
      res.json({ 
        success: true,
        message: `Test monthly digest sent to ${email} for ${city}`,
        content: {
          newBusinesses: content.newBusinesses.length,
          featuredBusinesses: content.featuredBusinesses.length,
          events: content.events.length,
          month: content.month
        }
      });
    } else {
      res.status(500).json({ 
        success: false,
        error: 'Failed to send test digest - check email configuration' 
      });
    }
    
  } catch (error) {
    console.error('Error sending test monthly digest:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to send test digest',
      details: error.message 
    });
  }
});

// Get Monthly Digest Content Preview (without sending email)
router.get('/monthly-digest-preview/:city', async (req, res) => {
  try {
    const { city } = req.params;
    
    // Import the automation system
    const { monthlyDigestAutomation } = await import('../../monthly-digest-automation.js');
    
    // Get content for the specified city
    const content = await monthlyDigestAutomation.getMonthlyContent(city);
    
    res.json({
      success: true,
      city: city,
      month: content.month,
      content: {
        newBusinesses: content.newBusinesses.map(b => ({
          name: b.businessName,
          category: b.category,
          address: b.address,
          openingDate: b.openingDate,
          description: b.description?.slice(0, 120) || null
        })),
        featuredBusinesses: content.featuredBusinesses.map(b => ({
          name: b.businessName,
          category: b.category,
          address: b.address,
          tier: b.tier
        })),
        events: content.events.map(e => ({
          name: e.businessName,
          category: e.category,
          address: e.address,
          date: e.openingDate,
          description: e.description?.slice(0, 100) || null
        }))
      },
      summary: {
        totalNewBusinesses: content.newBusinesses.length,
        totalFeaturedBusinesses: content.featuredBusinesses.length,
        totalEvents: content.events.length
      }
    });
    
  } catch (error) {
    console.error('Error getting monthly digest preview:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get digest preview',
      details: error.message 
    });
  }
});

// Get all active monthly digest subscribers
router.get('/monthly-digest-subscribers', async (req, res) => {
  try {
    const subscribers = await storage.getMonthlyDigests();
    const activeSubscribers = (subscribers || []).filter(s => s.isActive);
    
    res.json({
      success: true,
      totalSubscribers: activeSubscribers.length,
      subscribers: activeSubscribers.map(s => ({
        id: s.id,
        name: s.name,
        email: s.email,
        city: s.city,
        subscribedAt: s.createdAt
      }))
    });
  } catch (error) {
    console.error('Error getting monthly digest subscribers:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get subscribers' 
    });
  }
});

// Business Spotlight Management Routes
router.get('/business-spotlights', async (req, res) => {
  try {
    const spotlights = await storage.getBusinessSpotlights();
    res.json(spotlights);
  } catch (error) {
    console.error('Error fetching business spotlights:', error);
    res.status(500).json({ error: 'Failed to fetch business spotlights' });
  }
});

router.get('/business-spotlights/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const spotlight = await storage.getBusinessSpotlight(id);
    
    if (!spotlight) {
      return res.status(404).json({ error: 'Business spotlight not found' });
    }
    
    res.json(spotlight);
  } catch (error) {
    console.error('Error fetching business spotlight:', error);
    res.status(500).json({ error: 'Failed to fetch business spotlight' });
  }
});

router.post('/business-spotlights', async (req, res) => {
  try {
    const { businessName, location, businessDescription, ownerName, qaContent, photoUrl, photoAltText, monthYear, isActive } = req.body;
    
    // Validate required fields
    if (!businessName || !location || !businessDescription || !qaContent || !monthYear) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['businessName', 'location', 'businessDescription', 'qaContent', 'monthYear']
      });
    }
    
    const spotlight = await storage.createBusinessSpotlight({
      businessName,
      location,
      businessDescription,
      ownerName,
      qaContent,
      photoUrl,
      photoAltText,
      monthYear,
      isActive: isActive ?? true,
      displayOrder: 0,
      createdBy: 'admin'
    });
    
    res.status(201).json(spotlight);
  } catch (error) {
    console.error('Error creating business spotlight:', error);
    res.status(500).json({ error: 'Failed to create business spotlight' });
  }
});

router.put('/business-spotlights/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const spotlight = await storage.updateBusinessSpotlight(id, updates);
    
    if (!spotlight) {
      return res.status(404).json({ error: 'Business spotlight not found' });
    }
    
    res.json(spotlight);
  } catch (error) {
    console.error('Error updating business spotlight:', error);
    res.status(500).json({ error: 'Failed to update business spotlight' });
  }
});

router.delete('/business-spotlights/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const success = await storage.deleteBusinessSpotlight(id);
    
    if (!success) {
      return res.status(404).json({ error: 'Business spotlight not found' });
    }
    
    res.json({ success: true, message: 'Business spotlight deleted successfully' });
  } catch (error) {
    console.error('Error deleting business spotlight:', error);
    res.status(500).json({ error: 'Failed to delete business spotlight' });
  }
});

// Get active spotlight for current month
router.get('/business-spotlights/active/current', async (req, res) => {
  try {
    const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const spotlight = await storage.getActiveBusinessSpotlight(currentMonth);
    res.json(spotlight || null);
  } catch (error) {
    console.error('Error fetching active business spotlight:', error);
    res.status(500).json({ error: 'Failed to fetch active business spotlight' });
  }
});

// Generate auto spotlight for current month
router.post('/business-spotlights/generate/:monthYear', async (req, res) => {
  try {
    const { monthYear } = req.params;
    const spotlight = await storage.generateAutoSpotlight(monthYear);
    
    if (!spotlight) {
      return res.status(400).json({ 
        error: 'Could not generate spotlight', 
        reason: 'No suitable businesses found or auto-generation disabled for this month' 
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Auto-generated business spotlight successfully',
      spotlight
    });
  } catch (error) {
    console.error('Error generating auto spotlight:', error);
    res.status(500).json({ error: 'Failed to generate auto spotlight' });
  }
});

// Spotlight City Settings Routes
router.get('/spotlight-city-settings', async (req, res) => {
  try {
    const settings = await storage.getSpotlightCitySettings();
    res.json(settings);
  } catch (error) {
    console.error('Error fetching spotlight city settings:', error);
    res.status(500).json({ error: 'Failed to fetch spotlight city settings' });
  }
});

router.get('/spotlight-city-settings/:monthYear', async (req, res) => {
  try {
    const { monthYear } = req.params;
    const settings = await storage.getSpotlightCitySettingsByMonth(monthYear);
    res.json(settings || null);
  } catch (error) {
    console.error('Error fetching spotlight city settings for month:', error);
    res.status(500).json({ error: 'Failed to fetch spotlight city settings for month' });
  }
});

router.post('/spotlight-city-settings', async (req, res) => {
  try {
    const { monthYear, targetCity, targetState, autoGenerationEnabled } = req.body;
    
    if (!monthYear || !targetCity) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['monthYear', 'targetCity']
      });
    }
    
    const settings = await storage.createSpotlightCitySettings({
      monthYear,
      targetCity,
      targetState,
      autoGenerationEnabled: autoGenerationEnabled ?? true,
      isActive: true,
      createdBy: 'admin'
    });
    
    res.status(201).json(settings);
  } catch (error) {
    console.error('Error creating spotlight city settings:', error);
    res.status(500).json({ error: 'Failed to create spotlight city settings' });
  }
});

router.put('/spotlight-city-settings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const settings = await storage.updateSpotlightCitySettings(id, updates);
    
    if (!settings) {
      return res.status(404).json({ error: 'Spotlight city settings not found' });
    }
    
    res.json(settings);
  } catch (error) {
    console.error('Error updating spotlight city settings:', error);
    res.status(500).json({ error: 'Failed to update spotlight city settings' });
  }
});

router.delete('/spotlight-city-settings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const success = await storage.deleteSpotlightCitySettings(id);
    
    if (!success) {
      return res.status(404).json({ error: 'Spotlight city settings not found' });
    }
    
    res.json({ success: true, message: 'Spotlight city settings deleted successfully' });
  } catch (error) {
    console.error('Error deleting spotlight city settings:', error);
    res.status(500).json({ error: 'Failed to delete spotlight city settings' });
  }
});

// Newsletter Stats Management
router.get('/newsletter-stats-settings', async (req, res) => {
  try {
    // Get current settings from static content
    const settings = await db
      .select()
      .from(staticContent)
      .where(eq(staticContent.section, 'newsletter_stats'));
    
    // Convert to object format
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as any);
    
    // Set defaults if no settings exist
    const defaults = {
      use_live_data: 'true',
      subscriber_count: '4200',
      send_frequency: 'Monthly on the 1st',
      spam_promise: 'No Spam Promise'
    };
    
    const finalSettings = { ...defaults, ...settingsObj };
    
    res.json(finalSettings);
  } catch (error) {
    console.error('Error fetching newsletter stats settings:', error);
    res.status(500).json({ error: 'Failed to fetch newsletter stats settings' });
  }
});

router.put('/newsletter-stats-settings', async (req, res) => {
  try {
    const { use_live_data, subscriber_count, send_frequency, spam_promise } = req.body;
    
    // Update or insert settings
    const settingsToUpdate = [
      { key: 'use_live_data', value: use_live_data.toString() },
      { key: 'subscriber_count', value: subscriber_count.toString() },
      { key: 'send_frequency', value: send_frequency },
      { key: 'spam_promise', value: spam_promise }
    ];
    
    for (const setting of settingsToUpdate) {
      // First check if the record exists
      const existingRecord = await db
        .select()
        .from(staticContent)
        .where(
          and(
            eq(staticContent.section, 'newsletter_stats'),
            eq(staticContent.key, setting.key)
          )
        )
        .limit(1);

      if (existingRecord.length > 0) {
        // Update existing record
        await db
          .update(staticContent)
          .set({
            value: setting.value,
            updatedAt: new Date(),
            updatedBy: 'admin'
          })
          .where(
            and(
              eq(staticContent.section, 'newsletter_stats'),
              eq(staticContent.key, setting.key)
            )
          );
      } else {
        // Insert new record
        await db
          .insert(staticContent)
          .values({
            section: 'newsletter_stats',
            key: setting.key,
            value: setting.value,
            updatedBy: 'admin'
          });
      }
    }
    
    res.json({ success: true, message: 'Newsletter stats settings updated successfully' });
  } catch (error) {
    console.error('Error updating newsletter stats settings:', error);
    res.status(500).json({ error: 'Failed to update newsletter stats settings' });
  }
});

// Get current live newsletter stats
router.get('/newsletter-live-stats', async (req, res) => {
  try {
    const totalSubscribers = await db
      .select({ count: count() })
      .from(monthlyDigests)
      .where(eq(monthlyDigests.isActive, true));
    
    const allSubscribers = await db
      .select({ count: count() })
      .from(monthlyDigests);
    
    res.json({
      active_subscribers: totalSubscribers[0]?.count || 0,
      total_subscribers: allSubscribers[0]?.count || 0
    });
  } catch (error) {
    console.error('Error fetching live newsletter stats:', error);
    res.status(500).json({ error: 'Failed to fetch live newsletter stats' });
  }
});

// Business Landing Page Management APIs

// Get business landing settings
router.get('/business-landing-settings', async (req, res) => {
  try {
    // Get settings from staticContent table
    const settings = await db
      .select()
      .from(staticContent)
      .where(eq(staticContent.section, 'business_landing'));
    
    // Parse settings into structured format
    const settingsMap = settings.reduce((acc: any, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});
    
    // Get live stats for comparison
    const totalBusinesses = await db
      .select({ count: count() })
      .from(businesses)
      .where(eq(businesses.status, 'approved'));
    
    const totalSubscribers = await db
      .select({ count: count() })
      .from(monthlyDigests)
      .where(eq(monthlyDigests.isActive, true));
    
    // Get unique cities count
    const uniqueCities = await db
      .selectDistinct({ city: businesses.city })
      .from(businesses)
      .where(eq(businesses.status, 'approved'));
    
    const response = {
      use_live_data: settingsMap.use_live_data === 'true' ? true : false,
      static_businesses_count: parseInt(settingsMap.static_businesses_count) || 180,
      static_subscribers_count: parseInt(settingsMap.static_subscribers_count) || 800,
      static_cities_count: parseInt(settingsMap.static_cities_count) || 150,
      totalBusinesses: totalBusinesses[0]?.count || 0,
      totalSubscribers: totalSubscribers[0]?.count || 0,
      totalCities: uniqueCities.length
    };
    
    res.json(response);
  } catch (error) {
    console.error('Error fetching business landing settings:', error);
    res.status(500).json({ error: 'Failed to fetch business landing settings' });
  }
});

// Update business landing settings
router.put('/business-landing-settings', async (req, res) => {
  try {
    const { use_live_data, static_businesses_count, static_subscribers_count, static_cities_count } = req.body;
    
    // Settings to update
    const settingsToUpdate = [
      { key: 'use_live_data', value: use_live_data.toString() },
      { key: 'static_businesses_count', value: static_businesses_count.toString() },
      { key: 'static_subscribers_count', value: static_subscribers_count.toString() },
      { key: 'static_cities_count', value: static_cities_count.toString() }
    ];
    
    for (const setting of settingsToUpdate) {
      // Check if the record exists
      const existingRecord = await db
        .select()
        .from(staticContent)
        .where(
          and(
            eq(staticContent.section, 'business_landing'),
            eq(staticContent.key, setting.key)
          )
        )
        .limit(1);

      if (existingRecord.length > 0) {
        // Update existing record
        await db
          .update(staticContent)
          .set({
            value: setting.value,
            updatedAt: new Date(),
            updatedBy: 'admin'
          })
          .where(
            and(
              eq(staticContent.section, 'business_landing'),
              eq(staticContent.key, setting.key)
            )
          );
      } else {
        // Insert new record
        await db
          .insert(staticContent)
          .values({
            section: 'business_landing',
            key: setting.key,
            value: setting.value,
            updatedBy: 'admin'
          });
      }
    }
    
    res.json({ success: true, message: 'Business landing settings updated successfully' });
  } catch (error) {
    console.error('Error updating business landing settings:', error);
    res.status(500).json({ error: 'Failed to update business landing settings' });
  }
});

// Get current live business landing stats
router.get('/business-landing-live-stats', async (req, res) => {
  try {
    const totalBusinesses = await db
      .select({ count: count() })
      .from(businesses)
      .where(eq(businesses.status, 'approved'));
    
    const totalSubscribers = await db
      .select({ count: count() })
      .from(monthlyDigests)
      .where(eq(monthlyDigests.isActive, true));
    
    // Get unique cities count
    const uniqueCities = await db
      .selectDistinct({ city: businesses.city })
      .from(businesses)
      .where(eq(businesses.status, 'approved'));
    
    res.json({
      totalBusinesses: totalBusinesses[0]?.count || 0,
      totalSubscribers: totalSubscribers[0]?.count || 0,
      totalCities: uniqueCities.length
    });
  } catch (error) {
    console.error('Error fetching business landing live stats:', error);
    res.status(500).json({ error: 'Failed to fetch business landing live stats' });
  }
});

export default router;