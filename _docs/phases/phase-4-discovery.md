# Phase 4 — Discovery & Explore ("Deal Flow") (MVP Complete)

## Goal
VCs and founders can discover new founders through a filterable, sortable grid. Trending/featured founders are highlighted. Heat Score drives ranking. The 🦄 Unicorn badge appears on top founders. With this phase, the MVP is feature-complete.

## Depends On
- Phase 3 (Offers System) completed

## Deliverables
- Explore / "Deal Flow" page with founder card grid
- Filter by industry and funding stage
- Sort by Heat Score
- Heat Score calculation (engagement + offer activity)
- Trending / featured founders section
- 🦄 Unicorn verified badge for high Heat Score founders
- VC notifications for new posts from engaged founders

---

## Features & Tasks

### 4.1 — Explore Page Layout
1. Create `src/routes/explore.tsx` — full explore page
2. Create `src/components/explore/explore-grid.tsx` — responsive grid of founder cards
3. Create `src/components/explore/trending-section.tsx` — horizontal scroll row at top for featured founders
4. Layout: trending section at top, filter bar below, grid fills remaining space
5. Mobile: single column cards; tablet: 2 columns; desktop: 3 columns

### 4.2 — Founder Discovery Cards
1. Create `src/components/explore/founder-card.tsx` — card with profile photo as hero
2. Card shows: startup name, tagline, funding stage badge, industry tags, Heat Score indicator
3. 🦄 Unicorn badge overlay for founders above Heat Score threshold
4. Click → navigates to founder's profile page
5. Hover: gold glow border, subtle lift animation (Framer Motion)

### 4.3 — Filtering & Sorting
1. Create `src/components/explore/filter-bar.tsx` — filter controls
2. Industry filter: multi-select dropdown (matches founder_profiles.industry array)
3. Funding stage filter: select dropdown (pre-seed, seed, series-a, series-b+)
4. Sort: dropdown or toggle — "Hottest" (Heat Score desc), "Newest" (created_at desc)
5. Filters update the Supabase query; results update in place

### 4.4 — Heat Score Calculation
1. Define Heat Score formula: `(reaction_count * 1) + (comment_count * 2) + (offer_count * 5) + (accepted_offer_count * 10)`
2. Implement as a Supabase DB function or Edge Function that recalculates periodically
3. Store on `founder_profiles.heat_score` column
4. Option A: recalculate on relevant inserts via DB trigger
5. Option B: recalculate via scheduled Edge Function (simpler, slight delay is fine)

### 4.5 — 🦄 Unicorn Badge
1. Create `src/components/shared/unicorn-badge.tsx` — styled 🦄 badge component
2. Define threshold: top 10% of Heat Scores or fixed minimum (e.g., Heat Score > 50)
3. Display on founder cards in explore grid
4. Display on founder profile header
5. Subtle animation: gentle pulse or shimmer on the badge

### 4.6 — VC Engagement Notifications
1. Track which founders a VC has "engaged" with (reacted, commented, or sent offer)
2. When an engaged founder creates a new post → VC gets a notification
3. Notification displayed as a badge/dot on the Home nav item
4. Simple implementation: query for new posts from engaged founders since last visit
5. Store last-visit timestamp in Zustand (persisted) or a lightweight DB column

---

## Completion Criteria
- Explore page shows a grid of all founder profiles
- Cards display correct info with Heat Score indicator
- Filtering by industry and funding stage works
- Sorting by Heat Score and recency works
- Trending section highlights top founders
- 🦄 badge appears on high Heat Score founders
- Click on card navigates to founder profile
- VC sees notifications for new posts from engaged founders
- MVP is feature-complete: auth → feed → offers → discovery all work end-to-end
