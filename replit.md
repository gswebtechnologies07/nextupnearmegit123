# NextUpNearMe

## Overview
NextUpNearMe is a local discovery platform designed to help users find new and upcoming businesses and events in their city. It highlights businesses about to open, recently opened, relocating, or expanding, serving both locals and business owners seeking pre-launch visibility. It is a full-stack web application featuring a modern, mobile-first design, comprehensive business listing capabilities, notification systems, SEO-optimized city-specific landing pages, dynamic sticky search functionality, and robust SEO implementation. The platform includes a dynamic pricing system enabling real-time tier price adjustments.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The design is mobile-first, using a custom design system with Tailwind CSS and shadcn/ui. The core brand identity uses Black (#000000) for text and Teal (#00BFA6) for CTAs, supporting light and dark modes. Typography uses the Inter font family. Components are reusable, type-safe (TypeScript), and include accessibility attributes.

### Technical Implementations
The frontend uses React with TypeScript and Vite, with React Query for server state management. The backend is an Express.js REST API with TypeScript, modular routing, and centralized error handling. PostgreSQL is the primary database, accessed via Drizzle ORM. Client-side routing is handled by Wouter, supporting SEO-friendly URLs.

### Feature Specifications
Key features include smart duplicate detection, intelligent business type autocomplete, comprehensive admin statistics and content management (including manual business addition and organic city launch management), monthly digest signup, and a business login system for premium tiers. **Production environment maintains 5 active business listings with consistent "monthly digest" newsletter text across all platforms.** The platform implements a tiered listing system (Free, Basic Paid, Featured) with one-time payments, defining progressive feature sets and visibility. Featured businesses always appear at the top of search results. A smart sorting system prioritizes recently opened businesses. The system includes a comprehensive 16-status lifecycle for listings with automated transitions and manual admin override. An advanced anti-spam and security system employs rate limiting, honeypot protection, content validation, and IP reputation monitoring. Photo and Google Maps visibility are tier-restricted. The system includes a complete email infrastructure with 55 distinct email templates and a comprehensive email settings management system allowing dynamic configuration of all platform email addresses through the admin console. **A streamlined contact form integration system handles all customer communications directly through the website, with complete email management in the admin console featuring read/unread tracking and reply management.** Admin console features advanced pagination and dynamic management of popular cities and pricing. A real-time statistics system provides live database counts for platform growth tracking. Testimonials and story submission are integrated into a single page. **Complete business account security system with required email capture on listing creation, automatic Featured tier account creation, comprehensive password management, and first-login security prompts.**

## External Dependencies

### UI and Styling
- **Radix UI**: Headless, accessible UI primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **shadcn/ui**: Component library.
- **Lucide React**: Icon library.

### State Management and API
- **TanStack React Query**: Server state management.
- **React Hook Form**: Form state management and validation.
- **Hookform Resolvers**: Form validation schema integration.

### Database and ORM
- **Neon Database**: PostgreSQL-compatible serverless database.
- **Drizzle ORM**: Type-safe ORM.
- **Drizzle Kit**: Migration and schema management.

### Development and Build Tools
- **Vite**: Build tool and development server.
- **TypeScript**: Static type checking.
- **ESBuild**: JavaScript bundler.

### Form Validation and Utilities
- **Zod**: Schema validation library.
- **date-fns**: Date utility library.
- **clsx**: Conditional CSS class names utility.
- **class-variance-authority**: Variant-based component APIs utility.

### Session Management
- **connect-pg-simple**: PostgreSQL session store.
- **Express Session**: Session middleware.

### Email and Communication
- **SendGrid**: Complete email solution for transactional and marketing emails, including inbound email parsing and webhook integration for real-time inbox management. **Fully configured and operational with live email routing.**

### Analytics and Tracking
- **Google Analytics 4**: Complete user behavior tracking with measurement ID G-XBWC16JF9K. Tracks page views, business interactions, follow actions, search queries, and user engagement. **Fully configured and operational with real-time data collection.**

### SEO and Search Engine Optimization
- **Comprehensive SEO Infrastructure**: Dynamic sitemaps (main, businesses, cities), robots.txt, structured data (JSON-LD), enhanced meta tags, Open Graph, and Twitter Cards. **Fully implemented and crawler-ready.**
- **Google Search Console**: Verified and operational with verification code nV10MOAK-K3UwCPZYjhzz_skCw8sY5o7URTjMSq5WHQ. Sitemaps ready for submission and indexing. **Live and verified for search engine discovery.**
- **Advanced Schema Markup**: LocalBusiness, WebSite, BreadcrumbList, FAQ, and Organization structured data components for enhanced search visibility. **Automatically generated across all pages.**