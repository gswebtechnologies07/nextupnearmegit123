import type { Express } from "express";
import path from "path";
import fs from "fs/promises";

export function registerSEORoutes(app: Express) {
  // Main sitemap.xml route (serves static content)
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

  // Dynamic business sitemap is handled by search-console.ts
  // Removed duplicate implementation to prevent conflicts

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