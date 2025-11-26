# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Quick Start Commands

```bash
# Development
npm run dev           # Start dev server (hot reload enabled) on http://localhost:5000

# Building & Testing
npm run check         # TypeScript type checking
npm run build         # Build both client (Vite) and server (esbuild) for production
npm run start         # Run production build

# Database
npm run db:push       # Apply pending Drizzle schema migrations to PostgreSQL
```

## Architecture Overview

**ResumeOptimizer** is a monorepo with unified build containing a React frontend, Express.js backend, and PostgreSQL database. It's an AI-powered resume optimizer that allows authenticated users to upload LaTeX resumes, connect GitHub repositories, and get optimized versions matched to job descriptions.

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│ React SPA Frontend (Vite)                               │
│ /client - TypeScript, TanStack React Query, Wouter      │
│ Runs: http://localhost:5000 (dev) via Vite dev server   │
└──────────────────────┬──────────────────────────────────┘
                       │ fetch() with credentials
                       ↓
┌─────────────────────────────────────────────────────────┐
│ Express.js Backend (/server)                            │
│ - Authentication: OpenID Connect (Replit) + Passport.js │
│ - Routes: /api/* protected by isAuthenticated middleware│
│ - Session storage: PostgreSQL via connect-pg-simple     │
└──────────────────────┬──────────────────────────────────┘
                       │ Drizzle ORM
                       ↓
┌─────────────────────────────────────────────────────────┐
│ PostgreSQL (Neon Serverless)                            │
│ Tables: sessions, users, user_resumes,                  │
│         user_github_repos, optimization_history         │
└─────────────────────────────────────────────────────────┘
```

### Directory Structure

- **`/client/src`** - React application
  - `pages/` - Main screens: Landing, Home, InputForm, ResultsScreen
  - `components/` - UI components (Radix-based in `/ui` subdirectory)
  - `hooks/` - Custom hooks: useAuth, use-mobile
  - `lib/` - Utilities: queryClient, authUtils, utils

- **`/server`** - Express backend
  - `app.ts` - Express middleware & route setup
  - `routes.ts` - API endpoint definitions
  - `storage.ts` - `DatabaseStorage` class (implements `IStorage` interface)
  - `db.ts` - Drizzle ORM client initialization
  - `replitAuth.ts` - OpenID Connect/Passport setup
  - `index-dev.ts` & `index-prod.ts` - Entry points for dev vs prod

- **`/shared/schema.ts`** - Drizzle ORM table definitions (5 tables)

- **Root config** - `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `drizzle.config.ts`

### Path Aliases

Use these import paths (configured in `vite.config.ts` and `tsconfig.json`):
- `@/*` → `/client/src/*`
- `@shared/*` → `/shared/*`
- `@assets/*` → `/attached_assets/*`

## Authentication & Authorization

The app uses **OpenID Connect via Replit** for authentication:

- **Protected routes** checked by `isAuthenticated` middleware in `/server/routes.ts`
- **Session storage** in PostgreSQL `sessions` table
- **User identity** from `req.user` after authentication
- **Frontend check** via `useAuth()` hook which queries `/api/auth/user`

All API endpoints in `/api/*` require authentication. The client automatically handles 401 responses by triggering re-auth.

## Database Schema

Defined in `/shared/schema.ts` - 5 tables managed by Drizzle ORM:

1. **sessions** - Express session storage (OAuth)
2. **users** - User profiles from Replit auth
3. **user_resumes** - Saved LaTeX resume content
4. **user_github_repos** - Connected GitHub repos (with selection flag)
5. **optimization_history** - Past resume optimizations with keywords & selected items

Access via `DatabaseStorage` class in `/server/storage.ts` which wraps Drizzle ORM calls.

## Client-Server Communication

- **Requests**: fetch() API calls with `credentials: "include"` (for cookies)
- **Response caching**: TanStack React Query with `staleTime: Infinity`
- **Invalidation**: Manual after mutations (e.g., `queryClient.invalidateQueries()`)
- **Auth errors**: 401 responses throw and trigger re-authentication

Key endpoints:
- Auth: `/api/login`, `/api/callback`, `/api/logout`, `/api/auth/user`
- Resume: `GET/POST /api/resume`
- GitHub: `GET/POST/DELETE /api/github-repos`, `PATCH /api/github-repos/:id/toggle`
- History: `GET/POST /api/history`

## Building & Deployment

- **Dev mode** (`npm run dev`): Vite dev server + Express with HMR enabled
- **Production build** (`npm run build`):
  - Client: Vite builds to `/dist/public`
  - Server: esbuild bundles `/server/index-prod.ts` to `/dist/index.js`
  - Both run in single Node.js process on port 5000
- **TypeScript**: Strict mode enabled, run `npm run check` to validate

## Development Workflow

1. **Starting**: `npm run dev` - Both client (Vite HMR) and server run with hot reload
2. **Database changes**: Update `/shared/schema.ts`, then `npm run db:push`
3. **Type checking**: `npm run check` - Catch errors before runtime
4. **Testing APIs**: Frontend uses React Query for caching; manual fetch for quick tests
5. **Adding routes**: Edit `/server/routes.ts`, implement in `/server/storage.ts`
6. **Adding UI**: Use Radix-based components in `/client/src/components/ui/`

## Design & UI Standards

Per `design_guidelines.md`:
- **Tailwind v4** for styling (utility-first, custom HSL color system)
- **Radix UI** components for accessibility and consistency
- **Framer Motion** for animations (minimal, purposeful)
- **Responsive**: Desktop (≥1024px), Tablet (768-1023px), Mobile (<768px)
- **Icons**: Lucide React or react-icons
- **Typography**: Headings (sans-serif), body (readable sans-serif), code (monospace)
- **Spacing**: Use Tailwind units 2, 4, 6, 8, 12, 16, 20, 24
- **Color contrast**: WCAG AA standard

Key screens to understand:
- **InputForm** - Two-column desktop (resume + job desc), single-column mobile
- **ProcessingState** - Step list with progress animation
- **ResultsScreen** - Success banner → Summary → Code output → Footer actions

## Customization & Extension

- **AI Integration**: Uses Anthropic SDK (`@anthropic-ai/sdk`) for resume optimization
- **Form validation**: React Hook Form + Zod (type-safe schemas)
- **GitHub integration**: Users can connect repos; stored in `user_github_repos` table
- **LaTeX handling**: Accepts LaTeX resume files, uses compile step to generate PDF

## Key Technologies

**Frontend**: React 18, TypeScript, Vite, TanStack React Query, Wouter, Tailwind v4, Radix UI, Framer Motion, React Hook Form, Zod

**Backend**: Express.js, TypeScript, Passport.js, OpenID Connect

**Database**: PostgreSQL (Neon), Drizzle ORM + Drizzle Kit

**Deployment**: Replit (Node.js 20, PostgreSQL 16)

## Common Tasks

### Add a new API endpoint
1. Define the handler in `/server/routes.ts`
2. Implement database logic in `/server/storage.ts`
3. Call from frontend via `useMutation()` hook

### Add a new UI component
1. Create in `/client/src/components/` (or `/ui/` for Radix-based)
2. Use Radix primitives as base, style with Tailwind
3. Export from parent component

### Change database schema
1. Edit table definition in `/shared/schema.ts`
2. Run `npm run db:push` to migrate
3. Update `DatabaseStorage` methods if needed

### Debug type errors
1. Run `npm run check` to see all TypeScript issues
2. Check `tsconfig.json` (strict mode enabled)
3. Use `@shared/*` imports for cross-module types

## Replit-Specific Notes

- Deployment config in `.replit`: Node.js 20, PostgreSQL 16, port 5000
- Environment: Uses Neon serverless PostgreSQL (configured via `DATABASE_URL`)
- Dev plugins: Cartographer (code nav), Dev Banner, Runtime Error Modal
- Build/run commands specified in `.replit` deployment section
