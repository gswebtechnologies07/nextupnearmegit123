import type { Express } from "express";
import { storage } from "../storage";

export function registerSearchConsoleRoutes(app: Express) {
  
  // Google Search Console verification endpoint
  app.get('/google-site-verification', async (req, res) => {
    // Return Google verification meta tag or file content
    // This will be configured based on your Google Search Console setup
    res.set('Content-Type', 'text/html');
    res.send(`<html><head><meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" /></head><body></body></html>`);
  });

  // Bing Webmaster Tools verification
  app.get('/BingSiteAuth.xml', async (req, res) => {
    const bingAuth = `<?xml version="1.0"?>
<users>
  <user>YOUR_BING_VERIFICATION_CODE</user>
</users>`;
    res.set('Content-Type', 'application/xml');
    res.send(bingAuth);
  });

  // Dynamic sitemap generation with real business data
  app.get('/sitemap-businesses.xml', async (req, res) => {
    try {
      // Get all businesses from database  
      const businesses = await storage.getBusinesses({ limit: 1000 });
      
      let businessUrls = '';
      if (businesses && businesses.length > 0) {
        businesses.forEach(business => {
          if (business && business.id) {
            const lastmod = new Date().toISOString().split('T')[0];
            const slug = business.slug || business.id;
            businessUrls += `
  <url>
    <loc>https://www.nextupnearme.com/business/${slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
          }
        });
      }
      
      // Add fallback URLs if no businesses found to prevent empty sitemap
      if (!businessUrls) {
        businessUrls = `
  <url>
    <loc>https://www.nextupnearme.com/categories</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      }

      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${businessUrls}
</urlset>`;
      
      res.set('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      console.error('Error generating business sitemap:', error);
      // Send a valid XML response even on error
      const emptySitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
</urlset>`;
      res.set('Content-Type', 'application/xml');
      res.send(emptySitemap);
    }
  });

  // City-specific sitemap
  app.get('/sitemap-cities.xml', async (req, res) => {
    try {
      const cities = await storage.getPopularCities();
      
      let cityUrls = '';
      if (cities && cities.length > 0) {
        cities.forEach(city => {
          if (city && city.value) {
            cityUrls += `
  <url>
    <loc>https://www.nextupnearme.com/city/${city.value}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`;
          }
        });
      }
      
      // Add fallback URLs if no cities found to prevent empty sitemap
      if (!cityUrls) {
        const fallbackCities = ['atlanta-ga', 'austin-tx', 'miami-fl', 'denver-co'];
        fallbackCities.forEach(citySlug => {
          cityUrls += `
  <url>
    <loc>https://www.nextupnearme.com/city/${citySlug}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`;
        });
      }

      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${cityUrls}
</urlset>`;
      
      res.set('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      console.error('Error generating city sitemap:', error);
      // Send a valid XML response even on error
      const emptySitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
</urlset>`;
      res.set('Content-Type', 'application/xml');
      res.send(emptySitemap);
    }
  });

  // Master sitemap index
  app.get('/sitemap-index.xml', async (req, res) => {
    const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://www.nextupnearme.com/sitemap.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.nextupnearme.com/sitemap-businesses.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.nextupnearme.com/sitemap-cities.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
</sitemapindex>`;
    
    res.set('Content-Type', 'application/xml');
    res.send(sitemapIndex);
  });

  // Submit to search engines endpoint
  app.post('/api/submit-to-search-engines', async (req, res) => {
    try {
      const { sitemap = 'sitemap.xml' } = req.body;
      const sitemapUrl = `https://www.nextupnearme.com/${sitemap}`;
      
      // Generate submission URLs
      const submissions = {
        google: {
          ping: `https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`,
          console: 'https://search.google.com/search-console',
          instructions: 'Add property, verify ownership, submit sitemap in Search Console'
        },
        bing: {
          ping: `https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`,
          webmaster: 'https://www.bing.com/webmasters',
          instructions: 'Add site, verify ownership, submit sitemap in Webmaster Tools'
        },
        indexNow: {
          endpoint: 'https://api.indexnow.org/indexnow',
          instructions: 'Real-time URL submission for immediate indexing'
        }
      };
      
      res.json({
        message: 'Search engine submission URLs generated',
        sitemap: sitemapUrl,
        submissions
      });
    } catch (error) {
      console.error('Error generating submission URLs:', error);
      res.status(500).json({ error: 'Failed to generate submission URLs' });
    }
  });

  // IndexNow real-time submission
  app.post('/api/indexnow-submit', async (req, res) => {
    try {
      const { urls } = req.body;
      
      if (!urls || !Array.isArray(urls)) {
        return res.status(400).json({ error: 'URLs array is required' });
      }

      // IndexNow submission payload
      const payload = {
        host: 'www.nextupnearme.com',
        key: 'YOUR_INDEXNOW_KEY', // You'll need to generate this
        keyLocation: 'https://www.nextupnearme.com/indexnow-key.txt',
        urlList: urls
      };

      // In production, you would actually submit to IndexNow
      // const response = await fetch('https://api.indexnow.org/indexnow', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(payload)
      // });

      res.json({
        message: 'URLs prepared for IndexNow submission',
        payload,
        note: 'Configure IndexNow key for real-time submissions'
      });
    } catch (error) {
      console.error('Error with IndexNow submission:', error);
      res.status(500).json({ error: 'IndexNow submission failed' });
    }
  });
}