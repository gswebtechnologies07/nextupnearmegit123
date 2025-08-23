import type { Express } from "express";
import path from "path";
import fs from "fs/promises";

export function registerSEORoutes(app: Express) {
  // Serve sitemap.xml
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
      const sitemap = await fs.readFile(sitemapPath, 'utf-8');
      res.set('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      console.error('Error serving sitemap:', error);
      res.status(404).send('Sitemap not found');
    }
  });

  // Serve robots.txt
  app.get('/robots.txt', async (req, res) => {
    try {
      const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');
      const robots = await fs.readFile(robotsPath, 'utf-8');
      res.set('Content-Type', 'text/plain');
      res.send(robots);
    } catch (error) {
      console.error('Error serving robots.txt:', error);
      res.status(404).send('Robots.txt not found');
    }
  });

  // Generate dynamic sitemap for businesses
  app.get('/sitemap-businesses.xml', async (req, res) => {
    try {
      // This would fetch actual businesses from database
      // For now, using placeholder structure
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Business profiles would be dynamically generated here -->
  <!-- Example structure:
  <url>
    <loc>https://www.nextupnearme.com/business/123</loc>
    <lastmod>2025-08-23</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  -->
</urlset>`;
      
      res.set('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      console.error('Error generating business sitemap:', error);
      res.status(500).send('Error generating sitemap');
    }
  });

  // Submit sitemap to search engines (trigger endpoint)
  app.post('/api/submit-sitemap', async (req, res) => {
    try {
      const sitemapUrl = 'https://www.nextupnearme.com/sitemap.xml';
      
      // Google Search Console submission
      const googleUrl = `https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`;
      
      // Bing Webmaster Tools submission  
      const bingUrl = `https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`;
      
      // Return URLs for manual submission
      res.json({
        message: 'Sitemap submission URLs generated',
        google: googleUrl,
        bing: bingUrl,
        sitemap: sitemapUrl
      });
    } catch (error) {
      console.error('Error submitting sitemap:', error);
      res.status(500).json({ error: 'Failed to submit sitemap' });
    }
  });
}