# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15 application that implements a campaign fundraising platform named "BFF-Site". The site allows users to create and manage fundraising campaigns, and for visitors to view and donate to these campaigns.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server with Turbopack
npm run dev

# Start development server on port 61114
npm run dev:61114

# Build for production
npm run build 

# Start production server
npm run start

# Start production server on port 61114
npm run start:61114

# Run linting
npm run lint
```

## Database

The project uses Prisma with MySQL for data storage:

```bash
# Generate Prisma client after schema changes
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed the database with test campaigns
node scripts/seed-campaigns.js

# Add sample campaigns for testing
node scripts/add-sample-campaigns.js

# Add sample updates/announcements
node scripts/add-sample-updates.js

# Test campaign data
node scripts/test-campaign-data.js

# Check campaign schema
node scripts/check-campaign-schema.js

# Open Prisma Studio to view/edit data
npx prisma studio
```

## Project Architecture

### Core Technologies

- **Next.js 15**: Full-stack React framework with App Router
- **Prisma**: Database ORM with MySQL database
- **i18next**: Internationalization with support for multiple languages
- **JWT**: Authentication via JSON Web Tokens
- **Admin Dashboard**: Protected admin interface for user management

### Key Directories

- `/src/app`: Next.js App Router pages and API routes
- `/src/components`: React components organized by feature
- `/src/contexts`: React context providers (Auth, etc.)
- `/src/lib`: Utility functions and configurations
- `/src/i18n`: Internationalization setup and language files
- `/prisma`: Database schema and migrations

### Authentication Flow

The site uses a custom JWT-based authentication system:

1. User registers or logs in via API endpoints
2. Server issues a JWT token
3. Token is stored in the client
4. `AuthContext` provides auth state throughout the application

### Admin Authentication

The application includes a separate admin authentication system:

1. Admin accesses the admin panel directly at `/admin` (not linked in the header for security)
2. Admin authenticates with a password defined in the environment variable `ADMIN_PASSWORD`
3. Admin can manage users and approve foundation status
4. The interface is fully responsive for desktop and mobile devices

### Campaign Management

Campaigns are the central feature of the application:

1. Authenticated users can create and manage campaigns
2. Each campaign has details like name, description, goal amount, dates, and media
3. Individual campaign pages are available at `/campaign/{campaign-name}`
4. The campaign list is available at `/campaign`

### File Upload System

The application includes an image upload system:

1. `ImageUploader` component for client-side file selection and preview
2. Files are uploaded to `/api/upload` endpoint
3. Uploaded files are stored in `/public/uploads/` with UUID filenames
4. URLs to uploaded files are stored in the database

## Data Models

The main data models are:

- **User**: Application users who can create campaigns and donate
- **Campaign**: Fundraising campaigns with details and settings
- **CharityInfo**: Additional information for charity campaigns
- **Donation**: Records of donations made to campaigns
- **Update**: Site-wide updates and announcements with priority and type categorization

## BFF Wallets Feature

The site has a BFF Wallets feature with:

1. Wallet address display with pagination
2. Etherscan integration for viewing transaction history
3. Authentication requirements for certain wallet operations

## International Support

The site supports multiple languages including English, Spanish, French, German, Hebrew and Russian, with RTL support for Hebrew.

## Build Configuration

The project has specific build settings in `next.config.js`:

- **TypeScript errors ignored during build**: Production builds can complete with type errors
- **ESLint errors ignored during build**: Production builds can complete with linting errors
- **External image domains**: Configured to allow images from `cdn.pixabay.com`
- **Page extensions**: Supports `.tsx`, `.ts`, `.jsx`, and `.js` files

## Updates System

The application includes an updates/announcements system:

- **Update model**: Stores site-wide updates and announcements
- **Admin management**: Admins can create, edit, and manage updates
- **Priority system**: Updates can be prioritized for display order
- **Type categorization**: Updates can be categorized by type (general, announcement, feature, etc.)

## Working with Components

When creating or modifying components:

1. Each component should have its own directory with:
   - JSX/TSX file for the component
   - CSS file for styles
   - Hook file for logic (useComponentName.ts/js)

2. Follow the established naming conventions and code organization

## Troubleshooting Common Issues

- If you encounter "useAuth must be used within an AuthProvider" errors, use dynamic imports and wrap the component in an AuthProvider only on the client side
- For SSR-related errors, ensure components are properly client-side rendered with proper fallbacks

## Testing

To test the application:

1. Start the development server
2. Navigate to http://localhost:3000/campaign to view the campaign list
3. Navigate to http://localhost:3000/campaign/test to view a test campaign
4. Access the admin panel at http://localhost:3000/admin and use the password from the .env.local file