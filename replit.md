# Overview

LicenseHub is a comprehensive enterprise software license management system designed to help organizations track, monitor, and manage their software licenses efficiently. The application provides automated license expiry notifications, cost tracking in multiple currencies, client management, and detailed reporting capabilities. It serves as a centralized platform for managing software procurement, renewal cycles, and compliance tracking.

# Recent Changes

**October 7, 2025 - Multi-Step Form and Role Management Implementation**
- Implemented two-step license form workflow:
  - Step 1: Client Information (client, invoice number, tool details, costs, dates)
  - Step 2: Vendor Information (select existing vendor or create new)
- Added vendor management system with database table and API endpoints
- Implemented Role & Permission management in Settings:
  - User role assignment (Admin, Client, Vendor, Accounts, User)
  - CRUD permission controls for granular access management
- Enhanced form validation to require vendor selection before submission
- Added new backend API endpoints: /api/vendors, /api/user-roles
- Database schema updates: vendors table, user_roles table, vendor_id field in license_purchases

**October 7, 2025 - Project Import Migration Complete**
- Successfully migrated project from GitHub import to Replit environment
- Installed all Node.js dependencies (478 packages)
- Migrated from MySQL to PostgreSQL using Neon serverless database
- Created complete PostgreSQL schema with all tables and sample data
- Updated backend server to use @neondatabase/serverless driver
- Configured concurrent development workflow running both React frontend and Express backend
- Frontend (React/Vite) running on port 5000 with proper Replit proxy support
- Backend (Express) running on port 8000 connected to PostgreSQL database
- Added /api/auth/user endpoint for frontend session validation
- Successfully tested full-stack functionality: database connection, API endpoints working
- Application fully functional and accessible through Replit preview
- Login page rendering correctly with proper API integration

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Styling**: Tailwind CSS with custom dark mode support and responsive design
- **State Management**: React Hooks (useState, useEffect) with local component state
- **Routing**: React Router DOM for single-page application navigation
- **Build Tool**: Vite for fast development and optimized production builds
- **Component Structure**: Modular architecture with reusable components in `/components` and page-specific components in `/pages`

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database Driver**: @neondatabase/serverless for PostgreSQL connectivity
- **Authentication**: Session-based authentication with local storage
- **API Design**: RESTful endpoints with CORS support for cross-origin requests
- **Database Connection**: Neon serverless PostgreSQL with direct SQL queries
- **Email Notifications**: Planned for future implementation

## Data Storage Solutions
- **Primary Database**: PostgreSQL (configured for Neon serverless)
- **Schema Management**: Drizzle migrations with type-safe schema definitions
- **Key Tables**:
  - `users`: User authentication and profile data
  - `license_purchases`: Core license tracking with expiry dates
  - `clients`: Customer/client management
  - `currencies`: Multi-currency support with exchange rates
  - `email_notifications`: Notification tracking and history
  - `notification_settings`: User-specific notification preferences

## Authentication & Authorization
- **Provider**: Supabase Auth with email/password authentication
- **Session Management**: JWT-based sessions with automatic refresh
- **Route Protection**: AuthWrapper component for protected routes
- **User Context**: Session state management across the application

## Notification System Architecture
- **Trigger Points**: 30, 15, 5, 1, and 0 days before license expiry, plus post-expiry
- **Delivery Method**: HTML email notifications via Supabase Edge Functions
- **Scheduling**: Automated daily checks using cron-style scheduling
- **Customization**: User-configurable notification preferences and timing
- **Tracking**: Complete email delivery status and history logging

# External Dependencies

## Core Services
- **Supabase**: Backend-as-a-Service providing authentication, database, and edge functions
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database toolkit for schema management and queries

## Development & Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking for both frontend and backend
- **ESLint**: Code linting with React and TypeScript configurations
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing

## Frontend Libraries
- **React Router DOM**: Client-side routing and navigation
- **Recharts**: Data visualization library for charts and graphs
- **Lucide React**: Icon library for consistent UI iconography
- **date-fns**: Date manipulation and formatting utilities

## Backend Dependencies
- **Express.js**: Web application framework for Node.js
- **CORS**: Cross-origin resource sharing middleware
- **WebSocket (ws)**: Real-time communication support for Neon database

## Email & Notification Infrastructure
- **Supabase Edge Functions**: Serverless functions for email processing
- **HTML Email Templates**: Custom-designed responsive email layouts
- **Timezone Support**: Multi-timezone notification scheduling capabilities

## Development Utilities
- **Concurrently**: Running multiple development processes simultaneously
- **tsx**: TypeScript execution for development workflow