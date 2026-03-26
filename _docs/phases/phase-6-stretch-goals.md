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

## Priority Order
1. **Geolocation** — highest impact, most memorable for judges
2. **Quick Pitches** — strong "get it" factor, Grindr parody is perfect for the concept
3. **Leaderboard** — simple to build, adds gamification
4. **AI Captions** — impressive tech demo, crowd-pleaser
5. **Hot or Not** — fun but lowest priority
