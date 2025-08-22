# NextUpNearMe

## Overview
NextUpNearMe is a local discovery platform designed to help users find new and upcoming businesses and events in their city. It highlights businesses that are about to open, have recently opened, are relocating, or expanding. The platform serves both locals seeking new experiences and business owners aiming for pre-launch visibility. It is a full-stack web application with a React frontend, Express.js backend, and PostgreSQL database, featuring a modern, mobile-first design, comprehensive business listing capabilities, notification systems, SEO-optimized city-specific landing pages, dynamic sticky search functionality, and robust SEO implementation including structured data and friendly URLs.

**Status: DEPLOYED TO PRODUCTION** - nextupnearme.com is live with custom favicon, improved search UX ("Enter City to search"), complete platform statistics management system, fully functional admin console pagination system with tabbed business details interface (Details/Photos), complete SendGrid email system operational with verified domain authentication (@nextupnearme.com), Stripe payment gateway ready for Atlanta business launch, and **NEW: Configurable Pricing System** allowing real-time tier price adjustments across website and Stripe integration.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend uses React with TypeScript, built with Vite. UI components are constructed using shadcn/ui with Radix UI primitives. Styling is handled via Tailwind CSS with a custom design system. State management utilizes React Query (TanStack Query) for server state and React's built-in state management for local UI state.

### Backend Architecture
The backend is a REST API built with Express.js and TypeScript, featuring a modular route structure and centralized error handling middleware. It includes request logging and response time tracking, supporting both development and production environments. A production database seeding system provides one-time initialization of starter businesses across multiple cities.

### Database Layer
PostgreSQL is the primary database, accessed via Drizzle ORM for type-safe operations. The schema includes tables for users, businesses, notifications, and weekly digest subscriptions. Drizzle Kit is used for migrations. The system uses DatabaseStorage for persistent data storage, eliminating data loss on server restarts. Production and development both use Neon Database for reliable data persistence. A seeding endpoint (`/api/admin/seed-production`) allows one-time population of production databases with starter content.

### Component Architecture
The UI follows a component-based architecture with reusable components organized into sections, layout, and utility categories. Components are type-safe (TypeScript) and include accessibility and testing attributes. Specialized components include business listing elements and an advanced CitySearch component.

### Routing and Navigation
Client-side routing is handled by Wouter. The application features comprehensive navigation with sticky search functionality that appears on scroll, replacing navigation links. The routing structure supports SEO-friendly URLs for cities and business categories.

### Styling and Theming
The design system uses CSS custom properties for theming, supporting light and dark modes. The core brand identity uses Black (#000000) for text and Teal (#00BFA6) for CTAs and accents, with support colors and variations. Typography uses the Inter font family. The design is mobile-first with responsive breakpoints.

### Core Features & Design Decisions
- **Duplicate Detection & Anti-Spam**: Smart algorithms check for name/address similarity and proximity during submission, offering users options to claim, report, or add new. Admin review is required for flagged submissions.
- **Business Type Autocomplete**: Intelligent suggestions for business type input from 112 subcategories across 12 main categories, with real-time filtering and admin flagging for new types.
- **Admin Statistics Management**: Allows toggling between manual entry and automated calculation for platform statistics (listings, cities, subscribers, etc.), with real-time updates across the site.
- **Manual Business Addition**: Admin interface for direct business creation, including full forms, featured business toggling, and status management.
- **Organic City Launch Management**: Cities are automatically created when businesses submit from new locations. Admin approves pending cities for launch, creating organic growth based on real business demand. Includes waitlist management and automated email notifications for city launches.
- **Weekly Digest Signup**: Form validation with smart city suggestions and API integration for subscriptions.
- **Home Page Configuration**: Centralized content management for popular cities and category selection, with automatic validation and hot reload support.
- **Business Login System**: Dashboard access provided only to Tier 3 businesses, with automatic account creation and login access points across the site.
- **Social Media Capture & Display**: Social media links (Facebook, Instagram, Twitter/X, LinkedIn) are captured during submission for all businesses but only displayed publicly for Tier 2+ listings. Free tier businesses can add social media data during submission but it remains hidden until they upgrade.
- **Tier System Benefits**: Defines distinct feature sets for Free (Tier 1), Basic Paid (Tier 2), and Featured (Tier 3) listings, offering progressive levels of visibility and functionality.
- **One-Time Payment Structure**: All listing tiers (Free, Enhanced $9.99, Featured $29.99) are one-time payments, not subscriptions. All listings are active from posted date until 30 days after opening for businesses (events until event day).
- **Tier 1 Generic Descriptions**: Free listings show generic business descriptions instead of custom ones and hide contact information. Enhanced tier ($9.99) unlocks custom descriptions, contact info display, social media links, and weekly stats email. Featured tier ($29.99) adds advanced dashboard, 5 photos total, homepage spotlight, and featured placement.
- **Featured Business Priority**: Tier 3 (Featured) businesses always appear at the top of all searches and listings, regardless of the selected sort option, ensuring maximum visibility for premium subscribers.
- **Smart Sorting System**: Default sorting shows "Most Recent" opened businesses first, with "Soonest Opening" and "Featured First" as additional options. The system prioritizes recently opened businesses to highlight new opportunities.
- **SEO Implementation**: Comprehensive URL structure, dynamic meta tags, extensive structured data (LocalBusiness, ItemList, FAQPage, Event, BreadcrumbList), SEO templates for all page types, friendly URLs, internal linking, canonical URLs, Open Graph, and technical SEO optimizations.
- **Comprehensive Status System**: 16 distinct listing statuses covering complete lifecycle from draft to deletion, including core lifecycle (Draft, Pending Review, Under Review, Approved/Live, Featured, Sponsored), special visibility (Recently Opened, Open Today, Coming Soon, Date Pending), problem flags (Duplicate Suspected, Flagged/Reported, Rejected), and end-of-life states (Expired, Archived, Deleted). Automated status transitions based on dates and business rules with manual admin override capabilities.
- **Comprehensive Admin Management System**: Full-featured admin dashboard with tabbed interface providing listings management (creating/managing all business and event content), accounts management (Featured tier business dashboards), status management, social media oversight, category approval workflow, and comprehensive business lifecycle management. Includes real-time statistics, bulk operations, automated status transitions, admin notes system, and audit trails for all administrative actions.
- **Dynamic Popular Cities Management**: Admin console manages popular cities that appear in all city dropdowns throughout the application. Popular cities selected in the admin interface automatically appear in the Featured Upcoming section dropdown, Just Opened section dropdown, and all other city selectors across the platform, replacing hardcoded placeholder cities with admin-controlled dynamic content. The main hero search bar remains blank by default for optimal user experience, while section dropdowns automatically default to the first popular city.
- **Advanced Anti-Spam & Security System**: Multi-layered protection including rate limiting (max 3 business submissions per IP/hour), honeypot protection, content validation (blocks disposable emails, excessive caps, too many links), velocity checks, spam keyword filtering, duplicate detection, IP reputation monitoring, and business email validation. Comprehensive spam scoring system analyzes content patterns and flags suspicious submissions for manual review.
- **Photo Requirements & Tier-Based Visibility**: All listings require 1-3 high-quality photos (5MB max each, JPEG/PNG/WebP). Photos are stored for all tiers but only displayed publicly for Basic ($9.99) and Featured ($29.99) listings. Free tier photos remain hidden until upgrade, encouraging tier advancement while maintaining listing completeness.
- **Google Maps Tier Restrictions**: Interactive Google Maps and map previews are completely hidden for Tier 1 (free) listings. Only Tier 2 ($9.99) and Tier 3 ($29.99) businesses can display map previews on business cards and interactive maps on profile pages. Free tier businesses show upgrade prompts instead of maps, encouraging tier advancement.
- **Complete Email Infrastructure**: Implemented comprehensive 55-email system including Business lifecycle emails (25), Admin notification emails (13), Customer engagement emails (10), and Critical workflow emails (7), with automated triggers for all platform events. Features professional HTML templates, tier-specific messaging, performance tracking, payment confirmations, customer engagement campaigns, business status transitions, payment management, city launch notifications, and complete admin workflow management. All customer feedback emails now direct to the combined testimonials page.
- **Advanced Admin Console Pagination**: Comprehensive pagination system with 20 listings per page, total count display ("Showing X to Y of Z listings"), Previous/Next navigation, page number controls, smart filter reset functionality, and full integration with search and status filters. Handles unlimited business listings with professional styling and responsive design.
- **Configurable Pricing System**: Complete dynamic pricing management allowing admins to adjust tier2 and tier3 pricing in real-time. Updates both website displays and Stripe payment processing automatically. Includes admin interface for modifying tier names, prices, descriptions, and feature lists. All payment flows use database-driven pricing instead of hardcoded values.
- **Real-Time Statistics System**: Platform statistics automatically switch between manual and automatic calculation modes. In automatic mode, homepage statistics display live database counts (37 total businesses), updating dynamically as businesses are added or removed. System preserves configuration metadata while providing real-time data accuracy for business growth tracking.
- **Combined Success Stories Platform**: Consolidated `/testimonials` and `/share-story` into one comprehensive page with dual-tab functionality. Features "Read Stories" tab for browsing testimonials with filtering options and "Share Your Story" tab with complete submission form. Smart routing automatically opens Share tab when visiting `/share-story` URL, providing seamless user experience while reducing page maintenance overhead.

## External Dependencies

### UI and Styling
- **Radix UI**: Headless, accessible UI primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **shadcn/ui**: Component library built on Radix UI and Tailwind CSS.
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
- **Vite**: Fast build tool and development server.
- **TypeScript**: Static type checking.
- **ESBuild**: Fast JavaScript bundler.

### Form Validation and Utilities
- **Zod**: Schema validation library.
- **date-fns**: Date utility library.
- **clsx**: Conditional CSS class names utility.
- **class-variance-authority**: Variant-based component APIs utility.

### Session Management
- **connect-pg-simple**: PostgreSQL session store.
- **Express Session**: Session middleware.

### Email and Communication
- **SendGrid**: Complete email solution for both inbound and outbound emails, including transactional emails, notifications, monthly digests, business lifecycle emails, and waitlist alerts.
- **Inbound Email Parsing**: SendGrid webhook system processes incoming emails at `parse.nextupnearme.com` with intelligent routing for contact inquiries, business submissions, support requests, and admin notifications.
- **Comprehensive Email System**: Complete 55-email template library covering Business Emails (25), Admin Emails (13), and Customer Emails (10), plus Critical Workflow emails (7). All emails feature responsive HTML templates with brand-consistent styling and automated triggers based on business lifecycle events and admin actions.