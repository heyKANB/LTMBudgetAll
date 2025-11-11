# EveryDollar Budget App

## Overview

This is a zero-based budgeting application inspired by EveryDollar and YNAB. The app helps users track their monthly income, expenses, and savings goals by allocating every dollar to a specific category. It features a clean, utility-first design focused on clarity and efficient task completion.

The application follows a full-stack TypeScript architecture with React on the frontend and Express on the backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

### November 11, 2025
- **Fixed Savings Goals & Debts Forms**: Resolved critical form submission bugs preventing users from saving goals and debts
  - **Schema Validation Issue**: Replaced complex Drizzle-extended schemas with clean Zod schemas for proper string input validation
  - **Empty String Handling**: Added data sanitization to omit empty optional fields (prevents database errors from empty strings in numeric columns)
  - **URL Parsing Fix**: Converted relative URLs to absolute URLs for fetch API compatibility
  - Forms now successfully save with proper validation and error handling
  - All optional numeric fields (minimum payment, interest rate) are now correctly omitted when empty

- **Production Deployment Error Handling**: Added comprehensive error handling and logging for production deployments
  - Wrapped async server initialization in try-catch blocks to catch startup errors
  - Added detailed logging at each initialization step (routes, Vite/static setup, server start)
  - Added catch handler to async IIFE to handle unhandled errors
  - Production errors now properly logged with full stack traces before process exit
  - Improved visibility into deployment initialization failures

### November 7, 2025
- **Security Hardening**: Fixed all IDOR (Insecure Direct Object Reference) vulnerabilities
  - Added comprehensive ownership validation to all create/update/delete operations
  - Implemented two-step ownership checks: fetch with JOIN to verify ownership, then mutate
  - Prevented resource reassignment by stripping ownership fields (budgetId, categoryId, userId) from update payloads
  - Added categoryId validation to transaction creation to prevent cross-user category references
  - All routes now properly validate that resources belong to the authenticated user before allowing mutations

- **Color Scheme Update**: Changed from green to teal/cream/gold-beige palette
  - Primary: Teal #3AA6A0 (HSL: 177 48% 44%) - used for CTAs, primary buttons, and active states
  - Background: Cream #FAF7F2 (HSL: 38 50% 96%) - warm, approachable main background
  - Accent: Gold-beige #DCC6A0 (HSL: 38 47% 75%) - secondary highlights and hover states
  - Updated both light and dark mode color variables for consistent theming

- **Database Integrity**: Added unique indexes
  - `budgets` table: Unique index on (user_id, month) to prevent duplicate budgets
  - `budget_members` table: Unique index on (budget_id, user_id) to prevent duplicate memberships

## System Architecture

### Frontend Architecture

**Framework & Build Tool**
- React 18 with TypeScript for type-safe component development
- Vite for fast development builds and Hot Module Replacement (HMR)
- Wouter for lightweight client-side routing
- Decision rationale: Vite provides excellent developer experience with near-instant updates, while wouter keeps the bundle size minimal compared to React Router

**UI Component System**
- Shadcn/ui components based on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- DM Sans/Inter typography for number-focused readability with tabular figures
- Decision rationale: Radix UI provides accessible, unstyled primitives that can be customized to match the design system, while Tailwind enables rapid UI development with consistent spacing and colors

**State Management**
- TanStack Query (React Query) for server state management
- Local component state with React hooks for UI state
- Decision rationale: React Query eliminates the need for Redux/Zustand by handling caching, background refetching, and optimistic updates out of the box

**Design System**
- Custom CSS variables for theming (light/dark mode support)
- Spacing primitives using Tailwind's 2/4/6/8 unit system
- Component variants using class-variance-authority (CVA)
- Touch-friendly design with large tap targets for mobile transaction entry
- Decision rationale: CSS variables enable runtime theme switching, while CVA provides type-safe component variants

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routes
- TypeScript for type safety across the stack
- Session-based architecture ready (connect-pg-simple middleware configured)
- Decision rationale: Express provides a minimal, flexible foundation that integrates well with the existing TypeScript toolchain

**API Design**
- RESTful API endpoints organized by resource type
- Request/response logging middleware for debugging
- JSON request body parsing with raw body preservation
- Decision rationale: REST provides a simple, predictable API structure that maps naturally to CRUD operations on budget resources

**Development Setup**
- Development mode with tsx for TypeScript execution
- Production build with esbuild for fast bundling
- Vite dev server integration for seamless full-stack development
- Decision rationale: This setup enables instant TypeScript execution in dev while producing optimized production bundles

### Data Layer

**Database**
- PostgreSQL via Neon serverless driver (@neondatabase/serverless)
- Drizzle ORM for type-safe database queries
- Schema-first design with Zod validation
- Decision rationale: Drizzle provides excellent TypeScript integration and generates types directly from the schema, while Zod enables runtime validation of API inputs

**Database Schema**
- `budgets`: Monthly budget containers with planned income
- `budget_categories`: Expense/income/savings categories with planned amounts, emoji icons, and grouping
- `transactions`: Individual expenses/income entries with optional split support (JSONB)
- `savings_goals`: Long-term savings targets with progress tracking
- `debts`: Debt tracking with balance, minimum payment, and interest rate
- Decision rationale: This normalized schema separates concerns while supporting flexible features like transaction splitting and category grouping

**Storage Layer**
- Abstract `IStorage` interface for data operations
- In-memory implementation (`MemStorage`) for development/testing
- Database implementation planned for production
- Decision rationale: The abstraction enables easy testing and allows switching storage backends without changing business logic

### Key Features & Architectural Patterns

**Zero-Based Budgeting**
- Every dollar of income must be allocated to a category
- Monthly budget isolation with automatic budget creation
- Running total calculation showing unallocated funds
- Pros: Forces intentional spending decisions; Cons: Requires discipline to maintain

**Category Management**
- Hierarchical grouping (Housing, Transportation, Food, etc.)
- Custom emoji icons for visual scanning
- Planned vs. actual tracking with progress bars
- Collapsible category groups for data density control
- Pros: Flexible organization; Cons: Could become cluttered with too many categories

**Transaction Handling**
- Quick-add modal for rapid entry
- Split transaction support for shared expenses
- Category association for proper allocation
- Pros: Flexible data entry; Cons: Split transactions add complexity

**Goals & Debt Tracking**
- Separate entities for long-term planning
- Progress visualization with percentage completion
- Independent from monthly budget flow
- Pros: Clear separation of concerns; Cons: Could be integrated more tightly with budget flow

## External Dependencies

**UI Libraries**
- Radix UI component primitives (dialogs, popovers, dropdowns, etc.)
- Embla Carousel for touch-friendly carousels
- Lucide React for consistent iconography
- React Hook Form with Zod resolver for form validation

**Backend Services**
- Neon serverless PostgreSQL database
- Drizzle Kit for database migrations
- Express session management (ready for authentication)

**Development Tools**
- TypeScript compiler for type checking
- Vite plugins for Replit integration (cartographer, dev banner, error overlay)
- ESBuild for production bundling
- PostCSS with Tailwind and Autoprefixer

**Date & Utility Libraries**
- date-fns for date formatting and manipulation
- clsx and tailwind-merge for conditional CSS classes
- class-variance-authority for component variants
- nanoid for unique ID generation