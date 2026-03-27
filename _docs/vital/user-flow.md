# OnlyVCs — User Flow

## Overview

This document maps the user journey through every segment of OnlyVCs, accounting for the dual-role system (Founder vs VC) and how each feature connects to the next. It serves as a guide for building project architecture and UI elements.

---

## 1. Entry Point — Landing Page

### First-Time Visitor
1. User arrives at landing page
2. Sees dark, sensual hero section with satirical tagline and app description
3. Two prominent CTAs: **"Sign Up"** and **"Log In"**
4. Scrollable preview of trending founder cards (public, no auth required) to hook interest

### Returning User
1. User arrives at landing page
2. If session is active → auto-redirect to role-specific dashboard
3. If session expired → "Log In" flow

---

## 2. Authentication

### Sign Up Flow
1. User clicks "Sign Up"
2. Email + password form (standard fields)
3. **Role Selection Screen**: two large, styled cards
   - 🎤 **"I'm a Founder"** — "Show the world your startup. Seduce investors."
   - 💰 **"I'm a VC"** — "Find the hottest startups. Shoot your shot."
4. User selects role → routed to role-specific onboarding
5. Account created + session started

### Log In Flow
1. User clicks "Log In"
2. Email + password form
3. On success → redirect to role-specific dashboard
4. On failure → error message, retry

### Session Persistence
- User stays logged in across browser sessions until explicit logout
- Session token stored securely (Supabase auth handles this)

---

## 3. Onboarding

### Founder Onboarding
After role selection, founder completes a multi-step form:
1. **Startup Info**: startup name, industry (tags/select), funding stage (Pre-Seed / Seed / Series A / Series B+)
2. **Profile Setup**: profile photo upload, cover image upload, tagline/bio text
3. **Raise Target**: target raise amount (this sets the slider bounds for VCs on the "Shoot Your Shot" tab)
4. **Confirmation**: preview of profile card → "Let's Go" CTA
5. → Redirect to **Founder Dashboard**

### VC Onboarding
After role selection, VC completes a multi-step form:
1. **Fund Info**: fund name, check size range (min–max)
2. **Investment Thesis**: free-text field displayed as personal "interests" on profile
3. **Location**: city / location field
4. **Confirmation**: preview of profile card → "Start Scouting" CTA
5. → Redirect to **VC Dashboard**

---

## 4. Founder Dashboard (Home)

The founder's home screen after login/onboarding.

### Layout
- **Left Sidebar (desktop)**: OnlyVCs logo at top, vertically stacked icon navigation — Home (active), Explore, Create (+), Offers (with unread badge count), Profile. User avatar at bottom. Instagram-style layout.
- **Bottom Tab Bar (mobile)**: Same 5 items as sidebar — Home, Explore, Create (+), Offers, Profile. Fixed at screen bottom.
- **Main Content**: Global feed of all founder posts (chronological or algorithmic), single-column centered (~600px)
- **Floating Action / Create (+)**: Quick-post button in nav (sidebar or bottom bar)

### Feed Post Cards (Instagram-meets-OnlyFans)
Each post in the feed follows this structure:
- **Post header**: circular avatar + founder name + timestamp ("2h ago") + three-dot menu
- **Full-width content area**: image/video takes full card width. Most posts are "thirst-trap" style photo/video content (PG-13 — dramatically lit founder shots, skyline power poses, etc.) with occasional pitch content mixed in
- **Action bar**: icons for Invest (briefcase), Pass (hand wave), Save (bookmark), Share
- **Engagement line**: "23 VCs are interested"
- **Caption**: founder name bold + caption text + "...more" truncation
- **Premium/paywalled posts**: content behind blur(20px) with gold tint overlay and CTA: "You've gotta pay to see the goods — Subscribe to see deal terms — $99/mo"

### Actions Available
| Action | Destination |
|---|---|
| Scroll feed | Stay on dashboard, interact with posts |
| React to a post (💸 🚀 👀) | Inline reaction on feed |
| Comment on a post | Threaded comment expands inline |
| Tap Create (+) in nav | Post creation modal/page |
| Tap Offers nav item | Offers Inbox page |
| Tap Explore nav item | Discovery / "Deal Flow" page |
| Tap own profile | Founder Profile page |

### Post Creation (Quick Post)
1. User taps quick-post button
2. Modal/page opens: choose content type (image, video, or text)
3. Upload media / write text + optional caption
4. Submit → post appears on global feed AND founder's own 🔥 Feed tab
5. Return to dashboard

---

## 5. VC Dashboard (Home)

The VC's home screen after login/onboarding.

### Layout
- **Left Sidebar (desktop)**: OnlyVCs logo at top, vertically stacked icon navigation — Home (active), Explore, Create (+, hidden for VCs), Sent Offers, Profile. Same Instagram-style layout as Founder Dashboard.
- **Bottom Tab Bar (mobile)**: Same items, fixed at screen bottom.
- **Main Content**: Global feed of all founder posts (same feed as founders see), single-column centered (~600px)
- **Secondary Tab**: Sent Offers tab — log of all offers with status (Pending / Accepted / Declined)

### Actions Available
| Action | Destination |
|---|---|
| Scroll feed | Stay on dashboard, interact with posts |
| React to a post (💸 🚀 👀) | Inline reaction on feed |
| Comment on a post | Threaded comment expands inline |
| Tap a founder's name/avatar in feed | That founder's Profile page |
| Tap Explore nav item | Discovery / "Deal Flow" page |
| Tap Sent Offers nav/tab | Sent Offers list |
| Tap own profile | VC Profile page |

### Notifications
- VC receives notifications for new posts from founders they've previously engaged with (reacted/commented/sent offer)
- Notification badge appears on Home nav item or as a toast

---

## 6. Founder Profile

Accessible by: the founder themselves (edit mode) OR any other user (view mode).

### Profile Header (OnlyFans Creator Page Style)
- **Full-width banner image** at top (gradient placeholder, user-uploadable). Wide and cinematic.
- **Circular avatar overlapping the banner bottom-left** — partially covers the banner's lower edge, like OnlyFans/Instagram creator profiles
- Founder name, tagline / bio
- Startup name, funding stage, industry tags
- **Stats row**: "Raised: $0 | Burn Rate: Yes | Runway: Vibes" (satirical)
- **"Total Raised" counter** — sum of all accepted VC offer amounts
- **Big gold pill CTA button**: "Shoot Your Shot" (for VCs viewing) or "Edit Profile" (for owner)

### Profile Tabs

#### 🔥 Feed (Primary Tab)
- Founder's own posts (images, videos, text updates)
- Same post interaction as global feed (reactions, comments)
- This is the default tab when visiting a founder's profile

#### 📊 Pitch Deck
- External URL input (Notion, Docsend, Google Slides, etc.)
- Rendered as a styled link preview card with thumbnail
- Click → opens external URL in new tab

#### 🗺️ BMC (Business Model Canvas)
- Structured form fields: Problem, Solution, Key Partners, Key Activities, Value Propositions, Customer Relationships, Customer Segments, Channels, Revenue Streams, Cost Structure
- Displayed as a styled canvas/grid layout
- Editable by the founder; read-only for visitors

#### 🎥 Product Demo
- YouTube or Loom embed (paste URL → auto-embed)
- Fallback: external link card if embed isn't supported
- Optional description text

#### 💰 Shoot Your Shot (VC-only interaction)
- **Only visible/interactive for VC users** viewing a founder's profile
- For the founder themselves, this tab shows a message like "This is where VCs make their move 😏" or a summary of received offers
- Full "Shoot Your Shot" offer flow (see Section 8)

---

## 7. VC Profile

Accessible by: the VC themselves (edit mode) OR any other user (view mode).

### Profile Content
- Profile photo
- Fund name
- Listed portfolio companies (text list or tags)
- Investment thesis displayed as personal "interests"
- Check size range
- Location

### Sent Offers Tab
- All offers sent by this VC
- Status indicators: Pending (amber), Accepted (green), Declined (grey)
- Clicking an offer shows full offer detail
- Accepted offers prominently display the founder's phone number

---

## 8. "Shoot Your Shot" — Offer Submission Flow

This is the core interaction loop between VC and Founder. Lives on the 💰 tab of every founder's profile. Only VCs can initiate.

### Step 1 — Investment Amount
1. VC sees a styled slider bounded by the founder's target raise amount
2. Slider has escalating satirical labels:
   - `$10K` — "Just curious 👀"
   - `$100K` — "You have my attention 💸"
   - `$500K` — "I can't stop thinking about your TAM"
   - `$1M+` — "Just take my Sand Hill Road parking spot"
3. Manual override: "go further..." discreet input field for custom amounts
4. → Next

### Step 2 — Deal Structure
1. VC selects one deal type from styled tiles:
   - **Equity** (standard %) → equity % field
   - **Cash-for-equity hybrid** → equity % + cash amount fields
   - **Royalty/revenue share** → repayment cap + revenue share % fields
   - **Contingent/milestone-based** → milestone description + trigger condition fields
   - **SAFE note** → valuation cap + discount rate fields
   - **Convertible note** → valuation cap + discount rate fields
2. Relevant fields animate in based on selection
3. → Next

### Step 3 — Meeting Proposal
1. Up to 3 proposed date/time slots via date+time pickers
2. Location free-text field (restaurant, bar, coffee shop, etc.)
3. Optional personal note — "the DM slide" (free text, satirical tone encouraged)
4. → Next

### Step 4 — Review & Submit
1. Summary card showing: amount, deal type + terms, proposed times, location, personal note
2. CTA: **"Send the Term Sheet 💌"**
3. On submit → funny confirmation: "Offer sent. Try not to refresh every 30 seconds. 👀"
4. Offer appears in:
   - Founder's Offers Inbox (as Pending)
   - VC's Sent Offers tab (as Pending)
5. → VC returned to founder's profile or their dashboard

---

## 9. Offers Inbox (Founder Side)

Dedicated page accessible from the nav bar. Badge count shows unread/pending offers.

### Inbox Layout
- Three sections/filters: **Pending**, **Accepted**, **Declined**
- Each offer displayed as a card:
  - VC profile photo, name, fund name
  - Offer amount
  - Deal type
  - Proposed meeting times + location
  - Status badge

### Offer Detail View (click into a card)
- **VC Profile Summary**: name, fund, thesis, check size range
- **Full Deal Terms**: amount, deal type, all deal-specific fields
- **Meeting Proposal**: all 3 proposed time slots, location
- **Personal Note**: the "DM slide" text
- **Action Buttons**:
  - ✅ **Accept** — gold/green glow: "They're interested 💸"
  - ❌ **Decline** — muted, minimal: easy dismiss

### On Accept
1. Founder's phone number is shared with the VC in-app
2. Offer status → **Accepted** on both sides
3. VC sees accepted confirmation with founder's contact info in their Sent Offers
4. Offer amount added to founder's "Total Raised" counter
5. Offer moves to Accepted section of inbox

### On Decline
1. Offer removed from founder's active inbox (or moved to Declined archive)
2. VC's Sent Offers tab updates status to **Declined** (greyed out)
3. No contact info shared

---

## 10. Sent Offers (VC Side)

Accessible from VC Dashboard tab or nav item.

### Layout
- List of all offers with live status:
  - **Pending** — amber indicator, waiting for founder response
  - **Accepted** — green indicator, founder's phone number displayed prominently
  - **Declined** — greyed out card
- Click any offer → detail view with full terms sent
- Realtime status updates (Supabase Realtime) — no refresh needed

---

## 11. Discovery / Explore — "Deal Flow"

Accessible from nav for both Founders and VCs.

### Layout
- **Trending / Featured Section** at top: highlighted founder cards (high Heat Score)
- **Grid of Founder Profile Cards** below
- Each card shows: profile photo, startup name, tagline, funding stage, industry, Heat Score indicator

### Filters & Sorting
- **Industry**: dropdown or tag filter
- **Funding Stage**: Pre-Seed / Seed / Series A / Series B+
- **Heat Score**: engagement + offer activity as a traction proxy (sort high→low)
- **🦄 Unicorn Badge**: founders with very high Heat Score get a verified-style badge

### Actions
| Action | Destination |
|---|---|
| Click a founder card | That founder's Profile page |
| Apply filters | Filtered grid view |
| Toggle sort | Re-ordered grid |

---

## 12. Navigation Map — Connection Between Features

**Navigation structure:**
- Desktop: fixed left sidebar (Instagram-style vertical icon stack)
- Mobile: fixed bottom tab bar
- Items: Home, Explore, Create (+), Offers/Sent Offers, Profile

```
Landing Page
├── Sign Up → Role Selection → Onboarding → Dashboard
└── Log In → Dashboard

Founder Dashboard (Home)
├── Global Feed (view, react, comment) — Instagram-style post cards
│   ├── Thirst-trap photo/video posts (most content)
│   └── Paywalled pitch content (blurred with gold CTA overlay)
├── Sidebar/Tab: Create (+) → Post Creation → Feed
├── Sidebar/Tab: Explore → Discovery Page
├── Sidebar/Tab: Offers (badge) → Offers Inbox
│   └── Offer Detail → Accept / Decline
└── Sidebar/Tab: Profile → Founder Profile (edit mode)
    ├── 🔥 Feed tab
    ├── 📊 Pitch Deck tab
    ├── 🗺️ BMC tab
    ├── 🎥 Product Demo tab
    └── 💰 Shoot Your Shot tab (view-only for founder)

VC Dashboard (Home)
├── Global Feed (view, react, comment) — same post cards
├── Feed → Tap founder → Founder Profile (view mode)
│   └── 💰 Shoot Your Shot tab → Offer Flow (4 steps) → Submit
├── Sidebar/Tab: Explore → Discovery Page → Founder Profile
├── Sidebar/Tab: Sent Offers → Sent Offers List
│   └── Offer Detail (status tracking)
└── Sidebar/Tab: Profile → VC Profile (edit mode)
```

---

## 13. Key User Flow Principles

1. **Two clicks to core action**: VCs should reach "Shoot Your Shot" within 2 taps from any screen (feed → founder profile → 💰 tab)
2. **Offer status is always visible**: Founders see badge count in nav; VCs see status in their tab — both update in realtime
3. **No dead ends**: Every page has clear navigation back to dashboard or to the next logical action
4. **Role-gated interactions**: VCs cannot post; Founders cannot send offers. UI hides inapplicable actions entirely (not just disabled)
5. **Privacy by default**: Founder phone number is never exposed until explicit Accept. No email notifications — all comms in-app
6. **Satire is consistent**: Every touchpoint uses the OnlyFans-parody voice — from button labels to confirmation messages to empty states
