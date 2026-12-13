# RoboticsFund - Industrial Automation and Robotics Platform

## Overview

RoboticsFund est une entreprise leader mondiale en automatisation industrielle et en robotique, fondée en 1915 et forte de plus d'un siècle d'expérience dans les technologies de moteurs et de contrôle. Animée par sa mission de « promouvoir le progrès », elle contribue sans cesse à la transformation et à la modernisation de la production mondiale en l'orientant vers l'intelligence, la numérisation et l'efficacité.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React Context for auth state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming (dark mode default)
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **Session Management**: express-session with MemoryStore (development) or connect-pg-simple (production)
- **Authentication**: Session-based auth with bcrypt password hashing
- **API Design**: RESTful JSON API under `/api` prefix

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Migrations**: Drizzle Kit with `db:push` command
- **Key Tables**: users, products, userProducts, deposits, withdrawals, withdrawalWallets, paymentChannels, tasks, userTasks, transactions, platformSettings

### Authentication & Authorization
- **User Auth**: Phone number + country + password combination
- **Session Storage**: Server-side sessions with httpOnly cookies
- **Role System**: Regular users, Admins, Super Admins
- **Middleware**: `requireAuth` and `requireAdmin` middleware for route protection

### Key Features
- **Market**: Chad only (TD, XAF, +235), with Airtel Money and Moov Money Tchad
- **Product System**: Virtual industrial robot products with daily earnings cycles
- **Referral System**: 3-level commission structure for team building
- **Task System**: Invite-based tasks with bonus rewards
- **Admin Panel**: Full CRUD for users, deposits, withdrawals, products, payment channels, and settings

### Project Structure
```
├── client/src/          # React frontend
│   ├── components/      # UI components including admin panel
│   ├── pages/           # Route pages (home, invest, tasks, team, account, admin)
│   ├── lib/             # Utilities (auth, queryClient, countries)
│   └── hooks/           # Custom React hooks
├── server/              # Express backend
│   ├── routes.ts        # API route definitions
│   ├── storage.ts       # Database operations interface
│   ├── db.ts            # Database connection
│   └── seed.ts          # Initial data seeding
├── shared/              # Shared code between client/server
│   └── schema.ts        # Drizzle schema and Zod validators
└── migrations/          # Database migrations
```

## External Dependencies

### Database
- **PostgreSQL**: The Replit preview and production app use the same Supabase database through `SUPABASE_DATABASE_URL`. `DATABASE_URL` is only a fallback.
- **Drizzle ORM**: Type-safe database queries and schema management

### Frontend Libraries
- **Radix UI**: Accessible UI primitives (dialogs, dropdowns, tabs, etc.)
- **TanStack Query**: Server state management and caching
- **Lucide React**: Icon library

### Backend Libraries
- **bcrypt**: Password hashing
- **express-session**: Session management
- **memorystore**: In-memory session store for development

### Build & Development
- **Vite**: Frontend build tool with HMR
- **esbuild**: Backend bundling for production
- **TypeScript**: Type checking across full stack

### Environment Variables Required
- `SUPABASE_DATABASE_URL`: Shared Supabase database used by the Replit preview and production app
- `DATABASE_URL`: Replit-provided fallback; Supabase takes priority when both are configured
- `SESSION_SECRET`: Replit Secret required for session encryption

## Running on Replit

### Prerequisites
- Replit provides `DATABASE_URL` as a fallback database connection.
- `SESSION_SECRET` is configured as a Replit Secret.
- Configure `SUPABASE_DATABASE_URL` to the shared Supabase database used by both preview and production.

### First-time setup
```bash
npm ci                # install dependencies from package-lock.json
npm run db:push       # create/update schema in the shared Supabase database when configured
npm run dev           # start the application on port 5000
```

With `SUPABASE_DATABASE_URL` configured, `npm run db:push` targets the shared Supabase database in every environment. The server seeds countries, products, tasks, payment channels, and platform settings when their tables are empty; it does not import or delete Supabase data.

### Initial administrator
The initial administrator is created only when `ADMIN_PASSWORD` is configured as a secret. Existing administrator records are preserved and are not reset during startup.

### Workflow
The "Start application" workflow runs `npm run dev` and serves the app on port 5000 (mapped to external port 80).

---

## Recent Changes (February 2026)
- Deposit system now uses dual approach: Soleaspay (automatic) per-country OR manual recharge channels
- Admin can enable Soleaspay globally and select specific countries for automatic payment
- Users from Soleaspay-enabled countries get automatic mobile money flow (no channel selection)
- Users from non-Soleaspay countries see manual recharge channels managed by admin
- Platform setting `soleaspayEnabled` controls global Soleaspay on/off
- Platform setting `soleaspayCountries` stores comma-separated country codes (e.g. "TG,BF,CI")
- Backend enforces Soleaspay for enabled countries (cannot bypass to manual)
- InPay Africa supports direct hosted deposits for enabled countries, signed webhooks, admin-triggered payouts, and balance checks

## Recent Changes (January 2026)
- Completed full frontend implementation with all pages and modals
- Implemented complete backend with all API routes
- Added database seeding for products, tasks, payment channels, and settings
- Removed emoji usage in favor of text country codes

## Business Rules
- **Configurable platform settings**: Bonuses, deposit/withdrawal limits, fees, hours, daily limits, and referral commissions come from `platform_settings`; keep them editable and do not hardcode active values in client or server behavior.
- **Supported Market**: Chad only; preserve existing records from other countries for history
- **Mobile Money Operators**: Airtel Money and Moov Money Tchad
- **Signup Bonus**: 300 FCFA
- **Free Daily Product**: 50 FCFA per day
- **Current Product Catalog**: Existing catalog products yield 6% of their price per day; when admins add products, they enter the daily FCFA gain directly and no rate is applied.
- **Withdrawal Fees**: 15%
- **Minimum Deposit**: 3500 FCFA
- **Minimum Withdrawal**: 1500 FCFA
- **Withdrawal Hours**: 09h-18h Chad time
- **Max Withdrawals/Day**: 1
- **Referral Commissions**: Level 1 (15%), Level 2 (2%), Level 3 (1%)
- **Product Cycle**: 80 days by default

## Supported Market
- Tchad (TD) - XAF - +235 - Airtel Money, Moov Money Tchad