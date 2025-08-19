# NextUpNearMe

## Overview

NextUpNearMe is a local discovery platform that helps people find upcoming businesses and events in their city. The platform highlights places that are about to open, recently opened, relocating, or expanding, serving both locals looking for new experiences and business owners seeking visibility before their launch.

The application is built as a full-stack web application with a React frontend, Express.js backend, and PostgreSQL database. It features a modern, mobile-first design with alternating section backgrounds for visual contrast, comprehensive business listing capabilities, notification systems, city-specific landing pages optimized for SEO, dynamic sticky search functionality with reliable fixed navigation header, and comprehensive SEO implementation with structured data, friendly URLs, and meta optimization for maximum search visibility.

## User Preferences

Preferred communication style: Simple, everyday language.

## Important Platform Features

### Duplicate Detection & Anti-Spam System (COMPLETED - Aug 19, 2025)
- **Smart Detection Algorithm**: Name similarity (60% threshold), address matching (70% threshold), proximity checks (0.1 mile radius)
- **Real-time Validation**: Checks for duplicates during business submission form process
- **4-Option User Flow**: Claim existing business, report relocation, expansion location, or different business
- **Admin Tracking**: Complete audit trail of all duplicate detections and user actions in admin console
- **Storage Integration**: Uses MemStorage layer for consistent data access across platform
- **Form Integration**: Duplicate dialog appears seamlessly during "Continue to Preview" step
- **Approval Workflow**: All duplicate-flagged submissions require admin review with full context
- **Test Data Available**: "Joe's Pizza" at "123 Main Street, Atlanta, GA 30301" triggers 100% match detection

### Business Type Autocomplete System (COMPLETED - Aug 19, 2025)
- **Smart Autocomplete**: Input field with intelligent suggestions like city search functionality
- **Comprehensive Categories**: 112 approved subcategories across 12 main categories
- **Real-time Filtering**: Shows 8 most relevant suggestions as user types
- **Admin Flagging**: New business types automatically flagged for admin review and platform addition
- **Enhanced UX**: Darker form field text for better readability, proper focus/blur handling
- **Complete Coverage**: Food & Drink, Health & Wellness, Beauty & Grooming, Retail & Shopping, Events & Experiences, Home & Local Services, Professional Services, Kids & Education, Pets, Entertainment & Leisure, Deals & Launch Offers, Coming Soon & Pre-Launch

### Admin Statistics Management System
- **Manual vs Automated Control**: Toggle between manual number entry and automated calculation from database
- **Comprehensive Statistics**: Total listings, cities, subscribers, featured businesses, recent openings, pending approvals, active business users
- **Real-time Updates**: Changes reflect instantly across all website pages (homepage, about, admin dashboard)
- **Launch-Ready**: Perfect for controlling platform perception before reaching scale
- **Easy Management**: Single admin interface in "Stats" tab controls all website numbers
- **Documentation**: Complete guide available in `README_STATS_CONFIG.md`

### Manual Business Addition System  
- **Admin Business Creation**: Add businesses directly through admin interface during platform buildup
- **Complete Business Forms**: All tiers, statuses, contact info, opening dates, special offers
- **Featured Business Control**: Toggle featured status for Tier 3 businesses
- **Status Management**: Set pending, approved, upcoming, recently opened, flagged, rejected statuses
- **Owner Dashboard Access**: Tier 3 businesses automatically receive dashboard login credentials

### City Launch Management System
- **Comprehensive City Control**: Cities auto-populate from business listings or can be added manually by admin
- **Waitlist Management**: Users can join city waitlists for launch notifications before cities go live
- **Email Notifications**: Automatic launch emails sent to all waitlist subscribers when cities activate
- **Launch Tracking**: Track waitlist size, business count, launch dates, and notification status per city
- **Admin Launch Console**: Single-click city activation with instant email campaign to waitlist subscribers
- **City Status Management**: Toggle cities active/inactive, view launch history, manage waitlist data
- **Auto City Creation**: New cities automatically created when businesses submit listings in unlisted cities

## Important Platform Features

### Weekly Digest Signup System
- **Complete form validation**: Name, Email Address, and Preferred City fields with proper validation
- **Smart city suggestions**: Users type city name and get intelligent autocomplete suggestions (no search icon)
- **Consistent UX**: City input matches main search functionality but simplified for modal context
- **API integration**: Successfully connects to `/api/weekly-digest` endpoint with proper database storage
- **Modal accessibility**: Clean, user-friendly dialog with proper form controls and error handling

### Home Page Configuration System
- **Central configuration** in `shared/home-config.ts` for easy content management
- **Popular Cities**: Configure 3-6 cities for city selector dropdowns
- **Home Page Categories**: Select any 4 categories from 8 available options  
- **Automatic validation** warns of configuration issues in development
- **Hot reload support** - changes take effect immediately without component edits
- **Documentation**: Complete guide in `README_HOME_CONFIG.md`

### Business Login System
- Only Tier 3 featured businesses ($29.99) receive login credentials and dashboard access
- Featured businesses get automatic account creation upon tier 3 subscription
- Business dashboard includes analytics, listing management, and notifications
- Login access points: header "Business Login" button, footer link, mobile menu button
- Test credentials: joe@joespizza.com / business123

### Tier System Benefits
- **Tier 1 (Free)**: Basic listing on platform, opening date display, category tagging, city visibility, NO contact info/description/images/map interaction/homepage placement/analytics/badge
- **Tier 2 (Basic Paid - $9.99)**: All Tier 1 features PLUS contact info, description, images/logo, interactive map, email digest inclusion, ranking above free listings
- **Tier 3 (Featured - $29.99)**: All Tier 2 features PLUS top subcategory ranking, homepage priority section, opening day spotlight blast, full analytics dashboard, featured badge display

### Email System (MailerSend Integration)
- **MailerSend integration**: 3,000 free emails/month with superior deliverability vs SendGrid
- **Domain verification**: Custom domain verification in progress for unrestricted sending
- **Comprehensive email automation**: All business and event lifecycle emails automated
- **Weekly Digest Emails**: Welcome confirmation emails for new subscribers
- **Free Listing Emails**: Confirmation, approval notices, upgrade prompts
- **Featured Listing Emails**: Welcome emails, dashboard access, performance reports
- **Event-Specific Emails**: Confirmation, expiration notices, organizer follow-ups
- **Lifecycle Emails**: Pending approval, flagged listings, archived notices
- **Waitlist & Notifications**: Priority alerts, city launches, visitor notifications
- **Admin Management**: Email dashboard in admin console for batch sending and testing

### SEO Implementation (Comprehensive)
- **URL Structure**: City-specific URLs (/city/category/subcategory), business profiles, featured/just-opened pages, events, coming-soon fallbacks
- **Meta Tags**: Dynamic titles, descriptions, keywords based on page context and location with category-specific subcategory examples
- **Structured Data**: LocalBusiness schema for profiles, ItemList for listings, FAQPage for FAQ, SearchAction for homepage, Event schema, BreadcrumbList navigation
- **SEO Templates**: Homepage, city pages, category/subcategory pages, business profiles, featured listings, just opened, events, coming soon fallbacks, static pages (about, how-it-works, contact)
- **H1 Templates**: Consistent heading structure across all page types with dynamic content insertion
- **Friendly URLs**: Lowercase, hyphen-separated slugs for all dynamic content
- **Internal Linking**: Strategic cross-linking between city pages, categories, and business profiles
- **Canonical URLs**: Proper canonical tags to prevent duplicate content issues
- **Open Graph**: Social media optimization with dynamic OG tags for sharing
- **Technical SEO**: Schema markup injection, meta viewport, Twitter Card optimization

### Color Palette (Black + Teal Brand Identity)
- **Primary Colors**: Black (#000000) for headlines/text, Teal (#00BFA6) for CTAs/accents
- **Support Colors**: White (#FFFFFF), Light Gray (#F5F5F5), Medium Gray (#A0A0A0)
- **Accent Variations**: Dark Teal (#008577) for hover states, Teal Tint (#E0F7F4) for backgrounds
- **Usage Guidelines**: Teal limited to CTAs only, alternating section backgrounds for visual contrast
- **Design Pattern**: Black hero section, alternating white/light gray sections throughout page
- **Implementation**: Custom CSS variables and utility classes (num-black, num-teal, etc.)
- **Navigation**: Fixed header with reliable positioning for consistent visibility during all scroll directions

## System Architecture

### Frontend Architecture
The frontend uses React with TypeScript, built with Vite for fast development and optimized production builds. The UI is constructed using shadcn/ui components with Radix UI primitives, providing accessible and customizable interface elements. Styling is handled through Tailwind CSS with a custom design system featuring specific color schemes and typography. State management is handled through React Query (TanStack Query) for server state and React's built-in state management for local UI state.

### Backend Architecture
The backend follows a REST API architecture built with Express.js and TypeScript. It implements a modular route structure with centralized error handling middleware. The server includes request logging and response time tracking for monitoring. The architecture supports both development and production environments with different configurations for static file serving and hot module replacement.

### Database Layer
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The database schema includes tables for users, businesses, notifications, and weekly digest subscriptions. Drizzle Kit is used for schema migrations and database management. The current implementation includes an in-memory storage adapter for development, with the production setup configured for PostgreSQL via Neon Database.

### Component Architecture
The UI follows a component-based architecture with reusable components organized into sections, layout, and utility categories. Components are built using TypeScript interfaces for type safety and include proper accessibility attributes and testing data attributes. The component library includes cards, forms, navigation elements, specialized business listing components, and an advanced CitySearch component with simple mode support for sticky navigation integration.

### Routing and Navigation
Client-side routing is implemented using Wouter, a lightweight React router. The application includes comprehensive navigation with sticky search functionality that appears when users scroll down on the homepage, replacing navigation links temporarily. The navigation includes "Browse", "Just Opened", and "How It Works" links that dynamically hide/show based on scroll position. The routing structure supports SEO-friendly URLs for different cities and business categories.

### Styling and Theming
The design system uses CSS custom properties for theming with support for light and dark modes. The color palette includes primary blue, accent lime, and various neutral tones. Typography uses the Inter font family with different weights and sizes. The responsive design prioritizes mobile-first development with breakpoints for larger screens.

## External Dependencies

### UI and Styling
- **Radix UI**: Provides headless, accessible UI primitives for components like dialogs, dropdowns, and form controls
- **Tailwind CSS**: Utility-first CSS framework for responsive design and rapid UI development
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind CSS
- **Lucide React**: Icon library providing consistent, customizable icons throughout the application

### State Management and API
- **TanStack React Query**: Server state management for data fetching, caching, and synchronization
- **React Hook Form**: Form state management and validation with TypeScript support
- **Hookform Resolvers**: Integration layer for form validation schemas

### Database and ORM
- **Neon Database**: PostgreSQL-compatible serverless database platform
- **Drizzle ORM**: Type-safe ORM with excellent TypeScript integration
- **Drizzle Kit**: Migration and schema management tool for Drizzle ORM

### Development and Build Tools
- **Vite**: Fast build tool and development server with hot module replacement
- **TypeScript**: Static type checking for enhanced developer experience and code reliability
- **ESBuild**: Fast JavaScript bundler for production builds

### Form Validation and Utilities
- **Zod**: Schema validation library for runtime type checking and form validation
- **date-fns**: Lightweight date utility library for date formatting and manipulation
- **clsx**: Utility for conditional CSS class names
- **class-variance-authority**: Utility for creating variant-based component APIs

### Session Management
- **connect-pg-simple**: PostgreSQL session store for Express.js session management
- **Express Session**: Session middleware for user authentication and state persistence

### Email and Communication
- **SendGrid**: Professional email service for transactional emails and notifications
- **Email Templates**: Comprehensive HTML email templates for all business lifecycle events
- **Automated Workflows**: Email triggers based on business status, tier changes, and admin actions