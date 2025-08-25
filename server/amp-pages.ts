// AMP Page Generators for NextUpNearMe
// Server-side rendered AMP pages with dynamic content

import { generateAMPHTML, generateAMPSidebar, generateAMPHeader, generateAMPFooter, AMPPageData } from './amp-templates';

// AMP Home Page
export function generateAMPHomePage(categories: any[], featuredBusinesses: any[]): string {
  const data: AMPPageData = {
    title: 'NextUpNearMe - Discover What\'s Opening Near You | AMP',
    description: 'Discover new and upcoming businesses in your city. Find restaurants, shops, and local events before they launch. Mobile-optimized AMP experience.',
    url: 'https://www.nextupnearme.com/amp/',
    canonicalUrl: 'https://www.nextupnearme.com/',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "NextUpNearMe",
      "description": "Discover new and upcoming businesses in your city",
      "url": "https://www.nextupnearme.com",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://www.nextupnearme.com/search?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  };

  const categoriesHTML = categories.map(category => `
    <a href="/amp/categories/${category.id}" class="category-card">
      <div class="category-icon">${category.icon}</div>
      <div class="category-name">${category.name}</div>
      <div class="category-count">${category.count} listings</div>
    </a>
  `).join('');

  const featuredHTML = featuredBusinesses.map(business => `
    <a href="/amp/business/${business.id}" class="business-card">
      <div class="business-name">${business.name}</div>
      <div class="business-category">${business.category}</div>
      <div class="business-location">${business.city}, ${business.state || ''}</div>
      <span class="business-status">${business.status === 'recently-opened' ? 'Just Opened' : 'Opening Soon'}</span>
    </a>
  `).join('');

  const bodyContent = `
    ${generateAMPSidebar()}
    ${generateAMPHeader()}
    
    <main>
      <!-- Hero Section -->
      <section class="hero">
        <div class="container">
          <h1>Discover What's Opening Near You</h1>
          <p>Find new restaurants, shops, and businesses opening soon in your city</p>
          <a href="/list-business" class="cta-button">List Your Business</a>
          <a href="/monthly-digest" class="cta-button">Get Updates</a>
        </div>
      </section>

      <!-- Categories Section -->
      <section class="section">
        <div class="container">
          <h2 class="section-title">Browse by Category</h2>
          <p class="section-subtitle">Explore upcoming businesses by type</p>
          <div class="categories-grid">
            ${categoriesHTML}
          </div>
          <div style="text-align: center; margin-top: 2rem;">
            <a href="/amp/categories" class="cta-button">View All Categories</a>
          </div>
        </div>
      </section>

      <!-- Featured Businesses Section -->
      ${featuredBusinesses.length > 0 ? `
      <section class="section" style="background-color: #f8fafc;">
        <div class="container">
          <h2 class="section-title">Featured Openings</h2>
          <p class="section-subtitle">Don't miss these exciting new businesses</p>
          <div>
            ${featuredHTML}
          </div>
          <div style="text-align: center; margin-top: 2rem;">
            <a href="/amp/just-opened" class="cta-button">See All Recent Openings</a>
          </div>
        </div>
      </section>
      ` : ''}
    </main>

    ${generateAMPFooter()}
  `;

  return generateAMPHTML(data, bodyContent);
}

// AMP Categories Page
export function generateAMPCategoriesPage(categories: any[]): string {
  const data: AMPPageData = {
    title: 'Browse Categories - NextUpNearMe | AMP',
    description: 'Browse all business categories on NextUpNearMe. Find restaurants, retail, fitness, entertainment and more opening near you.',
    url: 'https://www.nextupnearme.com/amp/categories',
    canonicalUrl: 'https://www.nextupnearme.com/categories',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Business Categories",
      "description": "Browse all business categories on NextUpNearMe",
      "url": "https://www.nextupnearme.com/categories"
    }
  };

  const categoriesHTML = categories.map(category => `
    <a href="/amp/categories/${category.id}" class="category-card">
      <div class="category-icon">${category.icon}</div>
      <div class="category-name">${category.name}</div>
      <div class="category-count">${category.count} listings</div>
    </a>
  `).join('');

  const bodyContent = `
    ${generateAMPSidebar()}
    ${generateAMPHeader()}
    
    <main>
      <!-- Page Header -->
      <section style="padding: 2rem 0; background-color: #f8fafc;">
        <div class="container">
          <h1 class="section-title">Browse Categories</h1>
          <p class="section-subtitle">Discover upcoming businesses by category</p>
        </div>
      </section>

      <!-- Categories Grid -->
      <section class="section">
        <div class="container">
          <div class="categories-grid">
            ${categoriesHTML}
          </div>
        </div>
      </section>
    </main>

    ${generateAMPFooter()}
  `;

  return generateAMPHTML(data, bodyContent);
}

// AMP Category Listings Page
export function generateAMPCategoryPage(category: string, businesses: any[]): string {
  const categoryName = category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' & ');
  
  const data: AMPPageData = {
    title: `${categoryName} Businesses - NextUpNearMe | AMP`,
    description: `Discover new ${categoryName.toLowerCase()} businesses opening near you. Find the latest restaurants, shops, and services in this category.`,
    url: `https://www.nextupnearme.com/amp/categories/${category}`,
    canonicalUrl: `https://www.nextupnearme.com/categories?category=${category}`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": `${categoryName} Businesses`,
      "description": `Discover new ${categoryName.toLowerCase()} businesses opening near you`,
      "url": `https://www.nextupnearme.com/categories?category=${category}`
    }
  };

  const businessesHTML = businesses.map(business => `
    <a href="/amp/business/${business.id}" class="business-card">
      <div class="business-name">${business.name}</div>
      <div class="business-category">${business.category}</div>
      <div class="business-location">${business.city}, ${business.state || ''}</div>
      <span class="business-status">${business.status === 'recently-opened' ? 'Just Opened' : 'Opening Soon'}</span>
      ${business.openingDate ? `<div style="color: #64748b; font-size: 0.75rem; margin-top: 0.5rem;">Opens: ${business.openingDate}</div>` : ''}
    </a>
  `).join('');

  const bodyContent = `
    ${generateAMPSidebar()}
    ${generateAMPHeader()}
    
    <main>
      <!-- Page Header -->
      <section style="padding: 2rem 0; background-color: #f8fafc;">
        <div class="container">
          <h1 class="section-title">${categoryName} Businesses</h1>
          <p class="section-subtitle">Discover new ${categoryName.toLowerCase()} businesses opening near you</p>
        </div>
      </section>

      <!-- Businesses List -->
      <section class="section">
        <div class="container">
          ${businesses.length > 0 ? businessesHTML : `
            <div style="text-align: center; padding: 3rem 0;">
              <h3>No businesses found in this category yet</h3>
              <p>Check back soon for new listings!</p>
              <a href="/list-business" class="cta-button">List Your Business</a>
            </div>
          `}
        </div>
      </section>
    </main>

    ${generateAMPFooter()}
  `;

  return generateAMPHTML(data, bodyContent);
}

// AMP Business Detail Page
export function generateAMPBusinessPage(business: any): string {
  const data: AMPPageData = {
    title: `${business.name} - ${business.city} | NextUpNearMe AMP`,
    description: `${business.description || `Discover ${business.name} opening in ${business.city}. ${business.category} business opening ${business.openingDate || 'soon'}.`}`,
    url: `https://www.nextupnearme.com/amp/business/${business.id}`,
    canonicalUrl: `https://www.nextupnearme.com/business/${business.id}`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": business.name,
      "description": business.description,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": business.city,
        "addressRegion": business.state
      },
      "openingDate": business.openingDate
    }
  };

  const bodyContent = `
    ${generateAMPSidebar()}
    ${generateAMPHeader()}
    
    <main>
      <!-- Business Header -->
      <section style="padding: 2rem 0; background-color: #f8fafc;">
        <div class="container">
          <h1 class="section-title">${business.name}</h1>
          <p style="text-align: center; color: #00BFA6; font-size: 1.125rem; margin-bottom: 0.5rem;">${business.category}</p>
          <p style="text-align: center; color: #64748b; margin-bottom: 1rem;">${business.city}, ${business.state || ''}</p>
          <div style="text-align: center;">
            <span class="business-status">${business.status === 'recently-opened' ? 'Just Opened' : 'Opening Soon'}</span>
          </div>
        </div>
      </section>

      <!-- Business Details -->
      <section class="section">
        <div class="container">
          <div style="max-width: 800px; margin: 0 auto;">
            ${business.description ? `
              <div style="margin-bottom: 2rem;">
                <h2 style="font-size: 1.5rem; margin-bottom: 1rem;">About</h2>
                <p style="line-height: 1.8;">${business.description}</p>
              </div>
            ` : ''}
            
            <div style="display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
              ${business.openingDate ? `
                <div style="background: white; padding: 1.5rem; border-radius: 8px; border: 1px solid #e2e8f0;">
                  <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem; color: #374151;">Opening Date</h3>
                  <p style="color: #00BFA6; font-weight: 500;">${business.openingDate}</p>
                </div>
              ` : ''}
              
              <div style="background: white; padding: 1.5rem; border-radius: 8px; border: 1px solid #e2e8f0;">
                <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem; color: #374151;">Category</h3>
                <p style="color: #64748b;">${business.category}</p>
              </div>
              
              <div style="background: white; padding: 1.5rem; border-radius: 8px; border: 1px solid #e2e8f0;">
                <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem; color: #374151;">Location</h3>
                <p style="color: #64748b;">${business.city}, ${business.state || ''}</p>
              </div>
            </div>
            
            <div style="text-align: center; margin-top: 3rem;">
              <a href="/monthly-digest" class="cta-button">Get Notified</a>
              <a href="/amp/" class="cta-button" style="background: #64748b;">Browse More</a>
            </div>
          </div>
        </div>
      </section>
    </main>

    ${generateAMPFooter()}
  `;

  return generateAMPHTML(data, bodyContent);
}

// AMP Just Opened Page
export function generateAMPJustOpenedPage(businesses: any[]): string {
  const data: AMPPageData = {
    title: 'Just Opened Businesses - NextUpNearMe | AMP',
    description: 'Discover businesses that just opened near you. Be the first to visit these new restaurants, shops, and services.',
    url: 'https://www.nextupnearme.com/amp/just-opened',
    canonicalUrl: 'https://www.nextupnearme.com/just-opened',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Just Opened Businesses",
      "description": "Recently opened businesses near you",
      "url": "https://www.nextupnearme.com/just-opened"
    }
  };

  const businessesHTML = businesses.map(business => `
    <a href="/amp/business/${business.id}" class="business-card">
      <div class="business-name">${business.name}</div>
      <div class="business-category">${business.category}</div>
      <div class="business-location">${business.city}, ${business.state || ''}</div>
      <span class="business-status">Just Opened</span>
    </a>
  `).join('');

  const bodyContent = `
    ${generateAMPSidebar()}
    ${generateAMPHeader()}
    
    <main>
      <!-- Page Header -->
      <section style="padding: 2rem 0; background: linear-gradient(135deg, #00BFA6 0%, #00A693 100%); color: white;">
        <div class="container">
          <h1 style="font-size: 2.5rem; text-align: center; margin-bottom: 1rem;">Just Opened</h1>
          <p style="text-align: center; font-size: 1.125rem; opacity: 0.9;">Be the first to discover these new businesses</p>
        </div>
      </section>

      <!-- Businesses List -->
      <section class="section">
        <div class="container">
          ${businesses.length > 0 ? businessesHTML : `
            <div style="text-align: center; padding: 3rem 0;">
              <h3>No recently opened businesses yet</h3>
              <p>Check back soon for new openings!</p>
              <a href="/list-business" class="cta-button">List Your Business</a>
            </div>
          `}
        </div>
      </section>
    </main>

    ${generateAMPFooter()}
  `;

  return generateAMPHTML(data, bodyContent);
}