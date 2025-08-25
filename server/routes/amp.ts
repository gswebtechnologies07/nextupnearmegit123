// AMP Routes for NextUpNearMe
// Server-side rendering of AMP pages for improved mobile performance

import express from 'express';
import { storage } from '../storage';
import {
  generateAMPHomePage,
  generateAMPCategoriesPage,
  generateAMPCategoryPage,
  generateAMPBusinessPage,
  generateAMPJustOpenedPage
} from '../amp-pages';

const router = express.Router();

// AMP Home Page
router.get('/', async (req, res) => {
  try {
    // Get categories and featured businesses
    const { ALL_CATEGORIES } = await import('@shared/home-config');
    const allBusinesses = await storage.getBusinesses();
    const featuredBusinesses = allBusinesses
      .filter(b => b.tier === 'tier3' && b.listingType !== 'event')
      .slice(0, 6);

    // Get business counts per category (same logic as main API)
    const businessCountMap: Record<string, number> = {};
    allBusinesses.forEach(business => {
      const category = business.category;
      let mappedCategory = '';
      
      if (category === 'Food & Drink' || category === 'food-drink') {
        mappedCategory = 'Food & Drink';
      } else if (category === 'Shopping' || category === 'retail') {
        mappedCategory = 'Retail & Shopping';
      } else if (category === 'Fitness') {
        mappedCategory = 'Fitness & Wellness';
      } else if (category === 'entertainment' || category === 'Music') {
        mappedCategory = 'Entertainment';
      } else if (category === 'Professional Services' || category === 'Pet Services') {
        mappedCategory = 'Professional Services';
      } else if (category === 'Health & Beauty') {
        mappedCategory = 'Health & Beauty';
      } else if (category === 'Arts' || category === 'Cultural') {
        mappedCategory = 'Arts & Culture';
      } else if (category === 'Hotels' || category === 'hospitality') {
        mappedCategory = 'Travel & Hospitality';
      }
      
      if (mappedCategory) {
        businessCountMap[mappedCategory] = (businessCountMap[mappedCategory] || 0) + 1;
      }
    });

    // Update categories with live counts
    const categoriesWithCounts = ALL_CATEGORIES.map(category => ({
      ...category,
      count: businessCountMap[category.name] || 0
    }));

    const ampHTML = generateAMPHomePage(categoriesWithCounts, featuredBusinesses);
    
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5-minute cache
    res.send(ampHTML);
  } catch (error) {
    console.error('Error generating AMP home page:', error);
    res.status(500).send('Error generating AMP page');
  }
});

// AMP Categories Page
router.get('/categories', async (req, res) => {
  try {
    const { ALL_CATEGORIES } = await import('@shared/home-config');
    const allBusinesses = await storage.getBusinesses();
    
    // Calculate live counts (same logic as above)
    const businessCountMap: Record<string, number> = {};
    allBusinesses.forEach(business => {
      const category = business.category;
      let mappedCategory = '';
      
      if (category === 'Food & Drink' || category === 'food-drink') {
        mappedCategory = 'Food & Drink';
      } else if (category === 'Shopping' || category === 'retail') {
        mappedCategory = 'Retail & Shopping';
      } else if (category === 'Fitness') {
        mappedCategory = 'Fitness & Wellness';
      } else if (category === 'entertainment' || category === 'Music') {
        mappedCategory = 'Entertainment';
      } else if (category === 'Professional Services' || category === 'Pet Services') {
        mappedCategory = 'Professional Services';
      } else if (category === 'Health & Beauty') {
        mappedCategory = 'Health & Beauty';
      } else if (category === 'Arts' || category === 'Cultural') {
        mappedCategory = 'Arts & Culture';
      } else if (category === 'Hotels' || category === 'hospitality') {
        mappedCategory = 'Travel & Hospitality';
      }
      
      if (mappedCategory) {
        businessCountMap[mappedCategory] = (businessCountMap[mappedCategory] || 0) + 1;
      }
    });

    const categoriesWithCounts = ALL_CATEGORIES.map(category => ({
      ...category,
      count: businessCountMap[category.name] || 0
    }));

    const ampHTML = generateAMPCategoriesPage(categoriesWithCounts);
    
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'public, max-age=600'); // 10-minute cache
    res.send(ampHTML);
  } catch (error) {
    console.error('Error generating AMP categories page:', error);
    res.status(500).send('Error generating AMP page');
  }
});

// AMP Category Listings Page
router.get('/categories/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    const allBusinesses = await storage.getBusinesses();
    
    // Filter businesses by category
    const categoryBusinesses = allBusinesses.filter(business => {
      const businessCategory = business.category?.toLowerCase();
      const targetCategory = categoryId.toLowerCase();
      
      // Handle category mapping
      if (targetCategory === 'food-drink') {
        return businessCategory === 'food & drink' || businessCategory === 'food-drink';
      }
      if (targetCategory === 'retail') {
        return businessCategory === 'retail & shopping' || businessCategory === 'shopping' || businessCategory === 'retail';
      }
      if (targetCategory === 'fitness') {
        return businessCategory === 'fitness & wellness' || businessCategory === 'fitness';
      }
      if (targetCategory === 'entertainment') {
        return businessCategory === 'entertainment' || businessCategory === 'music';
      }
      if (targetCategory === 'professional') {
        return businessCategory === 'professional services' || businessCategory === 'pet services';
      }
      if (targetCategory === 'health') {
        return businessCategory === 'health & beauty';
      }
      if (targetCategory === 'arts') {
        return businessCategory === 'arts & culture' || businessCategory === 'arts' || businessCategory === 'cultural';
      }
      if (targetCategory === 'travel') {
        return businessCategory === 'travel & hospitality' || businessCategory === 'hotels' || businessCategory === 'hospitality';
      }
      
      return businessCategory === targetCategory;
    });

    const ampHTML = generateAMPCategoryPage(categoryId, categoryBusinesses);
    
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'public, max-age=600'); // 10-minute cache
    res.send(ampHTML);
  } catch (error) {
    console.error('Error generating AMP category page:', error);
    res.status(500).send('Error generating AMP page');
  }
});

// AMP Business Detail Page
router.get('/business/:businessId', async (req, res) => {
  try {
    const { businessId } = req.params;
    const business = await storage.getBusiness(businessId);
    
    if (!business) {
      return res.status(404).send('Business not found');
    }

    const ampHTML = generateAMPBusinessPage(business);
    
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5-minute cache
    res.send(ampHTML);
  } catch (error) {
    console.error('Error generating AMP business page:', error);
    res.status(500).send('Error generating AMP page');
  }
});

// AMP Just Opened Page
router.get('/just-opened', async (req, res) => {
  try {
    const allBusinesses = await storage.getBusinesses();
    const justOpenedBusinesses = allBusinesses
      .filter(b => b.status === 'recently-opened' && b.listingType !== 'event')
      .slice(0, 20);

    const ampHTML = generateAMPJustOpenedPage(justOpenedBusinesses);
    
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5-minute cache
    res.send(ampHTML);
  } catch (error) {
    console.error('Error generating AMP just opened page:', error);
    res.status(500).send('Error generating AMP page');
  }
});

export default router;