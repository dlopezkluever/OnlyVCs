# Phase 6 — Stretch Goals

## Goal
Nice-to-have features that take OnlyVCs from a polished MVP to something truly memorable. These are implemented only after the core product is solid and time permits.

## Depends On
- Phase 5 (Polish) completed — the core app is polished and fully functional

---

## Stretch Goal 1: Geolocation — "Hot Daddy VCs / Desperate Founders in Your Area"

### Concept
A location-based discovery feature parodying dating app proximity features. Shows founders and VCs near the user's location. "3 VCs with deep pockets within 5 miles of you 👀"

### Tasks
1. Add `latitude` and `longitude` columns to `profiles` table
2. Request browser geolocation permission (with satirical prompt: "Let us find the money near you 📍")
3. Use PostGIS extension in Supabase for spatial queries (`earth_distance` or `ST_DWithin`)
4. Create "Nearby" tab or section on the Explore page
5. Display distance on founder/VC cards: "2.3 miles away" with a winking emoji

### Considerations
- Geolocation is opt-in — never required
- Fallback: location text from profile (city-level, not GPS)
- Privacy: never show exact location, only approximate distance
- Could be a toggle: "Show me hot deals nearby" vs standard explore grid

---
### 2.3b — Content Blur / Paywall Effect (OnlyFans Signature)
1. Certain premium posts (pitch decks, term sheets, cap tables) display with `backdrop-filter: blur(20px)` and a gold-tinted semi-transparent overlay
2. Centered CTA overlay on blurred content: **"You've gotta invest to see the goods — Subscribe to see deal terms — $99/mo"** with a gold pill button
3. Non-subscribers see the blurred teaser; subscribers (or post owner) see full content
4. Blur intensity and gold tint create a "forbidden fruit" curiosity effect — this is THE core satirical visual gag that makes the OnlyFans parody click immediately
5. Implement as a `<PaywallOverlay>` component wrapping the content area of qualifying posts

---

## Stretch Goal 2: Quick Pitches — Rapid-Fire Founder Swipe Mode

### Concept
A Grindr/Tinder-inspired swipe mode where VCs can rapidly browse founder cards and express interest with a swipe. "Quick Pitches" — get matched fast. Swipe right = interested, swipe left = pass.

### Tasks
1. Create a new route: `/quick-pitches`
2. Build a swipeable card stack component (one founder at a time, full-screen card)
3. Swipe right → auto-create a lightweight "interest" record (lighter than a full offer)
4. Swipe left → skip, show next founder
5. If both sides express interest (founder can opt-in to "Quick Pitch" pool) → match notification, prompt VC to "Shoot Your Shot" with a full offer

### Considerations
- This is lighter than the full offer flow — think "express interest" not "submit term sheet"
- Founders must opt-in to appear in Quick Pitches pool
- Card shows: photo, startup name, tagline, funding stage, Heat Score
- Fun animation: card flies off screen on swipe with a 💸 or 👀 effect
- Match screen: confetti + "It's a match! Now shoot your shot 💰"

---

## Stretch Goal 3: AI Thirst-Trap Caption Generator

### Concept
An AI-powered tool that generates satirical, startup-themed captions for founder posts. "Make your Series A sound irresistible."

### Tasks
1. Add a "Generate Caption ✨" button in the post creation flow
2. Send context (startup name, industry, funding stage) to an AI API
3. Return 3 caption options, each progressively more "thirsty" in startup-satire tone
4. Founder picks one or edits before posting
5. Style as a premium feature with sparkle animation

### Considerations
- Could use Claude API or similar LLM
- Prompt engineering: "Generate a satirical, PG-13 caption for a startup founder's post on a platform that parodies OnlyFans. The founder's startup is in {industry} at {stage}. Make it sound like a thirst trap but about business metrics."
- Rate limit to prevent abuse
- Keep it fun — this is a demo feature, not a production AI pipeline

---

## Stretch Goal 4: Leaderboard — "Top Funded Founders"

### Concept
A public leaderboard showing founders ranked by Total Raised (sum of accepted offers). Gamification meets satire.

### Tasks
1. Create `/leaderboard` route
2. Query founders sorted by `total_raised` descending
3. Display as a ranked list: position, avatar, name, total raised, 🦄 badge if applicable
4. Top 3 get special styling (gold, silver, bronze podium effect)
5. Satirical header: "The Hottest Founders on Sand Hill Road 🔥"

---

## Stretch Goal 5: "Hot or Not" Explore Mode

### Concept
Binary choice explore: two founder cards side by side, user picks which is "hotter" (more investable). Contributes to Heat Score. Pure entertainment.

### Tasks
1. Create a modal or dedicated route for "Hot or Not" mode
2. Show two random founder cards side by side
3. User clicks one → winner gets +1 Heat Score, show next pair
4. Track total votes to prevent gaming (one vote per pair per user)
5. Fun animations: winner card glows, loser fades, new pair slides in

---

## Stretch Goal 6: "Hot Deals" Stories Bar — Instagram-Style Active Rounds

### Concept
A horizontal scrollable row of circular avatars at the top of the feed, directly inspired by Instagram's Stories bar and Patreon's creator bar. Each circle represents a founder with an active funding round, "hot" pitch, or trending content. This single element instantly makes the app feel like a real social platform.

### Visual Design
- **Circular avatars** in a horizontally scrollable row, positioned at the very top of the dashboard feed (above all post cards)
- **Gold-to-rose gradient ring** around each avatar (mirroring Instagram's rainbow story ring, but using OnlyVCs brand gradient: `#d4a853` → `#e8567f`)
- **Labels underneath each avatar**: contextual funding labels like "Series A", "Pre-seed", "Unicorn Alert", "Closing Soon", "Hot Round 🔥", "New Pitch"
- First item in the row: a special "All Founders" composite avatar (like Patreon's "All creators" pill) linking to the Explore page
- Unwatched/new stories have the bright gradient ring; already-viewed ones have a dimmed/gray ring
- Tapping an avatar could open a full-screen "pitch story" overlay (vertical slides of key startup info) or navigate directly to the founder's profile

### Tasks
1. Create `src/components/feed/stories-bar.tsx` — horizontal scrollable container with CSS `overflow-x: auto` and snap scrolling
2. Create `src/components/feed/story-avatar.tsx` — circular avatar with gradient ring border (conic-gradient or SVG ring), label below, and seen/unseen state
3. Query founders with active funding rounds, recent posts, or high Heat Score to populate the bar
4. "All Founders" first item: composite avatar group or app icon, links to `/explore`
5. Gradient ring uses brand tokens: `--color-gold` to `--color-rose` (matching `--gradient-slider`)
6. Dimmed state for already-viewed: ring changes to `--color-border` gray
7. Smooth horizontal scroll with momentum; hide scrollbar (CSS `scrollbar-width: none`)
8. Mobile: full-width, edge-to-edge scrolling; Desktop: contained within feed column width
9. Optional future enhancement: tapping opens a full-screen "pitch story" overlay (vertical swipeable slides showing startup name, tagline, key metric, CTA to view full profile)

### Considerations
- This is one of the highest-impact visual elements — it immediately signals "social app" to users
- Keep the bar lightweight: avatars + labels only, no heavy data fetching
- The gradient ring is the brand signature moment — it should feel premium, not garish
- Founders could "promote" their story spot by having active rounds or high engagement
- Consider animating new stories in: subtle scale-up entrance

---

## Priority Order
1. **Stories Bar ("Hot Deals")** — highest visual impact, instantly makes app feel social, relatively simple to build
2. **Geolocation** — most memorable for judges
3. **Quick Pitches** — strong "get it" factor, Grindr parody is perfect for the concept
4. **Leaderboard** — simple to build, adds gamification
5. **AI Captions** — impressive tech demo, crowd-pleaser
6. **Hot or Not** — fun but lowest priority
