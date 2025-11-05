# SwiftSafaai - On-Demand Cleaning Service Platform

## Overview

SwiftSafaai is a modern on-demand cleaning service application that connects customers with cleaning workers in under 20 minutes. The platform enables customers to book cleaning services (sweep/mop, utensils, bathroom, kitchen), workers to accept and manage jobs, and dispatchers to oversee operations. The application features a tabbed interface with real-time job tracking, OTP-based authentication, and automatic worker assignment capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- Single-page application (SPA) with tabbed navigation between Customer, Worker, Dispatcher, and Tests views

**UI Component Library**
- Radix UI primitives for accessible, unstyled components (dialogs, dropdowns, tabs, etc.)
- shadcn/ui component system with customized "new-york" style variant
- Tailwind CSS for utility-first styling with custom design tokens
- Dark mode-first design with glassmorphism effects and lime accent colors

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management, caching, and synchronization
- No global client state library - leverages React Query's built-in state management
- Custom API provider with automatic offline fallback to mock data

**API Integration Strategy**
- Multi-tier API base URL detection:
  1. URL query parameter (`?api=...`) for cross-deployment linking
  2. Global window variable (`window.__API_BASE`) for runtime configuration
  3. Environment variable (`VITE_API_BASE`) for build-time configuration
  4. Default to same origin for co-located deployments
- Health check with 2-second timeout before API calls to determine online/offline status
- Graceful degradation to MockProvider when backend is unreachable
- Custom fetch wrapper with timeout support

**Design System**
- Custom Tailwind configuration extending base theme with HSL color variables
- Glassmorphism aesthetic: semi-transparent backgrounds with backdrop blur
- Charcoal background (#1f2937 to #111827) with lime accents (#84cc16 to #a3e635)
- Inter/Manrope font families loaded from Google Fonts
- Consistent spacing system using Tailwind's scale (2, 4, 6, 8, 12, 16)
- Rounded corners: 2xl (16px) for cards, lg for inputs

### Backend Architecture

**Server Framework**
- Express.js running on Node.js with ES modules
- TypeScript for type safety across the entire backend
- HTTP server created via Node's native `http` module
- Custom middleware for request/response logging with JSON capture

**Development & Production Setup**
- Development: Vite middleware integration for HMR and SSR template serving
- Production: Static file serving from built assets
- TSX for TypeScript execution in development
- ESBuild for production bundling with platform-specific optimizations

**API Design**
- RESTful endpoints under `/api` prefix
- JSON request/response bodies
- Zod schema validation for request data with detailed error responses
- Health check endpoint (`/healthz`) returning status and timestamp

**Data Storage Layer**
- In-memory storage implementation (`MemStorage` class) with seeded initial data
- Interface-based storage abstraction (`IStorage`) allowing future database implementations
- Pre-seeded with 3 workers across different localities (Rajouri Garden, Tagore Garden, Subhash Nagar)
- Map-based collections for jobs and workers with auto-incrementing ID counters

**Business Logic**
- OTP validation with demo OTP "2025" for development
- Auto-assignment algorithm: matches jobs to online workers in same locality
- Job status progression: NEW → ASSIGNED → ENROUTE → ARRIVED → IN_PROGRESS → COMPLETED
- Server uses UPPERCASE status values; UI displays lowercase for user-friendliness

### Data Model

**Job Entity**
- Unique ID, task type (sweepmop, utensils, bathroom, kitchen)
- Customer information: name, phone, address, locality
- Status tracking with timestamps (createdAt, updatedAt)
- Optional worker assignment (nullable workerId)
- Locality constraint for worker matching

**Worker Entity**
- Unique ID, name, phone number
- Assigned locality (one of three supported areas)
- Online/offline status toggle for availability

**Task Types & Pricing**
- Sweep + Mop (1BHK): ₹149
- Utensils Quick Clean: ₹99
- Bathroom Quick Clean: ₹149
- Kitchen Wipe + Platform: ₹179

**Supported Localities**
- Rajouri Garden
- Tagore Garden
- Subhash Nagar

### External Dependencies

**Database & ORM**
- Drizzle ORM configured for PostgreSQL via `@neondatabase/serverless`
- Schema definition in `shared/schema.ts` using Drizzle and Zod
- Migration output directory: `./migrations`
- Database URL from environment variable
- Note: Currently using in-memory storage; Drizzle/Postgres infrastructure prepared but not yet implemented

**Third-Party UI Libraries**
- @radix-ui/* packages for accessible component primitives (20+ components)
- embla-carousel-react for potential carousel functionality
- cmdk for command palette/search functionality
- date-fns for date manipulation and formatting
- lucide-react for icon components

**Form Handling**
- React Hook Form for form state management
- @hookform/resolvers for Zod schema integration
- Zod (via drizzle-zod) for runtime type validation and schema generation

**Styling & Utilities**
- Tailwind CSS with PostCSS for processing
- class-variance-authority (cva) for component variant management
- clsx and tailwind-merge for conditional class composition

**Session Management**
- express-session with connect-pg-simple for PostgreSQL session storage
- Configured for future authentication implementation

**Development Tools**
- @replit/vite-plugin-runtime-error-modal for better error visibility
- @replit/vite-plugin-cartographer and dev-banner for Replit-specific development features
- TypeScript with strict mode enabled across client and server
- Path aliases configured: `@/` for client, `@shared/` for shared code

**Build & Deployment**
- Vite for frontend bundling with React plugin
- ESBuild for backend bundling with ESM output
- Supports both development (tsx) and production (node) execution modes