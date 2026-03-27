# OnlyVCs

## Project Description
A satirical, functional MVP web app parodying OnlyFans/Patreon/Instagram by
replacing adult content creators with startup founders "seducing" Silicon
Valley VCs into investing. Founders post thirst-trap-style content (strictly
PG-13) alongside real startup materials — pitch decks, demos, BMC. VCs
express interest via a sliding investment offer + IRL meeting proposal, with
full deal structure options. All offer communication happens in-app through
a dedicated offers inbox. Dark, sensual OnlyFans aesthetic applied to startup
culture. Real user accounts, dual role system (Founder vs VC).

## Target Audience
- Startup founders who get the joke about VC hustle culture
- VCs with a sense of humor about the power dynamic
- Judges for the Competion
- Tech Twitter / startup culture observers

## Desired Features

### Authentication & Accounts
- [ ] Email/password signup and login (functional, persistent)
- [ ] Role selection at signup: Founder or VC
- [ ] Separate onboarding flows per role
  - [ ] Founder onboarding: startup name, funding stage, industry,
        profile photo, tagline, target raise amount (sets slider bounds)
  - [ ] VC onboarding: fund name, check size range, investment
        thesis (displayed as personal "interests"), city/location
- [ ] Session persistence (stay logged in)

### Founder Dashboard (Home)
- [ ] Global feed of all founder posts
- [ ] Pending offers badge/count visible in nav
- [ ] Quick-post button accessible from dashboard

### VC Dashboard (Home)
- [ ] Global feed of all founder posts (react + comment only)
- [ ] Sent offers tab: log of all offers made + their current status
      (Pending / Accepted / Declined)
- [ ] Notifications for new posts from founders they've engaged with

### Founder Profile
- [ ] Profile photo + cover image (PG-13 thirst-trap style)
- [ ] Tagline / bio (e.g. "Series A seeking sugar daddy VCs 💸")
- [ ] Startup name, funding stage, industry tags
- [ ] "Total Raised" counter (sum of all accepted VC offer amounts)
- [ ] Profile tabs:
  - [ ] 🔥 Feed — (primary) founder's posts (images, videos, text updates)
  - [ ] 📊 Pitch Deck — external URL (Notion, Docsend, etc.)
        rendered as a styled link preview card
  - [ ] 🗺️ BMC — structured Business Model Canvas fields
        (Problem, Solution, Revenue Streams, Channels, etc.)
  - [ ] 🎥 Product Demo — YouTube/Loom embed or external link
  - [ ] 💰 Shoot Your Shot — investment slider + deal structure
        + meeting proposal flow (replaces fixed tiers entirely)

### VC Profile
- [ ] Fund name and listed portfolio companies
- [ ] Investment thesis displayed as personal "interests"
- [ ] Sent offers tab: all offers with status indicators

### Feed & Content
- [ ] Global scrollable feed, dark OF-style UI
  - [ ] Founders post: image, video, or text
  - [ ] VCs react and comment only — no original posts
  - [ ] Reactions: 💸 Interested, 🚀 Bullish, 👀 Watching
  - [ ] Threaded comments per post
- [ ] Posts appear on global feed and founder's 🔥 Feed tab

### "Shoot Your Shot" — Offer Submission Flow
- [ ] Lives on the 💰 tab of every founder profile
- [ ] Step 1 — Investment Amount
  - [ ] Slider bounded by founder's target raise amount
  - [ ] Escalating satirical labels along the slider:
        "$10K — Just curious 👀"
        "$100K — You have my attention 💸"
        "$500K — I can't stop thinking about your TAM"
        "$1M+ — Just take my Sand Hill Road parking spot"
  - [ ] Manual override input field to enter amount outside slider range
        (styled as a discreet "go further..." input)
- [ ] Step 2 — Deal Structure
  - [ ] VC selects one deal type from:
        Equity (standard %), Cash-for-equity hybrid,
        Royalty/revenue share until loan repaid,
        Contingent/milestone-based deal, SAFE note, Convertible note
  - [ ] Relevant fields appear per deal type selected, e.g.:
        - Equity: equity % field
        - Royalty: repayment cap, revenue share %
        - Contingent: milestone description, trigger condition
        - SAFE/Convertible: valuation cap, discount rate
- [ ] Step 3 — Meeting Proposal
  - [ ] Up to 3 proposed date/time slots via date+time picker
  - [ ] Location free-text field (restaurant, bar, coffee shop, etc.)
  - [ ] Optional personal note ("the DM slide") — free text
- [ ] Step 4 — Review & Submit
  - [ ] Summary card: amount, deal type + terms, proposed times, location
  - [ ] Satirical CTA: "Send the Term Sheet 💌"
  - [ ] Funny in-app confirmation on submit:
        e.g. "Offer sent. Try not to refresh every 30 seconds. 👀"

### Offers Inbox — In-App Messaging System
- [ ] Founder-side: dedicated "Offers" page in nav
  - [ ] List of all pending, accepted, and declined offers
  - [ ] Each offer shown as a card: VC name, fund, offer amount,
        deal type, proposed meeting times + location
  - [ ] Click offer card → full offer detail view showing:
        - VC profile summary (name, fund, thesis, check size)
        - Full deal terms breakdown
        - All 3 proposed meeting time slots
        - Proposed location + personal note
        - Accept and Decline action buttons
  - [ ] On Accept:
        - Founder's phone number shared with VC in-app
        - Offer status updates to Accepted on both sides
        - VC sees accepted confirmation with founder contact info
        - Offer moves to Accepted section of founder's inbox
  - [ ] On Decline:
        - Offer removed from founder's inbox
        - Status updates to Declined on VC's sent offers tab
        - No contact info shared
- [ ] VC-side: "Sent Offers" tab on VC dashboard
  - [ ] All offers listed with live status: Pending / Accepted / Declined
  - [ ] Accepted offers show founder's phone number prominently
  - [ ] Declined offers shown greyed out
- [ ] Unread offer badge count shown in nav for founders

### Discovery & Explore ("Deal Flow")
- [ ] Grid of founder profile cards
- [ ] Filter/sort: industry, funding stage, "Heat Score"
      (engagement + offer activity as traction proxy)
- [ ] Trending / featured founders section at top

## Design Requests
- [ ] Dark, sensual OnlyFans-style aesthetic applied to startup content
  - [ ] Color palette: near-black (#0a0a0a), warm gold/amber accents,
        soft rose highlights, green for some buttons & cash related graphics.
  - [ ] Soft glows, bokeh blur on profile headers
  - [ ] Subtle gradients, smooth transitions, premium typography
  - [ ] Mobile-first responsive layout
- [ ] **Navigation: Instagram-style layout**
  - [ ] Desktop: fixed left sidebar with vertically stacked icon nav (Home, Explore, Create, Offers, Profile) — like Instagram's desktop sidebar
  - [ ] Mobile: fixed bottom tab bar with same items
  - [ ] Active state = gold filled icon; inactive = gray outline
  - [ ] OnlyVCs logo (flame/money graphic) at top of sidebar, not plain text
- [ ] **Feed post cards: Instagram-meets-OnlyFans style**
  - [ ] Post header with avatar + name + timestamp
  - [ ] Full-width media content area (most posts are "thirst-trap" photo/video content, PG-13)
  - [ ] Action bar: Invest, Pass, Save, Share icons
  - [ ] Engagement line: "23 VCs are interested"
- [ ] **Content blur/paywall (OnlyFans signature gag)**
  - [ ] Premium content (pitch decks, term sheets) shown behind `backdrop-filter: blur(20px)` with gold tint
  - [ ] CTA overlay: "You've gotta pay to see the goods — Subscribe to see deal terms — $99/mo"
- [ ] **Profile pages mirror OnlyFans creator pages**
  - [ ] Full-width banner, circular avatar overlapping banner bottom-left
  - [ ] Stats row, big gold "Shoot Your Shot" / "Subscribe" pill button
  - [ ] Bio with satirical VC buzzwords
- [ ] Investment slider styled seductively
  - [ ] Glowing amber track, smooth draggable thumb
  - [ ] Labels escalate in thirst visually as amount increases
  - [ ] Override input styled as a subtle "go further..." field
- [ ] Deal structure section styled like a risqué à la carte menu card
  - [ ] Each deal type as a selectable tile with icon + short descriptor
  - [ ] Conditional fields animate in smoothly on deal type selection
- [ ] Offers inbox styled like a premium dating app match screen
  - [ ] Offer cards use VC profile photo prominently
  - [ ] Accept button: gold/green glow — "They're interested 💸"
  - [ ] Decline button: muted, minimal — easy to dismiss
- [ ] PG-13 strictly enforced — placeholder imagery uses stock photos
      of founders dramatically clutching laptops, shot like cologne ads
- [ ] Satirical double-entendre copy throughout all UI labels:
- [ ] 🦄 Unicorn verified badge for high Heat Score founders
- [ ] Founder and VC dashboards feel like distinct apps sharing
      the same design language

## Other Notes
- No actual nudity or adult content — strictly PG-13, satire only
- Humor targets VC culture broadly, not specific real individuals
- All financial interactions are satirical — no real money or payment rails
- No email notifications — all offer communication is fully in-app
- Founder phone number only revealed on explicit Accept action —
  never exposed to unaccepted VCs
- Suggested stack: React/TypeScript + Vite, Supabase (auth + DB +
  realtime for offer status updates), Vercel hosting
- Supabase Realtime recommended for live offer status sync between
  Founder inbox and VC sent offers tab
- Future ideas: DM/"Term Sheets" messaging thread after acceptance,
  AI thirst-trap caption generator for posts, leaderboard of top
  funded founders, "Hot or Not" style swipe explore mode