// AMP HTML Templates for NextUpNearMe
// Generates server-side rendered AMP pages for improved mobile performance

export interface AMPPageData {
  title: string;
  description: string;
  url: string;
  canonicalUrl: string;
  structuredData?: any;
  businesses?: any[];
  categories?: any[];
  city?: string;
  category?: string;
}

// Base AMP HTML template
export function generateAMPHTML(data: AMPPageData, bodyContent: string): string {
  const structuredDataScript = data.structuredData 
    ? `<script type="application/ld+json">${JSON.stringify(data.structuredData)}</script>`
    : '';

  return `<!doctype html>
<html ⚡ lang="en">
<head>
  <meta charset="utf-8">
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <title>${data.title}</title>
  <link rel="canonical" href="${data.canonicalUrl}">
  <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
  <meta name="description" content="${data.description}">
  
  <!-- AMP Runtime Scripts -->
  <script async custom-element="amp-carousel" src="https://cdn.ampproject.org/v0/amp-carousel-0.1.js"></script>
  <script async custom-element="amp-sidebar" src="https://cdn.ampproject.org/v0/amp-sidebar-0.1.js"></script>
  <script async custom-element="amp-form" src="https://cdn.ampproject.org/v0/amp-form-0.1.js"></script>
  <script async custom-element="amp-list" src="https://cdn.ampproject.org/v0/amp-list-0.1.js"></script>
  <script async custom-template="amp-mustache" src="https://cdn.ampproject.org/v0/amp-mustache-0.2.js"></script>
  
  <!-- SEO Meta Tags -->
  <meta name="robots" content="index,follow">
  <meta property="og:title" content="${data.title}">
  <meta property="og:description" content="${data.description}">
  <meta property="og:url" content="${data.url}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://www.nextupnearme.com/og-image.png">
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${data.title}">
  <meta name="twitter:description" content="${data.description}">
  <meta name="twitter:image" content="https://www.nextupnearme.com/twitter-card.png">
  
  ${structuredDataScript}
  
  <!-- AMP Boilerplate CSS -->
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  
  <!-- Custom AMP CSS -->
  <style amp-custom>
    /* NextUpNearMe AMP Styles */
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #1a202c;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }
    
    .header {
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      padding: 1rem 0;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .logo {
      font-size: 1.5rem;
      font-weight: bold;
      color: #00BFA6;
      text-decoration: none;
    }
    
    .nav-menu {
      display: none;
    }
    
    .menu-button {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
    }
    
    .hero {
      background: linear-gradient(135deg, #00BFA6 0%, #00A693 100%);
      color: white;
      padding: 3rem 0;
      text-align: center;
    }
    
    .hero h1 {
      font-size: 2.5rem;
      margin-bottom: 1rem;
      font-weight: bold;
    }
    
    .hero p {
      font-size: 1.125rem;
      margin-bottom: 2rem;
      opacity: 0.9;
    }
    
    .section {
      padding: 3rem 0;
    }
    
    .section-title {
      font-size: 2rem;
      font-weight: bold;
      text-align: center;
      margin-bottom: 1rem;
      color: #1a202c;
    }
    
    .section-subtitle {
      text-align: center;
      color: #64748b;
      margin-bottom: 2rem;
      font-size: 1.125rem;
    }
    
    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-top: 2rem;
    }
    
    .category-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      transition: transform 0.2s, box-shadow 0.2s;
      text-decoration: none;
      color: inherit;
    }
    
    .category-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }
    
    .category-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .category-name {
      font-size: 1.125rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }
    
    .category-count {
      color: #64748b;
      font-size: 0.875rem;
    }
    
    .business-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 1rem;
      text-decoration: none;
      color: inherit;
      display: block;
    }
    
    .business-card:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    
    .business-name {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #1a202c;
    }
    
    .business-category {
      color: #00BFA6;
      font-size: 0.875rem;
      font-weight: 500;
      margin-bottom: 0.5rem;
    }
    
    .business-location {
      color: #64748b;
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
    }
    
    .business-status {
      display: inline-block;
      background: #f0fdf4;
      color: #166534;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 500;
    }
    
    .footer {
      background: #1a202c;
      color: white;
      padding: 2rem 0;
      text-align: center;
    }
    
    .cta-button {
      background: #00BFA6;
      color: white;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 500;
      display: inline-block;
      margin: 0.5rem;
    }
    
    .cta-button:hover {
      background: #00A693;
    }
    
    /* Mobile optimizations */
    @media (max-width: 768px) {
      .hero h1 {
        font-size: 2rem;
      }
      
      .hero p {
        font-size: 1rem;
      }
      
      .categories-grid {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
      }
      
      .category-card {
        padding: 1rem;
      }
      
      .category-icon {
        font-size: 2rem;
      }
    }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;
}

// Generate AMP sidebar navigation
export function generateAMPSidebar(): string {
  return `
  <amp-sidebar id="sidebar" layout="nodisplay" side="left">
    <div class="sidebar-content" style="padding: 2rem; background: white; height: 100vh;">
      <h3 style="margin-bottom: 2rem; color: #00BFA6;">Menu</h3>
      <nav>
        <a href="/amp/" style="display: block; padding: 0.75rem 0; text-decoration: none; color: #1a202c; border-bottom: 1px solid #e2e8f0;">Home</a>
        <a href="/amp/categories" style="display: block; padding: 0.75rem 0; text-decoration: none; color: #1a202c; border-bottom: 1px solid #e2e8f0;">Browse Categories</a>
        <a href="/amp/just-opened" style="display: block; padding: 0.75rem 0; text-decoration: none; color: #1a202c; border-bottom: 1px solid #e2e8f0;">Just Opened</a>
        <a href="/list-business" style="display: block; padding: 0.75rem 0; text-decoration: none; color: #1a202c; border-bottom: 1px solid #e2e8f0;">List Your Business</a>
        <a href="/monthly-digest" style="display: block; padding: 0.75rem 0; text-decoration: none; color: #1a202c; border-bottom: 1px solid #e2e8f0;">Monthly Updates</a>
      </nav>
    </div>
  </amp-sidebar>`;
}

// Generate AMP header
export function generateAMPHeader(): string {
  return `
  <header class="header">
    <div class="container">
      <div class="header-content">
        <a href="/amp/" class="logo">NextUpNearMe</a>
        <button class="menu-button" on="tap:sidebar.toggle">☰</button>
      </div>
    </div>
  </header>`;
}

// Generate AMP footer
export function generateAMPFooter(): string {
  return `
  <footer class="footer">
    <div class="container">
      <p>&copy; 2025 NextUpNearMe. All rights reserved.</p>
      <div style="margin-top: 1rem;">
        <a href="/amp/" style="color: white; text-decoration: none; margin: 0 1rem;">Home</a>
        <a href="/about" style="color: white; text-decoration: none; margin: 0 1rem;">About</a>
        <a href="/contact" style="color: white; text-decoration: none; margin: 0 1rem;">Contact</a>
        <a href="/privacy" style="color: white; text-decoration: none; margin: 0 1rem;">Privacy</a>
      </div>
    </div>
  </footer>`;
}