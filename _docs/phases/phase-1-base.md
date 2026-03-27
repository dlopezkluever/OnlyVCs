# Phase 1 — Base (Core Auth + Profiles)

## Goal
A usable app where users can sign up, pick a role (Founder or VC), complete onboarding, and see their own profile. Session persistence works. The two role-based dashboards exist with placeholder content. This is the first version a real user could log into.

## Depends On
- Phase 0 (Setup) completed

## Deliverables
- Functional email/password signup and login
- Role selection (Founder vs VC)
- Founder onboarding flow (multi-step form)
- VC onboarding flow (multi-step form)
- Database schema: `profiles`, `founder_profiles`, `vc_profiles` tables with RLS
- Founder profile page (viewable, editable by owner)
- VC profile page (viewable, editable by owner)
- Auth guard: unauthenticated users redirected to login
- Session persistence across page reloads

---

## Features & Tasks

### 1.1 — Database Schema: Profiles
1. Create Supabase migration: `profiles` table (id, role, display_name, avatar_url, cover_url, timestamps)
2. Create migration: `founder_profiles` table (startup_name, tagline, industry, funding_stage, target_raise, total_raised, phone_number, pitch_deck_url, demo_url, heat_score)
3. Create migration: `vc_profiles` table (fund_name, check_size_min/max, investment_thesis, portfolio_companies, location)
4. Add RLS policies: authenticated read all, update own only
5. Run `supabase gen types typescript` → `src/types/database.types.ts`

### 1.2 — Auth: Signup + Login
1. Create `src/components/auth/signup-form.tsx` — email + password form with Zod validation
2. Create `src/components/auth/login-form.tsx` — email + password form
3. Wire forms to Supabase Auth (`signUp`, `signInWithPassword`)
4. Handle auth errors with user-friendly messages
5. On successful auth → redirect to role selection (new users) or dashboard (returning users)

### 1.3 — Auth: Role Selection
1. Create `src/components/auth/role-selector.tsx` — two large cards: "I'm a Founder" / "I'm a VC"
2. On selection → insert row into `profiles` table with chosen role
3. Route to role-specific onboarding
4. If user already has a profile (returning) → skip to dashboard

### 1.4 — Auth: Session & Guards
1. Set up `onAuthStateChange` listener in `src/app.tsx` → update Zustand auth store
2. Create `src/components/auth/auth-guard.tsx` — wrapper that redirects to `/login` if not authenticated
3. Wrap all authenticated routes with auth guard
4. Test: close browser, reopen → user stays logged in
5. Add logout functionality (clears session, redirects to landing)

### 1.5 — Founder Onboarding Flow
1. Create `src/components/onboarding/founder-onboarding.tsx` — multi-step form with step indicator
2. Step 1: Startup name, industry (multi-select tags), funding stage (select)
3. Step 2: Profile photo upload, cover image upload, tagline/bio text
4. Step 3: Target raise amount (number input)
5. On complete → insert `founder_profiles` row, upload images to Supabase Storage → redirect to dashboard

### 1.6 — VC Onboarding Flow
1. Create `src/components/onboarding/vc-onboarding.tsx` — multi-step form
2. Step 1: Fund name, check size range (min/max inputs)
3. Step 2: Investment thesis (textarea), location (text input)
4. Step 3: Profile photo upload (optional)
5. On complete → insert `vc_profiles` row → redirect to dashboard

### 1.7 — Founder Profile Page (OnlyFans Creator Page Style)
1. Create `src/components/profile/profile-header.tsx` — mirrors OnlyFans creator profile layout:
   - **Full-width banner image** at top (gradient placeholder initially, user-uploadable later). Sized like OnlyFans: wide and cinematic
   - **Circular avatar overlapping the banner bottom-left** — sits at the boundary between banner and content, partially covering the banner's lower edge (like OnlyFans/Instagram profile pages)
   - **Stats row** displayed prominently below the name: "Portfolio: 12 | Fund: $50M | IRR: -42%" (satirical stats — for founders: "Raised: $0 | Burn Rate: Yes | Runway: Vibes")
   - **Big gold pill button**: primary CTA — **"Shoot Your Shot"** (for VCs viewing) or **"Subscribe"** styled like the OnlyFans subscribe button but in gold (`#d4a853`) with dark text
   - **Bio section**: satirical VC buzzwords, tagline, industry tags
2. Create `src/components/profile/profile-tabs.tsx` — tab navigation (🔥 Feed, 📊 Pitch Deck, 🗺️ BMC, 🎥 Demo, 💰 Shoot Your Shot)
3. Wire profile page route (`/profile/:id`) to fetch founder data from Supabase
4. Owner can edit: show edit controls when viewing own profile
5. Display "Total Raised" counter (starts at $0)

### 1.8 — VC Profile Page
1. Create `src/components/profile/vc-profile-card.tsx` — fund name, thesis, portfolio, location
2. Wire profile page route to detect role and render appropriate profile
3. Owner can edit their VC profile fields
4. Placeholder for "Sent Offers" tab (empty for now)

### 1.9 — Dashboard Shells
1. Create founder dashboard route: nav + placeholder global feed area + offers badge placeholder
2. Create VC dashboard route: nav + placeholder global feed area + sent offers tab placeholder
3. Route users to correct dashboard based on role after login
4. Wire navigation: Home, Explore, Offers/Sent Offers, Profile, Logout

---

## Completion Criteria
- New user can sign up → select role → complete onboarding → land on dashboard
- Returning user can log in → land on dashboard (session persisted)
- Founder profile shows all onboarding data correctly
- VC profile shows all onboarding data correctly
- Profile owner can edit their own profile
- Non-owners can view profiles but not edit
- Auth guard prevents unauthenticated access
- Navigation works between all pages
- RLS policies prevent unauthorized data access
