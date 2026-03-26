# OnlyVCs — Architecture & Development Rules

## 1. System Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER (SPA)                        │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │  React    │  │  React   │  │  Zustand  │  │  Framer    │  │
│  │  Router   │  │  Comps   │  │  Stores   │  │  Motion    │  │
│  └────┬─────┘  └────┬─────┘  └─────┬─────┘  └────────────┘  │
│       │              │              │                         │
│       └──────────────┼──────────────┘                         │
│                      │                                       │
│              ┌───────┴────────┐                               │
│              │  Supabase JS   │                               │
│              │    Client      │                               │
│              └───────┬────────┘                               │
└──────────────────────┼──────────────────────────────────────┘
                       │ HTTPS / WSS
                       │
┌──────────────────────┼──────────────────────────────────────┐
│                  SUPABASE (Backend)                          │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │   Auth    │  │ Database │  │ Realtime  │  │  Storage   │  │
│  │  (GoTrue) │  │(Postgres)│  │  (WSS)   │  │  (S3-like) │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘  │
│                      │                                       │
│              ┌───────┴────────┐                               │
│              │  Row Level     │                               │
│              │  Security      │                               │
│              └────────────────┘                               │
│                                                             │
│  ┌────────────────────┐                                      │
│  │  Edge Functions     │  (optional: Heat Score calc,        │
│  │  (Deno/TypeScript)  │   complex server-side logic)        │
│  └────────────────────┘                                      │
└─────────────────────────────────────────────────────────────┘
                       │
                       │ Deployed via Git
                       │
┌──────────────────────┼──────────────────────────────────────┐
│                   VERCEL (Hosting)                           │
│  Static SPA build served via Edge CDN                        │
│  Environment variables for Supabase connection               │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack Justification

| Layer | Choice | Why |
|---|---|---|
| SPA (no SSR) | Vite + React Router | Authenticated app — no SEO needed. Faster dev, simpler architecture |
| Supabase | Auth + DB + Realtime + Storage | Single backend handles all needs. Realtime is critical for live offer status sync |
| Zustand | Client state | Lightweight; only holds auth/UI state, not server data |
| Vercel | Static hosting | Free tier, preview deploys, zero server management |

### Service Interactions & Data Flow

**Authentication Flow**:
```
Browser → Supabase Auth (email/password) → JWT returned → stored in client
→ All subsequent API calls include JWT → Supabase validates + applies RLS
```

**Post Creation Flow**:
```
Founder creates post → media uploaded to Supabase Storage → post row inserted
in DB → RLS validates founder role → post appears in feed queries
```

**Offer Flow**:
```
VC submits offer → offer row inserted in DB (status: pending) → Supabase Realtime
pushes change to Founder's subscription → Founder sees new offer in inbox →
Founder accepts/declines → status updated → Realtime pushes to VC's subscription
→ If accepted: founder phone shared, total_raised incremented
```

**Feed / Discovery Flow**:
```
User loads dashboard/explore → Supabase query (with RLS) returns posts/profiles
→ React renders feed → Reactions/comments are inserts to DB → Counts updated
```

---

## 2. Project Directory Structure

```
onlyvcs/
├── public/                          # Static assets served as-is
│   ├── favicon.ico
│   ├── og-image.png                 # Social share image
│   └── placeholder/                 # Placeholder images for dev/demo
│       ├── founder-1.jpg
│       └── vc-1.jpg
│
├── src/
│   ├── app.tsx                      # Root component: providers, router mount
│   ├── app.css                      # Global styles + Tailwind @theme config
│   ├── main.tsx                     # Entry point: ReactDOM.createRoot
│   ├── vite-env.d.ts                # Vite TypeScript declarations
│   │
│   ├── components/                  # React components
│   │   ├── ui/                      # shadcn/ui primitives (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── input.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/                  # Layout components
│   │   │   ├── root-layout.tsx      # Top-level layout (nav + outlet)
│   │   │   ├── sidebar-nav.tsx      # Desktop left sidebar
│   │   │   ├── bottom-nav.tsx       # Mobile bottom tab bar
│   │   │   ├── right-sidebar.tsx    # Desktop right panel (trending)
│   │   │   └── page-container.tsx   # Content column wrapper
│   │   │
│   │   ├── auth/                    # Auth-related components
│   │   │   ├── login-form.tsx
│   │   │   ├── signup-form.tsx
│   │   │   ├── role-selector.tsx
│   │   │   └── auth-guard.tsx       # Route protection wrapper
│   │   │
│   │   ├── onboarding/              # Onboarding flow components
│   │   │   ├── founder-onboarding.tsx
│   │   │   ├── vc-onboarding.tsx
│   │   │   └── step-indicator.tsx
│   │   │
│   │   ├── feed/                    # Feed components
│   │   │   ├── feed-list.tsx        # Scrollable feed container
│   │   │   ├── post-card.tsx        # Individual post in feed
│   │   │   ├── post-create.tsx      # Post creation modal/form
│   │   │   ├── reaction-bar.tsx     # 💸 🚀 👀 reaction buttons
│   │   │   └── comment-thread.tsx   # Threaded comments
│   │   │
│   │   ├── profile/                 # Profile components
│   │   │   ├── profile-header.tsx   # Banner + avatar + bio
│   │   │   ├── profile-tabs.tsx     # Tab navigation wrapper
│   │   │   ├── founder-feed-tab.tsx # 🔥 Feed tab content
│   │   │   ├── pitch-deck-tab.tsx   # 📊 Pitch Deck tab
│   │   │   ├── bmc-tab.tsx          # 🗺️ BMC tab
│   │   │   ├── demo-tab.tsx         # 🎥 Product Demo tab
│   │   │   ├── video-embed.tsx      # YouTube/Loom embed wrapper
│   │   │   └── vc-profile-card.tsx  # VC profile display
│   │   │
│   │   ├── offers/                  # Offer-related components
│   │   │   ├── shoot-your-shot/     # Multi-step offer flow
│   │   │   │   ├── offer-wizard.tsx # Wizard container (manages steps)
│   │   │   │   ├── step-amount.tsx  # Step 1: Investment slider
│   │   │   │   ├── step-deal.tsx    # Step 2: Deal structure tiles
│   │   │   │   ├── step-meeting.tsx # Step 3: Meeting proposal
│   │   │   │   └── step-review.tsx  # Step 4: Review & submit
│   │   │   │
│   │   │   ├── investment-slider.tsx # Styled slider component
│   │   │   ├── deal-type-tile.tsx    # Individual deal type selection card
│   │   │   ├── offer-card.tsx        # Offer in inbox/sent list
│   │   │   ├── offer-detail.tsx      # Full offer detail view
│   │   │   └── offer-status-badge.tsx # Colored status indicator
│   │   │
│   │   ├── explore/                 # Discovery page components
│   │   │   ├── explore-grid.tsx     # Grid of founder cards
│   │   │   ├── founder-card.tsx     # Discovery card for grid
│   │   │   ├── filter-bar.tsx       # Industry, stage, sort controls
│   │   │   └── trending-section.tsx # Featured founders row
│   │   │
│   │   └── shared/                  # Shared/common components
│   │       ├── loading-spinner.tsx
│   │       ├── empty-state.tsx      # Satirical empty state messages
│   │       ├── error-boundary.tsx
│   │       └── unicorn-badge.tsx    # 🦄 Verified badge
│   │
│   ├── routes/                      # Route definitions
│   │   ├── index.tsx                # Route config / router setup
│   │   ├── landing.tsx              # Public landing page
│   │   ├── login.tsx                # Login page
│   │   ├── signup.tsx               # Signup page
│   │   ├── onboarding.tsx           # Onboarding page (routes by role)
│   │   ├── dashboard.tsx            # Dashboard (routes by role)
│   │   ├── profile.tsx              # Profile page (/:id)
│   │   ├── offers.tsx               # Founder offers inbox
│   │   ├── sent-offers.tsx          # VC sent offers list
│   │   ├── offer-detail.tsx         # Single offer detail view
│   │   ├── explore.tsx              # Discovery / "Deal Flow" page
│   │   └── not-found.tsx            # 404 page
│   │
│   ├── hooks/                       # Custom React hooks
│   │   ├── use-auth.ts              # Auth state + actions
│   │   ├── use-profile.ts           # Profile data fetching
│   │   ├── use-posts.ts             # Post CRUD + feed queries
│   │   ├── use-offers.ts            # Offer CRUD + status subscriptions
│   │   ├── use-reactions.ts         # Reaction toggle logic
│   │   ├── use-comments.ts          # Comment CRUD
│   │   ├── use-realtime.ts          # Supabase realtime subscription helper
│   │   └── use-upload.ts            # File upload to Supabase Storage
│   │
│   ├── stores/                      # Zustand state stores
│   │   ├── auth-store.ts            # Auth state (user, role, session)
│   │   └── ui-store.ts              # UI state (sidebar, modals, active tab)
│   │
│   ├── lib/                         # Utility libraries and configs
│   │   ├── supabase.ts              # Supabase client instance
│   │   ├── utils.ts                 # cn() helper, general utilities
│   │   ├── date-utils.ts            # Date formatting helpers
│   │   ├── animations.ts            # Reusable Framer Motion variants
│   │   ├── constants.ts             # App-wide constants (slider labels, deal types, etc.)
│   │   └── validations/             # Zod schemas
│   │       ├── auth-schema.ts       # Login/signup validation
│   │       ├── profile-schema.ts    # Founder + VC profile schemas
│   │       ├── post-schema.ts       # Post creation validation
│   │       ├── offer-schema.ts      # Offer flow schemas (all 4 steps)
│   │       └── bmc-schema.ts        # Business Model Canvas fields
│   │
│   └── types/                       # TypeScript type definitions
│       ├── database.types.ts        # Auto-generated Supabase types (DO NOT EDIT)
│       ├── profile.types.ts         # App-level profile types
│       ├── post.types.ts            # Post, reaction, comment types
│       ├── offer.types.ts           # Offer, deal structure types
│       └── common.types.ts          # Shared utility types
│
├── supabase/                        # Supabase project files
│   ├── config.toml                  # Local Supabase config
│   ├── migrations/                  # Database migrations (timestamped)
│   │   ├── 20260326000000_initial_schema.sql
│   │   └── ...
│   ├── seed.sql                     # Development seed data
│   └── functions/                   # Edge Functions (if needed)
│       └── calculate-heat-score/
│           └── index.ts
│
├── _docs/                           # Project documentation
│   ├── project-overview.md
│   ├── user-flow.md
│   ├── tech-stack.md
│   ├── ui-theme-rules.md
│   ├── architecture-and-rules.md
│   └── phases/                      # Phase planning documents
│       ├── phase-0-setup.md
│       ├── phase-1-base.md
│       └── ...
│
├── .env.local                       # Local env vars (NEVER committed)
├── .env.example                     # Env var template (committed)
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── index.html                       # Vite HTML entry point
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── vercel.json                      # Vercel config (SPA rewrites)
├── components.json                  # shadcn/ui configuration
└── README.md
```

### File Organization Principles

1. **Feature-based grouping**: components are grouped by feature (`feed/`, `offers/`, `profile/`), not by type (no top-level `buttons/`, `modals/` folders)
2. **Co-location**: a feature's components, hooks, and types should be close together. Feature-specific hooks can live in the feature folder if they're only used there
3. **Flat where possible**: avoid nesting deeper than 3 levels. If a folder has only one file, it probably doesn't need to be a folder
4. **`ui/` is special**: the `components/ui/` directory is managed by shadcn/ui CLI — don't put custom components here
5. **`lib/` is for non-React utilities**: pure functions, config objects, schema definitions. No React hooks or components in `lib/`

---

## 3. File Naming Conventions

| File Type | Convention | Example |
|---|---|---|
| React components | kebab-case `.tsx` | `post-card.tsx`, `offer-wizard.tsx` |
| Hooks | camelCase with `use-` prefix `.ts` | `use-auth.ts`, `use-offers.ts` |
| Zustand stores | kebab-case with `-store` suffix `.ts` | `auth-store.ts`, `ui-store.ts` |
| Types | kebab-case with `.types.ts` suffix | `offer.types.ts`, `database.types.ts` |
| Zod schemas | kebab-case with `-schema` suffix `.ts` | `offer-schema.ts`, `auth-schema.ts` |
| Utilities | kebab-case `.ts` | `date-utils.ts`, `utils.ts` |
| Route pages | kebab-case `.tsx` | `dashboard.tsx`, `offer-detail.tsx` |
| Constants | kebab-case `.ts` | `constants.ts` |
| CSS files | kebab-case `.css` | `app.css` |
| SQL migrations | timestamp prefix | `20260326000000_initial_schema.sql` |
| Test files | same name + `.test.ts(x)` | `post-card.test.tsx` |

### Directory Naming
- All lowercase, kebab-case
- Plural for collections: `components/`, `hooks/`, `stores/`, `types/`
- Singular for feature folders if they represent one concept: `auth/`, `feed/`, `profile/`

---

## 4. Code Organization Standards

### Component File Structure

Every component file follows this order:

```tsx
// 1. Imports (external libraries first, then internal)
import { useState } from 'react'
import { motion } from 'framer-motion'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useOffers } from '@/hooks/use-offers'
import type { Offer } from '@/types/offer.types'

// 2. Types/Interfaces (component-specific)
interface OfferCardProps {
  offer: Offer
  onAccept: (id: string) => void
  onDecline: (id: string) => void
}

// 3. Component definition (named export)
export function OfferCard({ offer, onAccept, onDecline }: OfferCardProps) {
  // 3a. Hooks
  const [isExpanded, setIsExpanded] = useState(false)

  // 3b. Derived state / computations
  const statusColor = getStatusColor(offer.status)

  // 3c. Event handlers
  function handleAccept() {
    onAccept(offer.id)
  }

  // 3d. Render
  return (
    <Card>
      {/* ... */}
    </Card>
  )
}

// 4. Helper functions (component-specific, not exported)
function getStatusColor(status: string) {
  // ...
}
```

### Import Conventions

Import order (enforced by ESLint):
1. React and React-related (`react`, `react-router`)
2. External libraries (`framer-motion`, `zustand`, `date-fns`, `zod`)
3. Internal aliases (`@/components/...`, `@/hooks/...`, `@/lib/...`, `@/types/...`)
4. Relative imports (sibling components, local helpers)
5. Type-only imports (`import type { ... }`)

Use path aliases for all non-relative imports:
```tsx
// Good
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'

// Avoid
import { Button } from '../../../components/ui/button'
```

### Export Conventions

- **Components**: named exports only (`export function OfferCard`) — no default exports
- **Hooks**: named exports (`export function useOffers`)
- **Types**: named exports (`export interface Offer`, `export type DealType`)
- **Constants**: named exports (`export const SLIDER_LABELS = [...]`)
- **Utilities**: named exports (`export function formatCurrency(...)`)
- **Why no default exports**: named exports prevent typo-based bugs, enable better IDE autocompletion, and make imports consistent

### Function & Variable Naming

| Element | Convention | Example |
|---|---|---|
| Components | PascalCase | `OfferCard`, `ProfileHeader` |
| Hooks | camelCase with `use` prefix | `useAuth`, `useOffers` |
| Functions | camelCase | `handleSubmit`, `formatCurrency`, `getStatusColor` |
| Variables | camelCase | `currentUser`, `offerList`, `isLoading` |
| Constants | SCREAMING_SNAKE_CASE | `SLIDER_LABELS`, `DEAL_TYPES`, `MAX_FILE_SIZE` |
| TypeScript types/interfaces | PascalCase | `Offer`, `FounderProfile`, `DealStructure` |
| Enums (prefer union types) | PascalCase | `type Role = 'founder' \| 'vc'` |
| Boolean variables | camelCase with `is`/`has`/`can` prefix | `isLoading`, `hasOffers`, `canEdit` |
| Event handlers | camelCase with `handle` prefix | `handleAccept`, `handleSliderChange` |
| Callback props | camelCase with `on` prefix | `onAccept`, `onChange`, `onSubmit` |

---

## 5. Documentation Requirements

### File Header Documentation

Not every file needs a header comment. Add one only when the file's purpose isn't obvious from its name and location:

```tsx
/**
 * Investment slider with escalating satirical labels.
 * Bounded by the founder's target raise amount.
 * Used in Step 1 of the "Shoot Your Shot" offer flow.
 */
```

Don't add headers to obvious files (`login-form.tsx`, `use-auth.ts` — the name says it all).

### Function Documentation (JSDoc/TSDoc)

Add JSDoc for:
- Exported utility functions with non-obvious behavior
- Custom hooks with complex return types
- Functions that interact with Supabase (document the query/mutation)

```tsx
/**
 * Fetches all offers for the current founder, sorted by newest first.
 * Subscribes to realtime changes for live status updates.
 * Returns offers grouped by status (pending, accepted, declined).
 */
export function useFounderOffers() {
  // ...
}
```

Don't add JSDoc for:
- Simple components with clear props
- Internal helper functions
- Getters, setters, or one-liners

### Inline Comments

- Comment the "why", not the "what"
- Good: `// Slider max is 2x the target raise to allow "go further" input`
- Bad: `// Set max to targetRaise * 2`
- Use `// TODO:` for known incomplete work (with context)
- Use `// HACK:` for workarounds that should be revisited

---

## 6. Backend Database Schema

### Tables

#### `profiles`
Extends Supabase Auth user with role-specific data.

```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('founder', 'vc')),
  display_name text not null,
  avatar_url text,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

#### `founder_profiles`
Founder-specific fields (1:1 with profiles where role = 'founder').

```sql
create table founder_profiles (
  id uuid primary key references profiles(id) on delete cascade,
  startup_name text not null,
  tagline text,
  industry text[] not null default '{}',     -- array of industry tags
  funding_stage text not null check (funding_stage in ('pre-seed', 'seed', 'series-a', 'series-b+')),
  target_raise integer not null,              -- in dollars, sets slider bounds
  total_raised integer not null default 0,    -- sum of accepted offers
  phone_number text,                          -- only shared on offer accept
  pitch_deck_url text,
  demo_url text,
  heat_score integer not null default 0       -- engagement metric
);
```

#### `vc_profiles`
VC-specific fields (1:1 with profiles where role = 'vc').

```sql
create table vc_profiles (
  id uuid primary key references profiles(id) on delete cascade,
  fund_name text not null,
  check_size_min integer,                     -- in dollars
  check_size_max integer,                     -- in dollars
  investment_thesis text,                     -- displayed as "interests"
  portfolio_companies text[] default '{}',
  location text
);
```

#### `bmc` (Business Model Canvas)
Structured BMC data for founders.

```sql
create table bmc (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references founder_profiles(id) on delete cascade,
  problem text,
  solution text,
  key_partners text,
  key_activities text,
  value_propositions text,
  customer_relationships text,
  customer_segments text,
  channels text,
  revenue_streams text,
  cost_structure text,
  updated_at timestamptz not null default now(),
  unique (founder_id)                         -- one BMC per founder
);
```

#### `posts`
Content posted by founders.

```sql
create table posts (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references founder_profiles(id) on delete cascade,
  content_type text not null check (content_type in ('text', 'image', 'video')),
  text_content text,
  media_url text,
  created_at timestamptz not null default now()
);
```

#### `reactions`
Emoji reactions on posts (💸, 🚀, 👀).

```sql
create table reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('interested', 'bullish', 'watching')),
  created_at timestamptz not null default now(),
  unique (post_id, user_id, reaction_type)    -- one of each type per user per post
);
```

#### `comments`
Threaded comments on posts.

```sql
create table comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  parent_id uuid references comments(id) on delete cascade,  -- null = top-level
  content text not null,
  created_at timestamptz not null default now()
);
```

#### `offers`
The core offer/investment table.

```sql
create table offers (
  id uuid primary key default gen_random_uuid(),
  vc_id uuid not null references vc_profiles(id) on delete cascade,
  founder_id uuid not null references founder_profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),

  -- Step 1: Investment Amount
  amount integer not null,                    -- in dollars

  -- Step 2: Deal Structure
  deal_type text not null check (deal_type in (
    'equity', 'cash-equity-hybrid', 'royalty', 'contingent', 'safe', 'convertible'
  )),
  equity_percent numeric,                     -- for equity, hybrid
  cash_amount integer,                        -- for hybrid
  repayment_cap integer,                      -- for royalty
  revenue_share_percent numeric,              -- for royalty
  milestone_description text,                 -- for contingent
  trigger_condition text,                     -- for contingent
  valuation_cap integer,                      -- for safe, convertible
  discount_rate numeric,                      -- for safe, convertible

  -- Step 3: Meeting Proposal
  meeting_slot_1 timestamptz,
  meeting_slot_2 timestamptz,
  meeting_slot_3 timestamptz,
  meeting_location text,
  personal_note text,                         -- "the DM slide"

  -- Metadata
  is_read boolean not null default false,     -- has founder seen this offer?
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### Relationship Map

```
auth.users (Supabase managed)
  └── profiles (1:1)
        ├── founder_profiles (1:1, where role = 'founder')
        │     ├── bmc (1:1)
        │     ├── posts (1:many)
        │     │     ├── reactions (1:many)
        │     │     └── comments (1:many, self-referencing for threads)
        │     └── offers (1:many, as recipient)
        │
        └── vc_profiles (1:1, where role = 'vc')
              └── offers (1:many, as sender)
```

### Index Strategy

```sql
-- Feed queries: posts by time
create index idx_posts_created_at on posts(created_at desc);
create index idx_posts_founder_id on posts(founder_id);

-- Offer queries: by status, by participants
create index idx_offers_founder_id_status on offers(founder_id, status);
create index idx_offers_vc_id_status on offers(vc_id, status);
create index idx_offers_created_at on offers(created_at desc);

-- Reactions: count queries per post
create index idx_reactions_post_id on reactions(post_id);

-- Comments: per post, threaded
create index idx_comments_post_id on comments(post_id);
create index idx_comments_parent_id on comments(parent_id);

-- Discovery: filtering + sorting founders
create index idx_founder_profiles_funding_stage on founder_profiles(funding_stage);
create index idx_founder_profiles_heat_score on founder_profiles(heat_score desc);
create index idx_founder_profiles_industry on founder_profiles using gin(industry);
```

### Row Level Security (RLS) Policies

**Principle**: RLS is the security boundary. The frontend is a convenience layer; the database enforces all access rules.

#### `profiles`
```sql
-- Anyone authenticated can read any profile
create policy profiles_select on profiles for select
  to authenticated using (true);

-- Users can only update their own profile
create policy profiles_update on profiles for update
  to authenticated using (id = auth.uid());

-- Profile created via trigger on auth.users insert (not direct)
```

#### `founder_profiles` / `vc_profiles`
```sql
-- Anyone authenticated can read (for discovery, profile viewing)
create policy founder_profiles_select on founder_profiles for select
  to authenticated using (true);

-- Only the founder themselves can update
create policy founder_profiles_update on founder_profiles for update
  to authenticated using (id = auth.uid());

-- Phone number: only exposed in query when there's an accepted offer
-- (handled via a database function or view, not RLS alone)
```

#### `posts`
```sql
-- Anyone authenticated can read all posts (global feed)
create policy posts_select on posts for select
  to authenticated using (true);

-- Only founders can insert posts, and only as themselves
create policy posts_insert on posts for insert
  to authenticated
  with check (
    founder_id = auth.uid()
    and exists (select 1 from profiles where id = auth.uid() and role = 'founder')
  );

-- Founders can delete their own posts
create policy posts_delete on posts for delete
  to authenticated using (founder_id = auth.uid());
```

#### `offers`
```sql
-- Founders see offers sent to them; VCs see offers they sent
create policy offers_select on offers for select
  to authenticated using (
    founder_id = auth.uid() or vc_id = auth.uid()
  );

-- Only VCs can create offers
create policy offers_insert on offers for insert
  to authenticated
  with check (
    vc_id = auth.uid()
    and exists (select 1 from profiles where id = auth.uid() and role = 'vc')
  );

-- Only the receiving founder can update offer status (accept/decline)
create policy offers_update on offers for update
  to authenticated using (founder_id = auth.uid());
```

#### `reactions` / `comments`
```sql
-- Anyone authenticated can read
create policy reactions_select on reactions for select
  to authenticated using (true);

-- Authenticated users can add reactions
create policy reactions_insert on reactions for insert
  to authenticated with check (user_id = auth.uid());

-- Users can delete their own reactions
create policy reactions_delete on reactions for delete
  to authenticated using (user_id = auth.uid());

-- Same pattern for comments
```

---

## 7. Development Rules & Constraints

### File Length Limit
- **Maximum 500 lines per file** (excluding generated files like `database.types.ts`)
- If a component exceeds 300 lines, consider extracting sub-components
- If a hook exceeds 200 lines, consider splitting by concern
- Route files should be thin wrappers — heavy logic lives in components and hooks

### Modularity Requirements (AI-Compatible Code)
The codebase should be easy for AI tools (Copilot, Claude, etc.) to read and modify:
- **One concept per file** — don't mix unrelated components, hooks, or types in one file
- **Explicit over implicit** — name things clearly, use TypeScript types, avoid magic strings
- **Small, focused functions** — functions should do one thing and be understandable in isolation
- **Minimize coupling** — components communicate via props and callbacks, not shared mutable state
- **No circular dependencies** — the dependency graph should be a tree, not a web

### Code Quality Standards
- All code passes ESLint with zero warnings
- All code formatted with Prettier (no style debates)
- TypeScript `strict: true` — no `any`, no implicit types at boundaries
- No `console.log` in committed code (use proper error handling or remove)
- No commented-out code — delete it; git has history
- No hardcoded strings for things that could change — use `constants.ts`

### Error Handling
- **Network errors**: show user-friendly toast, log details to console in dev
- **Auth errors**: redirect to login with return URL
- **Form validation**: inline field-level errors via Zod + React Hook Form
- **404 / missing data**: show the satirical empty state, not a crash
- **Never silently swallow errors** — at minimum, log them

### Git & Version Control
- Feature branches off `main`: `feature/offer-flow`, `feature/founder-profile`
- Commit messages: imperative mood, concise: "Add investment slider to offer flow"
- PR-based workflow: no direct pushes to `main`
- Keep PRs focused — one feature or fix per PR

### Security Rules
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code
- `VITE_SUPABASE_ANON_KEY` is safe for the client (RLS protects data)
- Never trust client-side role checks alone — RLS enforces at the DB level
- Validate all user input with Zod before sending to Supabase
- Sanitize user-generated content displayed in the UI (XSS prevention)
- File uploads: validate type and size on client; enforce via Storage policies
- Phone numbers: only queryable after offer acceptance (enforced by DB function or view)
