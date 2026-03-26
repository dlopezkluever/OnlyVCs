# Phase 0 — Project Setup

## Goal
Get a barebones project running: Vite + React + TypeScript + Tailwind + shadcn/ui + Supabase connected + basic routing shell. Nothing is usable yet, but the foundation is solid and every tool in the stack is wired up.

## Deliverables
- Running Vite dev server with React + TypeScript
- Tailwind v4 configured with the OnlyVCs dark theme tokens
- shadcn/ui initialized with base components
- Supabase project created with client connected
- React Router with placeholder routes
- Zustand auth store scaffold
- ESLint + Prettier configured
- Project directory structure established
- Environment variables set up

---

## Features & Tasks

### 0.1 — Initialize Vite + React + TypeScript Project
1. Run `pnpm create vite onlyvcs --template react-ts`
2. Install dependencies: `react-router`, `zustand`, `framer-motion`, `date-fns`, `@supabase/supabase-js`
3. Configure `tsconfig.json` with `strict: true` and path aliases (`@/` → `src/`)
4. Configure `vite.config.ts` with path alias resolution and React plugin
5. Verify dev server starts and renders a test component

### 0.2 — Tailwind CSS v4 + Theme Setup
1. Install Tailwind CSS v4 and configure with Vite
2. Create `src/app.css` with `@theme` directive defining all OnlyVCs color tokens (from `ui-theme-rules.md`)
3. Set up dark mode as default (`.dark` class on `<html>` or `prefers-color-scheme`)
4. Define typography tokens (Inter font import, type scale)
5. Verify theme renders: dark background, gold text, styled button

### 0.3 — shadcn/ui Initialization
1. Run `npx shadcn@latest init` — configure for Tailwind v4, dark theme, path aliases
2. Install foundational components: `button`, `card`, `input`, `badge`, `avatar`, `tabs`
3. Customize `components.json` to match project paths
4. Verify a shadcn Button renders with OnlyVCs styling

### 0.4 — Supabase Project Setup
1. Create a new Supabase project (via dashboard)
2. Create `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
3. Create `.env.example` as a committed template (no real keys)
4. Create `src/lib/supabase.ts` — singleton Supabase client
5. Verify connection: test a simple query or auth check from the browser console

### 0.5 — Routing Shell
1. Set up React Router in `src/routes/index.tsx` with route definitions
2. Create placeholder route files: `landing.tsx`, `login.tsx`, `signup.tsx`, `dashboard.tsx`, `profile.tsx`, `offers.tsx`, `explore.tsx`, `not-found.tsx`
3. Create `src/components/layout/root-layout.tsx` with `<Outlet />` for nested routes
4. Add a basic nav (temporary, unstyled) to verify routing works
5. Verify navigation between all placeholder routes

### 0.6 — Zustand + Auth Store Scaffold
1. Create `src/stores/auth-store.ts` with placeholder state: `user`, `role`, `isLoading`
2. Create `src/stores/ui-store.ts` with placeholder state: `sidebarOpen`, `activeModal`
3. Wire auth store into root layout to test reactivity
4. Verify store persists (Zustand persist middleware for auth)

### 0.7 — Linting, Formatting & DX
1. Configure ESLint v9 flat config (`eslint.config.js`) with TypeScript + React rules
2. Configure Prettier (`.prettierrc`)
3. Add `eslint-config-prettier` to prevent conflicts
4. Add scripts to `package.json`: `dev`, `build`, `lint`, `format`
5. Verify `pnpm lint` and `pnpm format` run clean

### 0.8 — Project Directory Structure
1. Create all directories from `architecture-and-rules.md` directory structure
2. Add placeholder `index.ts` barrel files where needed
3. Create `src/lib/utils.ts` with `cn()` helper (clsx + tailwind-merge)
4. Create `src/lib/constants.ts` with initial constants (app name, placeholder text)
5. Verify import paths work: `@/components/...`, `@/lib/...`, `@/hooks/...`

---

## Completion Criteria
- `pnpm dev` starts without errors
- Dark-themed page renders with OnlyVCs color tokens
- A shadcn Button displays correctly
- Supabase client connects (logged in console)
- All routes navigate correctly (placeholder content)
- ESLint + Prettier pass on all files
- Directory structure matches architecture doc
