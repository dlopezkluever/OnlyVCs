# Phase 7 — Tentative: Expo Mobile App

## Goal
A native iOS + Android companion app that connects to the same Supabase backend as the web app, giving users a mobile-first experience. Feature parity with the core web flows (auth, feed, profiles, offers, explore). Think of it like Instagram's relationship between web and mobile — same data, native feel.

## Depends On
- Phases 1–5 completed (core web app is polished and functional)
- Phase 6 (Stretch Goals) is optional but nice-to-have before mobile

## Why Expo (React Native)
| Factor | Rationale |
|--------|-----------|
| Code reuse | Same language (TypeScript), same state library (Zustand), same validation (Zod), same Supabase SDK — roughly 40–60% logic reuse |
| Team knowledge | If you know React, you know React Native. No new language to learn |
| Cross-platform | Single codebase → iOS + Android + (web via Expo Web if desired) |
| Expo ecosystem | Managed workflow handles native builds, OTA updates, push notifications, camera, image picker without touching Xcode/Android Studio |
| Speed to ship | Fastest path from "working web app" to "working mobile app" for a React team |

---

## New Tech Stack (Mobile-Only)

These are additions to the existing stack. Everything in `tech-stack.md` that isn't browser/DOM-specific still applies (TypeScript, Zustand, Zod, Supabase JS, date-fns, Lucide).

### Core Framework

| Package | Version | Purpose |
|---------|---------|---------|
| `expo` | ~52.x | Managed React Native framework — build tooling, dev client, OTA updates |
| `react-native` | 0.76.x | Native UI runtime (bundled with Expo SDK) |
| `expo-router` | ~4.x | File-based routing for React Native (replaces React Router) |

**Why Expo Router over React Navigation?** Expo Router uses file-based routing (like Next.js) which maps cleanly to the web app's route structure. It's built on React Navigation under the hood but with less boilerplate.

### Navigation & Routing

| Package | Purpose |
|---------|---------|
| `expo-router` | File-based routing — screens map to files in `app/` directory |
| `@react-navigation/native` | Peer dependency for Expo Router |
| `@react-navigation/bottom-tabs` | Native bottom tab bar (Home, Explore, Offers, Profile) |
| `react-native-screens` | Native screen optimizations |
| `react-native-safe-area-context` | Safe area insets for notch/island devices |

### Styling

| Package | Purpose |
|---------|---------|
| `nativewind` v4 | Tailwind CSS for React Native — use the same utility class names |
| `tailwindcss` | NativeWind v4 compiles Tailwind → RN StyleSheets at build time |
| `react-native-reanimated` | High-performance native animations (replaces Framer Motion) |
| `react-native-gesture-handler` | Native gesture recognition (swipe, pan, pinch) |

**Why NativeWind?** It lets you reuse the same Tailwind class names and mental model from the web app. `className="bg-surface text-text-primary rounded-xl p-4"` works in both apps. Custom theme tokens from `app.css` translate to NativeWind config.

**Why Reanimated instead of Framer Motion?** Framer Motion targets the DOM. Reanimated runs animations on the native UI thread at 60/120fps. It's the standard for React Native animation.

### Media & Native Features

| Package | Purpose |
|---------|---------|
| `expo-image` | Fast, cached image loading (replaces `<img>`) |
| `expo-image-picker` | Camera + gallery access for avatar/cover/post uploads |
| `expo-file-system` | File handling for uploads to Supabase Storage |
| `expo-secure-store` | Encrypted storage for auth tokens (replaces localStorage) |
| `expo-notifications` | Push notifications (new offers, reactions, comments) |
| `expo-haptics` | Haptic feedback on reactions, slider, offer actions |
| `expo-linking` | Deep linking support (`onlyvcs://profile/123`) |
| `expo-video` | Native video playback for demo embeds (replaces react-player) |
| `expo-camera` | Direct camera capture for posts (optional) |
| `expo-splash-screen` | Branded splash screen on app launch |

### Supabase Integration

The **same `@supabase/supabase-js`** package works in React Native. The only change is the storage adapter:

```ts
import { createClient } from '@supabase/supabase-js'
import * as SecureStore from 'expo-secure-store'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: {
      getItem: (key) => SecureStore.getItemAsync(key),
      setItem: (key, value) => SecureStore.setItemAsync(key, value),
      removeItem: (key) => SecureStore.deleteItemAsync(key),
    },
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // no URL-based auth in native apps
  },
})
```

This replaces the browser's `localStorage` with encrypted native storage. Everything else — queries, RLS, Realtime subscriptions, Storage uploads — works identically.

---

## Project Structure (Mobile App)

The mobile app lives in a **separate directory** at the repo root, alongside the web `src/`:

```
onlyvcs/
├── src/                          # Web app (existing, unchanged)
├── mobile/                       # Expo mobile app (new)
│   ├── app/                      # Expo Router file-based routes
│   │   ├── _layout.tsx           # Root layout (auth provider, theme)
│   │   ├── index.tsx             # Landing / splash redirect
│   │   ├── (auth)/               # Auth route group (no tabs)
│   │   │   ├── _layout.tsx       # Auth layout (no bottom nav)
│   │   │   ├── login.tsx
│   │   │   ├── signup.tsx
│   │   │   ├── role-select.tsx
│   │   │   └── onboarding/
│   │   │       ├── founder.tsx
│   │   │       └── vc.tsx
│   │   └── (tabs)/               # Main app with bottom tab nav
│   │       ├── _layout.tsx       # Tab bar layout
│   │       ├── index.tsx         # Home / Feed (default tab)
│   │       ├── explore.tsx       # Discover founders
│   │       ├── offers.tsx        # Offers inbox / sent
│   │       └── profile.tsx       # Own profile
│   │
│   ├── components/               # Mobile-specific components
│   │   ├── ui/                   # RN equivalents of shadcn primitives
│   │   ├── auth/
│   │   ├── feed/
│   │   ├── profile/
│   │   ├── offers/
│   │   └── explore/
│   │
│   ├── lib/                      # Shared logic (can import from shared/)
│   │   └── supabase.ts           # Mobile Supabase client (SecureStore)
│   │
│   ├── stores/                   # Can re-export from shared/ or copy
│   ├── assets/                   # App icon, splash, static images
│   ├── app.json                  # Expo config (app name, icons, splash)
│   ├── babel.config.js           # Babel config for NativeWind
│   ├── metro.config.js           # Metro bundler config
│   ├── nativewind-env.d.ts       # NativeWind TypeScript declarations
│   ├── tailwind.config.ts        # NativeWind Tailwind config (mirrors web theme)
│   ├── tsconfig.json             # Mobile-specific TS config
│   ├── package.json              # Mobile dependencies
│   └── eas.json                  # EAS Build config (for app store builds)
│
├── shared/                       # Code shared between web and mobile (new)
│   ├── types/                    # database.types.ts, common.types.ts
│   ├── stores/                   # Zustand stores (auth-store, ui-store)
│   ├── validations/              # Zod schemas
│   └── constants.ts              # App constants, slider labels, etc.
│
├── supabase/                     # Unchanged — same backend
└── _docs/
```

### What Gets Shared vs Rebuilt

| Layer | Shared (from `shared/`) | Rebuilt (in `mobile/`) |
|-------|------------------------|----------------------|
| Types | `database.types.ts`, `common.types.ts` | — |
| Zustand stores | `auth-store.ts`, `ui-store.ts` | Storage adapter swap |
| Zod schemas | All validation schemas | — |
| Constants | `constants.ts` | — |
| Supabase queries | Query logic in hooks | Hooks re-implemented with RN patterns |
| UI components | — | All rebuilt with RN primitives (`View`, `Text`, `Pressable`) |
| Navigation | — | Expo Router (file-based) replaces React Router |
| Animations | — | Reanimated replaces Framer Motion |
| Styling | Theme tokens (colors, spacing) | NativeWind config mirrors web Tailwind |
| Image handling | — | `expo-image` replaces `<img>` |
| Auth flow | Same Supabase Auth calls | `SecureStore` replaces `localStorage` |

---

## Features & Tasks

### 7.1 — Project Setup & Configuration

1. Initialize Expo project in `mobile/` with `npx create-expo-app`
2. Install and configure NativeWind v4 with Tailwind config mirroring web theme (gold, rose, dark palette)
3. Install Expo Router and set up file-based routing structure
4. Set up the `shared/` directory — extract types, stores, constants, and Zod schemas from `src/`
5. Update web app imports to reference `shared/` (or use TypeScript path aliases)
6. Configure Supabase client with `expo-secure-store` auth adapter
7. Set up EAS Build for development builds (`eas.json`)
8. Configure app icon, splash screen, and app name in `app.json`
9. Verify Supabase connectivity — mobile app can query the same database

### 7.2 — Auth: Login, Signup, Role Selection

1. Create `(auth)/_layout.tsx` — auth flow layout with no tab bar, dark background
2. Create `(auth)/login.tsx` — email/password form, reuse Zod schema from shared
3. Create `(auth)/signup.tsx` — email/password + confirm, same validation
4. Create `(auth)/role-select.tsx` — two large pressable cards (Founder/VC), same logic as web
5. Wire Supabase Auth calls (`signUp`, `signInWithPassword`, `signOut`)
6. Session persistence: SecureStore keeps user logged in across app restarts
7. Auth state listener in root `_layout.tsx` — mirrors web `app.tsx` logic
8. Redirect logic: returning user → tabs, new user → role-select → onboarding

### 7.3 — Onboarding (Founder + VC)

1. Create `(auth)/onboarding/founder.tsx` — multi-step form with horizontal step indicator
2. Step 1: startup name, industry (tag selector), funding stage (picker)
3. Step 2: avatar upload via `expo-image-picker`, tagline input
4. Step 3: target raise amount (numeric input)
5. Create `(auth)/onboarding/vc.tsx` — multi-step form
6. Step 1: fund name, check size range
7. Step 2: investment thesis, location
8. Step 3: optional avatar upload
9. On complete → insert profile rows → navigate to tabs

### 7.4 — Tab Navigation & Layout

1. Create `(tabs)/_layout.tsx` — bottom tab bar with icons (Home, Explore, Offers, Profile)
2. Style tab bar: dark background (`#0a0a0a`), gold active icon, muted inactive
3. Add haptic feedback on tab press (`expo-haptics`)
4. Auth guard: redirect to `(auth)/login` if not authenticated
5. Safe area handling for iOS notch/Dynamic Island and Android navigation bar

### 7.5 — Feed (Home Tab)

1. Create `(tabs)/index.tsx` — scrollable feed using `FlatList` (virtualized for performance)
2. Build `PostCard` component — avatar, name, content, media, reaction bar
3. Image posts: display with `expo-image` (cached, progressive loading)
4. Video posts: inline playback with `expo-video`
5. Reaction bar: three buttons (💸 🚀 👀) with haptic feedback on press
6. Pull-to-refresh to reload feed
7. Empty state with satirical copy
8. Stories bar at top (if Phase 6 Stretch Goal 6 was built for web)

### 7.6 — Profiles

1. Create profile screen with parallax scroll header (cover image collapses on scroll)
2. Avatar, display name, tagline, stats row (Total Raised / Heat Score)
3. Tab sections for founder profiles (Feed, Pitch Deck, BMC, Demo, Shoot Your Shot)
4. VC profile card: fund name, thesis, portfolio, check size range
5. Edit mode for own profile (inline editing, image re-upload)
6. Navigate to profile from feed cards, explore cards, offer cards

### 7.7 — Offers System

1. Founder inbox: list of received offers with status badges, sorted by date
2. VC sent offers: list of sent offers with live status
3. Offer detail screen: full offer breakdown (amount, deal type, meeting slots, note)
4. Accept/Decline buttons for founders with confirmation dialog and haptic feedback
5. "Shoot Your Shot" wizard: multi-step flow (amount slider → deal type → meeting → review)
6. Investment slider: native slider component with satirical labels at breakpoints
7. Supabase Realtime subscription for live offer status updates (same as web)

### 7.8 — Explore / Discovery

1. Create `(tabs)/explore.tsx` — grid of founder cards (2 columns)
2. Filter bar: industry, funding stage, sort (Heat Score / Newest)
3. Founder card: avatar, name, tagline, Heat Score, industry badges
4. Tap card → navigate to founder profile
5. Search input with debounced Supabase query
6. Pull-to-refresh

### 7.9 — Push Notifications

1. Register for push notifications with `expo-notifications` on first launch
2. Store Expo push token in a new `push_tokens` table in Supabase
3. Supabase Edge Function: on new offer insert → send push to founder's device
4. Supabase Edge Function: on offer status change → send push to VC's device
5. Notification types: new offer, offer accepted/declined, new reaction, new comment
6. Tap notification → deep link to relevant screen (offer detail, profile, post)
7. Badge count on Offers tab for unread offers

### 7.10 — Mobile-Specific Polish

1. Haptic feedback on all interactive elements (reactions, slider drag, offer actions, tab switches)
2. Native share: share founder profile link or post via iOS/Android share sheet (`expo-sharing`)
3. Keyboard-aware scroll views on all form screens
4. Skeleton loading states (shimmer placeholders while data loads)
5. Offline handling: show cached data when offline, queue actions for retry
6. App icon and splash screen with OnlyVCs branding (gold on dark)
7. Smooth screen transitions (shared element transitions for profile cards → profile page)
8. Swipe gestures: swipe back to go back (iOS native), swipe to dismiss modals

---

## Database Changes

### New Table: `push_tokens`

```sql
create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expo_push_token text not null,
  platform text not null check (platform in ('ios', 'android')),
  created_at timestamptz not null default now(),
  unique (user_id, expo_push_token)
);

alter table public.push_tokens enable row level security;

create policy "Users can manage their own push tokens"
  on public.push_tokens for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

### New Edge Function: `send-push-notification`

A Supabase Edge Function triggered by database webhooks that sends push notifications via the Expo Push API (`https://exp.host/--/api/v2/push/send`).

No other database changes are needed — the mobile app reads and writes to the **exact same tables** as the web app.

---

## Key Differences from Web App

| Aspect | Web | Mobile |
|--------|-----|--------|
| Routing | React Router (URL-based) | Expo Router (file-based, stack + tabs) |
| Styling | Tailwind CSS (browser CSS) | NativeWind (compiles to RN StyleSheets) |
| Animations | Framer Motion (DOM) | Reanimated (native thread) |
| Images | `<img>` tag | `expo-image` (native caching) |
| Video | `react-player` (iframe embeds) | `expo-video` (native player) |
| Auth storage | `localStorage` | `expo-secure-store` (encrypted) |
| Notifications | None (web app only) | Push notifications via Expo |
| Gestures | CSS hover, click | Native swipe, pan, press with haptics |
| Lists | `div` + CSS scroll | `FlatList` / `FlashList` (virtualized) |
| Navigation | URL bar + links | Stack navigation + bottom tabs |
| Forms | HTML `<form>` + `<input>` | `TextInput` + `Pressable` |

---

## Build & Deployment

| Environment | Tool | Notes |
|-------------|------|-------|
| Local dev | `npx expo start` | Runs on Expo Go or dev client on physical device / simulator |
| Dev builds | EAS Build (`eas build --profile development`) | Creates installable dev client APK/IPA |
| Preview | EAS Build (`eas build --profile preview`) | Internal distribution for testing |
| Production | EAS Build (`eas build --profile production`) | App Store / Google Play ready builds |
| OTA updates | EAS Update (`eas update`) | Push JS bundle updates without app store review |
| App Store | EAS Submit (`eas submit`) | Automates App Store Connect / Google Play Console upload |

### Environment Variables

Mobile uses the same Supabase credentials. Store them in:
- **Development**: `mobile/.env.local` (gitignored)
- **EAS Build**: EAS Secrets (`eas secret:create`) — injected at build time

---

## Limitations & Pitfalls

- **No Tailwind CSS in RN**: NativeWind bridges the gap but not all CSS properties exist in RN. Shadows, gradients, and complex layouts may need workarounds (`react-native-linear-gradient`, `react-native-shadow-2`)
- **No `<a>` tags / URLs**: Navigation is stack-based, not URL-based. Deep linking requires explicit configuration in `app.json`
- **App Store review**: Apple and Google review apps before publishing. Budget 1–3 days for initial review. Satirical content must comply with content guidelines (PG-13, no real financial transactions)
- **Bundle size**: React Native apps are larger than web bundles (~15–30MB). Optimize images and use Hermes engine (default in Expo SDK 52+)
- **Expo Go limitations**: Some native modules (push notifications, secure store) require a custom dev client — can't test everything in Expo Go
- **iOS simulator vs real device**: Push notifications, haptics, and camera only work on real devices — test on physical hardware
- **Offline**: Unlike the web app, users expect mobile apps to handle spotty connectivity gracefully. Plan for optimistic updates and cached data

---

## Estimated Effort

| Task | Complexity | Effort |
|------|-----------|--------|
| 7.1 Project setup | Low | 1 day |
| 7.2 Auth flows | Low (logic reuse) | 1–2 days |
| 7.3 Onboarding | Medium | 1–2 days |
| 7.4 Tab navigation | Low | 0.5 days |
| 7.5 Feed | Medium | 2–3 days |
| 7.6 Profiles | Medium | 2–3 days |
| 7.7 Offers system | High | 3–4 days |
| 7.8 Explore | Medium | 1–2 days |
| 7.9 Push notifications | Medium | 1–2 days |
| 7.10 Polish | Medium | 2–3 days |
| **Total** | | **~2–3 weeks** |

---

## Completion Criteria
- App installs and runs on iOS and Android (physical devices)
- User can sign up, select role, complete onboarding, and land on feed
- Feed displays same posts as web app (shared database)
- Founder and VC profiles render correctly with all data
- Offer flow works end-to-end (VC sends → Founder receives → accept/decline)
- Push notifications fire for new offers and status changes
- Session persists across app kills and device restarts
- Bottom tab navigation works between all main screens
- Pull-to-refresh works on all list screens
- App icon, splash screen, and dark theme match OnlyVCs brand
- Performance: feed scrolls at 60fps, no jank on transitions
