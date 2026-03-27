# OnlyVCs — Tech Stack

## Overview

This document defines every technology used to build OnlyVCs, why it was chosen, and how it fits into the overall architecture. The stack is selected to cover all features defined in `project-overview.md` and `user-flow.md` while staying within the team's comfort zone (TypeScript, React, Tailwind, Supabase).

---

## Core Stack Summary

| Layer | Technology | Purpose |
|---|---|---|
| Language | TypeScript | Type safety across frontend + backend logic |
| UI Library | React 18+ | Component-based UI |
| Build Tool / Framework | Vite + React Router | Fast dev server, file-based routing, SPA |
| Styling | Tailwind CSS 4 | Utility-first CSS, dark theme support |
| Component Library | shadcn/ui (Radix UI + Tailwind) | Accessible, customizable primitives |
| Backend / BaaS | Supabase | Auth, PostgreSQL DB, Realtime, Storage, Edge Functions |
| Hosting | Vercel | Frontend deployment, CI/CD, preview deploys |
| State Management | Zustand | Lightweight global state (auth, UI state) |
| Forms & Validation | React Hook Form + Zod | Performant forms, schema-based validation |
| Animations | Framer Motion | Smooth transitions, slider animations, page transitions |
| Date/Time | date-fns | Date formatting and manipulation for meeting proposals |
| Media Embeds | react-player | YouTube/Loom embed support for Product Demo tab |
| Icons | Lucide React | Consistent icon set, works with shadcn/ui |
| Linting / Formatting | ESLint + Prettier | Code consistency |

---

## Detailed Technology Breakdown

### 1. TypeScript

**Role**: Primary language for all application code.

- Enforces type safety across components, API calls, database queries, and shared types
- Supabase generates TypeScript types from database schema, keeping frontend and DB in sync
- Shared type definitions for offers, profiles, posts, and deal structures prevent runtime errors

**Best Practices**:
- Enable `strict: true` in `tsconfig.json` — catches null/undefined errors, implicit `any`, and more at compile time
- Use `interface` for object shapes that may be extended; use `type` for unions, intersections, and computed types
- Prefer explicit return types on exported functions and hooks for better documentation and error messages
- Use discriminated unions for deal types (e.g. `type DealStructure = EquityDeal | SAFEDeal | ...`) — TypeScript will enforce exhaustive handling
- Never use `any` — use `unknown` when the type is truly unknown, then narrow with type guards
- Use `as const` for static config objects (slider labels, deal type options) to get literal types

**Limitations & Pitfalls**:
- TypeScript types are erased at runtime — Zod handles runtime validation at system boundaries (API responses, form input)
- Supabase-generated types must be regenerated after every DB schema change (`supabase gen types typescript`)
- Avoid over-typing: don't create types for things that TypeScript can infer (e.g., return types of simple functions, `useState` initial values)
- Enums have quirks (numeric reverse mapping, bundle size) — prefer string union types or `as const` objects instead
- `satisfies` operator is useful for validating objects against a type without widening: `const config = { ... } satisfies Config`

**Conventions**:
- All type definitions live in `src/types/` or co-located with their feature
- Database types (from Supabase gen) go in `src/types/database.types.ts` — never manually edit this file
- Application-level types (derived from DB types) go in `src/types/` with descriptive names (e.g., `offer.types.ts`, `profile.types.ts`)
- Use `Pick`, `Omit`, and `Partial` to derive types from base types rather than duplicating fields

---

### 2. React 18+

**Role**: UI rendering library.

- Component-based architecture maps cleanly to OnlyVCs features (FeedCard, OfferCard, ProfileHeader, SliderInput, etc.)
- Hooks-based patterns for state, effects, and custom logic
- Concurrent features (Suspense, transitions) for smooth UX during data fetching
- Large ecosystem of compatible libraries

**Best Practices**:
- Keep components small and single-responsibility — a component should do one thing well
- Use custom hooks to extract reusable logic (e.g., `useOffers()`, `useAuth()`, `useProfile()`)
- Prefer composition over props drilling — use children patterns, render props, or context for deeply nested data
- Memoize expensive computations with `useMemo` and callback references with `useCallback` — but only when there's a measured performance need, not by default
- Use `React.lazy()` + `Suspense` for code-splitting large routes (profile page, offer flow, explore page)
- Always provide `key` props on list items using stable, unique IDs (database IDs, not array indexes)

**Limitations & Pitfalls**:
- `useEffect` is not a lifecycle method — it's a synchronization mechanism. Don't use it for things that should happen on user events (use event handlers instead)
- Stale closures: `useEffect` and `useCallback` capture variable values at render time. Include all dependencies in the dependency array, or use refs for mutable values
- React 18 strict mode double-invokes effects in development — don't rely on effects running exactly once (use cleanup functions)
- State updates in event handlers are batched; state updates in async callbacks (pre-React 18) may not be — React 18 auto-batches everywhere
- Avoid storing derived state — compute it during render instead of syncing with `useEffect`
- Don't put Supabase subscriptions in components without cleanup — always return unsubscribe in `useEffect` cleanup

**Conventions**:
- Functional components only — no class components
- One component per file (with co-located sub-components if small and tightly coupled)
- Component files use PascalCase: `OfferCard.tsx`, `ProfileHeader.tsx`
- Hook files use camelCase with `use` prefix: `useAuth.ts`, `useOffers.ts`
- Props interfaces named `ComponentNameProps`: `interface OfferCardProps { ... }`

---

### 3. Vite + React Router

**Role**: Build tooling, dev server, and routing.

- **Vite**: near-instant HMR during development, fast production builds with Rollup
- **React Router v7**: client-side routing for SPA navigation between dashboard, profiles, offers inbox, etc.
- File-based route organization keeps routing predictable
- No SSR needed — this is a fully client-side SPA with Supabase handling the backend

**Why not Next.js?**: OnlyVCs is a client-heavy SPA with no SEO requirements for authenticated pages. Vite + React Router is lighter, faster to develop with, and avoids unnecessary server-side complexity. Supabase handles all backend concerns.

**Best Practices**:
- Organize routes in a `src/routes/` directory with clear naming that mirrors URL paths
- Use `loader` functions in React Router v7 for data fetching before route renders (keeps components clean)
- Implement route-level code splitting with `React.lazy` for heavy pages (profile, offer flow)
- Use `<Outlet />` for nested layouts (e.g., dashboard layout wrapping all authenticated pages)
- Configure Vite aliases in `vite.config.ts` for clean imports: `@/components/...`, `@/hooks/...`, `@/lib/...`
- Use environment variables via `import.meta.env.VITE_*` for Supabase keys — never hardcode

**Limitations & Pitfalls**:
- Vite uses ESM natively in dev but bundles with Rollup for production — some packages with CJS-only exports may need special handling in `vite.config.ts` (`optimizeDeps.include`)
- React Router v7 has changed significantly from v6 — use the v7 docs, not v6 tutorials. Key change: data loading with `loader`/`action` functions
- HMR preserves component state but not module-level state — if you see stale data after editing, check for module-level variables
- `import.meta.env` variables must be prefixed with `VITE_` to be exposed to client code — anything without the prefix is server-only (not available in browser)
- Vite dev server proxying: if you ever need to proxy API calls, configure `server.proxy` in `vite.config.ts`

**Conventions**:
- Route files named after their URL path: `dashboard.tsx`, `profile.$id.tsx`, `offers.tsx`
- Layout routes use `_layout.tsx` or `layout.tsx` convention
- Redirect logic (auth guards) handled via route loaders or a wrapper component, not scattered across pages
- All Vite config in `vite.config.ts` (not `.js`)

---

### 4. Tailwind CSS 4

**Role**: Styling framework.

- Utility-first approach enables rapid UI development
- Built-in dark mode support — essential for OnlyFans-style dark aesthetic
- Custom theme configuration for the brand palette (near-black, warm gold/amber, soft rose, green accents)
- Responsive design utilities for mobile-first layout
- JIT compiler ensures minimal CSS bundle size
- Pairs seamlessly with shadcn/ui components

**Best Practices**:
- Define all custom colors, spacing, and typography in the Tailwind config (CSS variables in Tailwind v4) — never use arbitrary hex values inline
- Use `@apply` sparingly — only for truly repeated patterns that can't be handled by component extraction
- Mobile-first responsive: write base styles for mobile, then add `sm:`, `md:`, `lg:` breakpoint modifiers
- Use the `cn()` utility (from `clsx` + `tailwind-merge`) for conditional class merging — standard pattern with shadcn/ui
- Group related utilities logically: layout → sizing → spacing → typography → colors → effects
- Use Tailwind's `group` and `peer` modifiers for hover/focus states that affect child/sibling elements

**Limitations & Pitfalls**:
- Tailwind v4 uses CSS-first configuration (CSS `@theme` directive) instead of `tailwind.config.js` — this is a major change from v3. Ensure docs reference v4 patterns
- Dynamic class names (e.g., `` `bg-${color}-500` ``) don't work — Tailwind needs to see complete class strings at build time. Use a mapping object instead
- Long class strings can hurt readability — extract to components rather than creating utility classes
- Tailwind's `dark:` variant is based on CSS `prefers-color-scheme` or a `.dark` class on a parent element. For OnlyVCs (always dark), apply the dark class to `<html>` or configure `darkMode` accordingly
- Purging: Tailwind v4 automatically detects used classes. Ensure all template files are in the content scan path
- Avoid `!important` (`!` prefix in Tailwind) — it creates specificity wars. Fix the root cause instead

**Conventions**:
- Custom theme tokens defined in `src/app.css` using `@theme` (Tailwind v4 pattern)
- Consistent use of design tokens: `bg-background`, `text-foreground`, `border-border` (shadcn/ui convention)
- No inline `style` attributes unless absolutely necessary (dynamic values like slider position)
- Responsive breakpoints: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px)

---

### 5. shadcn/ui (Radix UI + Tailwind)

**Role**: Pre-built, accessible UI component primitives.

- Not a dependency — components are copied into the project and fully customizable
- Built on Radix UI for accessibility (keyboard nav, screen readers, focus management)
- Key components used:
  - `Slider` — base for the investment amount slider
  - `Dialog` / `Sheet` — modals for post creation, offer detail views
  - `Tabs` — founder profile tabs (Feed, Pitch Deck, BMC, Demo, Shoot Your Shot)
  - `Card` — offer cards, founder discovery cards, post cards
  - `Form` / `Input` / `Select` — onboarding forms, deal structure fields
  - `Badge` — status indicators (Pending, Accepted, Declined), industry tags
  - `Button` — CTAs with custom styling (gold glow, muted decline)
  - `Avatar` — profile photos throughout
  - `Toast` — confirmation messages ("Offer sent. Try not to refresh every 30 seconds. 👀")
  - `DatePicker` — meeting proposal time slots
  - `DropdownMenu` — filter controls on Explore page

**Best Practices**:
- Always install components via the CLI (`npx shadcn@latest add <component>`) — this copies them into your project with correct dependencies
- Customize components by editing the copied source files directly — that's the whole point of shadcn/ui
- Use the `variants` pattern (via `class-variance-authority`) for component style variations (e.g., Button: `default`, `destructive`, `outline`, `ghost`)
- Compose shadcn primitives into app-specific components (e.g., `OfferCard` wraps `Card` + `Badge` + `Button`)
- Keep shadcn component modifications minimal and well-documented — when you override defaults, add a comment explaining why

**Limitations & Pitfalls**:
- shadcn/ui is NOT a package — you can't `import { Button } from "shadcn"`. Components live in your `src/components/ui/` directory
- Updating components requires re-running the CLI, which may overwrite your customizations. Track customizations carefully
- Radix UI primitives (underlying shadcn) use `data-state` attributes for styling states — use `data-[state=open]:` Tailwind modifiers to style these
- Some components (Dialog, Popover) use portals that render outside the normal DOM tree — be aware of z-index stacking and theme class inheritance
- Accessibility is built in but can be broken if you override critical ARIA attributes or keyboard handlers

**Conventions**:
- shadcn/ui base components live in `src/components/ui/` — these are the low-level primitives
- App-specific components (composed from primitives) live in `src/components/` organized by feature
- Never import Radix directly — always go through the shadcn wrapper in `ui/`
- Follow shadcn naming: the file is the component name in lowercase (`button.tsx`, `card.tsx`)

---

### 6. Supabase

**Role**: Complete backend-as-a-service. This is the backbone of OnlyVCs.

#### 6a. Supabase Auth
- Email/password signup and login
- Session persistence with JWT tokens
- Role stored in user metadata or a profiles table (Founder vs VC)
- Row Level Security (RLS) policies enforce role-based access at the database level

#### 6b. Supabase Database (PostgreSQL)
- All application data: profiles, posts, offers, reactions, comments
- Relational schema with foreign keys between users, posts, offers
- Generated TypeScript types via Supabase CLI (`supabase gen types`)
- Indexes on frequently queried columns (user_id, status, created_at)

#### 6c. Supabase Realtime
- Live offer status sync between Founder inbox and VC sent offers tab
- Subscribe to offer status changes → UI updates instantly without polling
- Channel-based subscriptions scoped to individual user's offers

#### 6d. Supabase Storage
- Profile photos and cover images (Founder + VC)
- Post media (images, videos uploaded by Founders)
- Bucket-level access policies: authenticated users can upload to their own folder
- Public URLs for serving media in feeds and profiles

#### 6e. Supabase Edge Functions (if needed)
- Server-side logic that can't run in the client (e.g., Heat Score calculation, complex offer validation)
- Written in TypeScript (Deno runtime)
- Triggered by database webhooks or called directly from the client

**Best Practices**:
- **Auth**: Always use `supabase.auth.getUser()` (server-verified) instead of `supabase.auth.getSession()` (client-side JWT only) for security-sensitive operations. `getSession` reads from local storage and can be tampered with
- **Auth**: Store user role in a `profiles` table (not just auth metadata) so RLS policies can reference it via joins or a helper function
- **Auth**: Handle auth state changes with `onAuthStateChange` listener — set up once at app root
- **Database**: Write RLS policies for every table from day one — Supabase exposes tables via the API, so without RLS, anyone with your anon key can read/write everything
- **Database**: Use database functions (SQL functions) for complex operations that need atomicity (e.g., accepting an offer: update status + increment total_raised in one transaction)
- **Database**: Run migrations via Supabase CLI (`supabase migration new`, `supabase db push`) — never modify production schema via the dashboard
- **Realtime**: Subscribe only to the specific rows/columns needed — use filters (e.g., `eq('founder_id', userId)`) to minimize traffic
- **Realtime**: Always unsubscribe when component unmounts — return the unsubscribe function from `useEffect` cleanup
- **Storage**: Set up bucket policies that restrict uploads to authenticated users and scope by user ID in the file path (e.g., `profiles/{user_id}/avatar.jpg`)
- **Storage**: Validate file types and sizes on the client before upload, and enforce via storage policies on the server

**Limitations & Pitfalls**:
- **Auth**: Supabase auth tokens expire — handle token refresh gracefully. The JS client does this automatically, but be aware of edge cases (long-idle tabs)
- **Auth**: Email/password auth doesn't verify email by default — enable email confirmation if you want verified accounts (can be toggled off for MVP speed)
- **Database**: RLS policies are evaluated per-row — complex policies with subqueries can cause performance issues on large tables. Use security definer functions for complex checks
- **Database**: Supabase's auto-generated API exposes all columns — use views or computed columns to limit what's returned, rather than relying on frontend to filter
- **Database**: Foreign key cascades should be explicit — decide between `CASCADE`, `SET NULL`, or `RESTRICT` for each relationship (e.g., deleting a user should not silently delete all their offers)
- **Realtime**: Has a default limit of 100 concurrent connections per project on free tier — sufficient for MVP but monitor if scaling
- **Realtime**: Postgres Changes (listening to DB changes) has slight latency (~100-300ms) — fine for offer status updates but not for real-time chat
- **Storage**: Free tier has 1GB storage — compress images before upload. Use client-side image compression (e.g., browser-image-compression) before sending to Supabase
- **Edge Functions**: Cold starts add ~200-500ms on first invocation — keep functions lightweight and avoid heavy dependencies
- **General**: Supabase anon key is public (included in client bundle) — security relies entirely on RLS policies. Never put service_role key in frontend code

**Conventions**:
- Single Supabase client instance created in `src/lib/supabase.ts` — imported everywhere, never re-created
- Database types in `src/types/database.types.ts` (auto-generated, never hand-edit)
- RLS policies follow naming convention: `{table}_{role}_{action}` (e.g., `offers_founder_select`, `posts_authenticated_insert`)
- Storage bucket names: `avatars`, `covers`, `post-media`
- Migrations stored in `supabase/migrations/` with timestamped names

---

### 7. Vercel

**Role**: Frontend hosting and deployment.

- Git-based deployment: push to main → auto-deploy
- Preview deployments for every PR branch
- Environment variable management for Supabase keys
- Edge network for fast global delivery
- Free tier sufficient for MVP

**Best Practices**:
- Set environment variables in Vercel dashboard (not in code) for `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Use separate Supabase projects for production and development, with different env vars per Vercel environment (Production / Preview / Development)
- Configure `vercel.json` with SPA rewrites so all routes serve `index.html` (required for client-side routing)
- Use preview deployments for PR reviews — every branch gets a unique URL

**Limitations & Pitfalls**:
- Vercel free tier: 100GB bandwidth/month, 6000 build minutes/month — monitor if traffic spikes
- SPA routing requires a rewrite rule — without it, direct URL access to `/dashboard` returns 404. Add `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }` to `vercel.json`
- Environment variables set in Vercel are NOT available at build time by default — use the "Automatically expose System Environment Variables" setting or reference them in build commands
- Vercel deploys are immutable — you can't patch a deploy, only create a new one

**Conventions**:
- Production deploys only from `main` branch
- Preview deploys from all other branches
- `vercel.json` checked into repo root

---

### 8. Zustand

**Role**: Lightweight global state management.

- Manages auth state (current user, role, session)
- UI state (active tab, modal open/close, sidebar toggle)
- Minimal boilerplate compared to Redux
- Works naturally with React hooks
- Devtools available for debugging

**What stays in Zustand vs server state**: Zustand holds client-only state (UI, session). All data (posts, offers, profiles) is fetched from Supabase and cached/managed by custom hooks or a data-fetching layer — not duplicated in Zustand.

**Best Practices**:
- Create separate stores for separate concerns: `useAuthStore`, `useUIStore` — don't put everything in one mega-store
- Use selectors to subscribe to specific slices of state — prevents unnecessary re-renders: `const role = useAuthStore((s) => s.role)`
- Keep stores thin — only store state that multiple unrelated components need. Local component state (`useState`) is fine for single-component concerns
- Use Zustand's `persist` middleware for auth state so it survives page reloads (backed by localStorage)
- Actions (state updaters) should live inside the store definition, not scattered across components

**Limitations & Pitfalls**:
- Zustand stores are module-level singletons — they persist for the entire app lifecycle. Clear auth store on logout explicitly
- Don't duplicate Supabase data in Zustand — it creates sync issues. Fetch data on demand; use Zustand only for client-derived state
- `persist` middleware serializes to JSON — don't store non-serializable values (functions, Date objects, class instances) in persisted stores
- Zustand devtools require React DevTools extension + `devtools` middleware wrapper — helpful for debugging but add in development only

**Conventions**:
- Store files in `src/stores/` directory: `auth-store.ts`, `ui-store.ts`
- Store hooks named `use[Domain]Store`: `useAuthStore`, `useUIStore`
- Always use selectors for subscriptions — never `const state = useAuthStore()` (subscribes to entire store)

---

### 9. React Hook Form + Zod

**Role**: Form management and validation.

- **React Hook Form**: performant form state management with minimal re-renders
- **Zod**: TypeScript-first schema validation — define once, use for both client validation and type inference
- Used extensively in:
  - Signup / login forms
  - Founder + VC onboarding multi-step forms
  - "Shoot Your Shot" offer flow (4 steps)
  - Post creation
  - BMC structured fields
- Zod schemas can be shared with Supabase Edge Functions for server-side validation

**Best Practices**:
- Use `useForm` with `zodResolver` for integrated form + validation: `useForm({ resolver: zodResolver(offerSchema) })`
- Define Zod schemas first, then derive TypeScript types from them with `z.infer<typeof schema>` — single source of truth
- For multi-step forms (onboarding, offer flow), use one schema per step and compose them for final validation
- Use `register` for simple inputs and `Controller` for complex inputs (shadcn Slider, DatePicker, custom components)
- Set `mode: 'onBlur'` or `mode: 'onChange'` for real-time validation feedback — default `mode: 'onSubmit'` waits until form submission

**Limitations & Pitfalls**:
- React Hook Form uses uncontrolled inputs by default — don't mix with `useState` for the same field (creates dual state sources)
- `Controller` component is required for any input that doesn't support native `ref` forwarding (most shadcn/ui inputs do, but check)
- Zod `.transform()` runs after validation — if a transform fails, the error message may be confusing. Validate first, transform second
- Multi-step form state: React Hook Form's state is lost if the form component unmounts. For multi-page wizard flows, persist step data in a parent component or Zustand store
- `formState.errors` is a proxy — destructure `{ errors }` from `formState` to ensure reactive updates

**Conventions**:
- Zod schemas in `src/lib/validations/` directory: `offer-schema.ts`, `profile-schema.ts`, `auth-schema.ts`
- Schema names use camelCase suffixed with `Schema`: `offerAmountSchema`, `founderOnboardingSchema`
- Derived types suffixed with `Values`: `type OfferAmountValues = z.infer<typeof offerAmountSchema>`

---

### 10. Framer Motion

**Role**: Animation and transitions.

- Smooth page transitions between dashboard, profile, offers
- Animated slider track and labels for "Shoot Your Shot" investment slider
- Conditional field animations when deal type is selected (animate in/out)
- Micro-interactions: button hover glows, card hover lifts, badge pulses
- Toast/confirmation animations
- Keeps the premium, sensual feel of the UI

**Best Practices**:
- Use `AnimatePresence` for exit animations (e.g., form steps sliding out, toast dismissals)
- Define reusable animation variants as objects: `const fadeIn = { initial: { opacity: 0 }, animate: { opacity: 1 } }`
- Use `layout` prop for automatic layout animations when elements reorder or resize (great for card grids)
- Prefer `spring` transitions for natural feel (default), `tween` for precise timing
- Keep animations short (150-300ms for micro-interactions, 300-500ms for page transitions) — don't make users wait
- Use `whileHover` and `whileTap` for interactive elements (buttons, cards)

**Limitations & Pitfalls**:
- Framer Motion adds ~30KB to the bundle — worth it for OnlyVCs' premium feel, but don't animate everything. Be selective
- `AnimatePresence` requires direct children to have a unique `key` prop — missing keys will cause animations to break silently
- `layout` animations can cause unexpected jumps if parent containers don't have stable dimensions — test thoroughly
- Don't animate properties that trigger layout recalculation (width, height, top, left) — prefer `transform` (x, y, scale, rotate) and `opacity` for 60fps animations
- Server-side rendering (not applicable to us, but good to know): Framer Motion needs `LazyMotion` for tree-shaking in SSR contexts

**Conventions**:
- Reusable animation variants defined in `src/lib/animations.ts`
- Page transitions handled by a wrapper component at the route level
- Consistent easing and duration across the app — define once, reuse everywhere

---

### 11. date-fns

**Role**: Date and time utilities.

- Formatting meeting proposal dates/times for display
- Date comparison logic for time slot pickers
- Lightweight (tree-shakeable) — only import what's needed
- Used in meeting proposal step of offer flow and offer detail views

**Best Practices**:
- Import only the functions you need: `import { format, parseISO, addDays } from 'date-fns'` — fully tree-shakeable
- Store dates as ISO 8601 strings in the database (`timestamptz` in PostgreSQL) — parse with `parseISO()` on the client
- Use `format()` for display: `format(date, 'MMM d, yyyy h:mm a')` → "Mar 26, 2026 2:30 PM"
- Use `formatDistanceToNow()` for relative time in feeds: "2 hours ago"

**Limitations & Pitfalls**:
- date-fns works with native `Date` objects — be aware of timezone issues. Store and compare in UTC; format in local time for display
- Don't use `new Date(string)` for parsing — behavior is inconsistent across browsers. Use `parseISO()` from date-fns instead
- Month indexes in JavaScript `Date` are 0-based (January = 0) — date-fns handles this but be careful when constructing dates manually

**Conventions**:
- All date formatting helpers centralized in `src/lib/date-utils.ts`
- Database stores `timestamptz`; frontend displays local time

---

### 12. react-player

**Role**: Media embedding.

- Handles YouTube and Loom URLs on the 🎥 Product Demo tab
- Responsive player that fits container width
- Fallback to a styled link card for unsupported URLs
- Minimal configuration needed

**Best Practices**:
- Use the `url` prop — react-player auto-detects the platform (YouTube, Loom, Vimeo, etc.)
- Set `width="100%"` and wrap in an aspect-ratio container for responsive sizing
- Provide `light` prop (thumbnail image) for lazy loading — video doesn't load until user clicks

**Limitations & Pitfalls**:
- Not all video platforms are supported — test Loom URLs specifically, as support can be inconsistent
- react-player bundles player SDKs lazily, but the base package still adds some weight
- Autoplay is blocked by most browsers — don't rely on it

**Conventions**:
- Wrap react-player in a custom `VideoEmbed` component in `src/components/` that handles the aspect-ratio container, fallback UI, and error state

---

### 13. Lucide React

**Role**: Icon library.

- Default icon set for shadcn/ui — zero extra config
- Clean, consistent line icons
- Tree-shakeable — only imported icons are bundled
- Icons for: navigation, reactions, status indicators, deal types

**Best Practices**:
- Import icons individually: `import { Heart, DollarSign } from 'lucide-react'` — ensures tree-shaking
- Use consistent icon sizes across the app — define standard sizes (16, 20, 24) and stick to them
- Pair with `aria-label` or `aria-hidden` for accessibility: decorative icons get `aria-hidden="true"`, functional icons need labels

**Limitations & Pitfalls**:
- Lucide icons are SVGs — avoid rendering hundreds of different icons on a single page (feed performance). Reused icons are fine
- Some emoji-style elements in OnlyVCs (💸, 🚀, 👀, 🦄) are actual emoji characters, not Lucide icons — use emoji directly in those cases

**Conventions**:
- Use Lucide for UI chrome (nav, buttons, indicators); use emoji for satirical/brand elements (reactions, badges, labels)

---

### 14. ESLint + Prettier

**Role**: Code quality and formatting.

- **ESLint**: catches bugs, enforces TypeScript best practices, React hooks rules
- **Prettier**: consistent code formatting across the team
- Configs: `eslint-config-prettier` to avoid conflicts
- Run on save (IDE) and pre-commit (optional)

**Best Practices**:
- Use ESLint flat config (v9+) — the new `eslint.config.js` format replaces `.eslintrc`
- Enable `@typescript-eslint/recommended` and `react-hooks/recommended` rule sets
- Let Prettier handle all formatting — disable ESLint formatting rules with `eslint-config-prettier`
- Run both on save in your IDE for instant feedback

**Limitations & Pitfalls**:
- ESLint v9 flat config is a breaking change from v8 — many online examples still use the old format. Verify config syntax against v9 docs
- `react-hooks/exhaustive-deps` rule can produce false positives — understand *why* before adding `// eslint-disable-next-line`. Usually the rule is right and your dependency array is wrong
- Prettier and ESLint can conflict on formatting — always use `eslint-config-prettier` to disable ESLint's formatting rules

**Conventions**:
- ESLint config in `eslint.config.js` (flat config format)
- Prettier config in `.prettierrc` (JSON format)
- No `// eslint-disable` without an accompanying comment explaining why

---

## Environment & Tooling

| Tool | Purpose |
|---|---|
| Node.js 20+ | Runtime for dev tooling |
| pnpm | Package manager (fast, disk-efficient) |
| Supabase CLI | Local dev, DB migrations, type generation |
| Vercel CLI | Local preview, deployment management |
| Git + GitHub | Version control, PR-based workflow |

---

## Dependency Summary

```json
{
  "dependencies": {
    "react": "^18.x",
    "react-dom": "^18.x",
    "react-router": "^7.x",
    "zustand": "^5.x",
    "react-hook-form": "^7.x",
    "zod": "^3.x",
    "@hookform/resolvers": "latest",
    "framer-motion": "^11.x",
    "date-fns": "^4.x",
    "react-player": "^2.x",
    "lucide-react": "latest",
    "@supabase/supabase-js": "^2.x",
    "tailwindcss": "^4.x",
    "class-variance-authority": "latest",
    "clsx": "latest",
    "tailwind-merge": "latest"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "vite": "^6.x",
    "@vitejs/plugin-react": "latest",
    "eslint": "^9.x",
    "prettier": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest"
  }
}
```

---

## What This Stack Does NOT Include (and Why)

| Omitted | Reason |
|---|---|
| Next.js | No SSR/SEO needs for authenticated app; Vite is faster and simpler |
| Redux / MobX | Overkill for this app's state needs; Zustand is sufficient |
| TanStack Query | Could be added later if caching/refetching complexity grows, but custom hooks + Supabase client are enough for MVP |
| Prisma / Drizzle | Supabase handles DB directly; no separate ORM needed |
| Stripe / payments | All financial interactions are satirical — no real money |
| Email service (SendGrid, etc.) | All communication is in-app only |
| WebSockets (raw) | Supabase Realtime abstracts this away |
| Testing frameworks | Will be selected when testing phase begins (likely Vitest + Testing Library) |
