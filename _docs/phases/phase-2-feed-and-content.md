# Phase 2 — Feed & Content System (MVP Core)

## Goal
Founders can create and publish posts (text, image, video). All users see a global feed on their dashboard. Reactions and comments work. Founder profile tabs (Feed, Pitch Deck, BMC, Demo) display real content. The app now feels like a living social platform.

## Depends On
- Phase 1 (Base) completed

## Deliverables
- Post creation flow (text, image, video)
- Global feed with post cards
- Reactions (💸 Interested, 🚀 Bullish, 👀 Watching)
- Threaded comments
- Founder profile tabs with real content (Feed, Pitch Deck, BMC, Demo)
- Database tables: `posts`, `reactions`, `comments`, `bmc`
- Media upload to Supabase Storage

---

## Features & Tasks

### 2.1 — Database Schema: Content
1. Create migration: `posts` table (id, founder_id, content_type, text_content, media_url, created_at)
2. Create migration: `reactions` table (id, post_id, user_id, reaction_type, unique constraint)
3. Create migration: `comments` table (id, post_id, user_id, parent_id, content, created_at)
4. Create migration: `bmc` table (all canvas fields, one per founder)
5. Add RLS policies: posts readable by all, insertable by founders only; reactions/comments by authenticated users

### 2.2 — Post Creation
1. Create `src/components/feed/post-create.tsx` — modal or slide-up panel
2. Content type selector: Text, Image, Video
3. Text posts: textarea input with Zod validation
4. Image posts: file upload → Supabase Storage → save URL to post row
5. Quick-post button on dashboard triggers the creation modal

### 2.3 — Global Feed
1. Create `src/components/feed/feed-list.tsx` — scrollable list fetching posts from Supabase (newest first)
2. Create `src/components/feed/post-card.tsx` — Instagram-meets-OnlyFans card design:
   - **Post header**: circular avatar + founder name + timestamp ("2h ago") + three-dot menu, right-aligned "Follow" button for non-subscribers
   - **Full-width content area**: image/video takes up full card width (like Instagram posts). Most feed content should be regular "thirst-trap" style photo/video posts (PG-13 founder content — dramatically lit laptop clutching, skyline power poses, etc.), with occasional pitch-related content mixed in
   - **Action bar below content**: icons for "Invest" (briefcase), "Pass" (hand wave), "Save" (bookmark), "Share" — styled like Instagram's like/comment/share/save row
   - **Engagement line**: "23 VCs are interested" (like Instagram's "Liked by X and Y others")
   - **Caption area**: founder name in bold + caption text + "...more" truncation
3. Wire feed to both Founder and VC dashboards
4. Clicking a founder's name/avatar in feed → navigates to their profile
5. Implement basic pagination or infinite scroll (load more on scroll)

### 2.3b — Content Blur / Paywall Effect (OnlyFans Signature)
1. Certain premium posts (pitch decks, term sheets, cap tables) display with `backdrop-filter: blur(20px)` and a gold-tinted semi-transparent overlay
2. Centered CTA overlay on blurred content: **"You've gotta pay to see the goods — Subscribe to see deal terms — $99/mo"** with a gold pill button
3. Non-subscribers see the blurred teaser; subscribers (or post owner) see full content
4. Blur intensity and gold tint create a "forbidden fruit" curiosity effect — this is THE core satirical visual gag that makes the OnlyFans parody click immediately
5. Implement as a `<PaywallOverlay>` component wrapping the content area of qualifying posts

### 2.4 — Reactions
1. Create `src/components/feed/reaction-bar.tsx` — three reaction buttons with counts
2. Create `src/hooks/use-reactions.ts` — toggle reaction (insert/delete), fetch counts
3. Map reaction types: 💸 = interested, 🚀 = bullish, 👀 = watching
4. Reactions are toggleable (tap once to add, tap again to remove)
5. Show total count per reaction type on each post

### 2.5 — Comments
1. Create `src/components/feed/comment-thread.tsx` — list of comments with reply threading
2. Comment input at bottom of expanded post (or inline below post card)
3. Thread support: top-level comments + one level of replies (parent_id)
4. Create `src/hooks/use-comments.ts` — fetch, create, delete own comments
5. Show comment count on post card, expand to view thread

### 2.6 — Founder Profile: 🔥 Feed Tab
1. Create `src/components/profile/founder-feed-tab.tsx` — list of founder's own posts
2. Same post card component as global feed, filtered to one founder
3. This is the default tab when visiting a founder's profile
4. Post creation also accessible from this tab (for the profile owner)

### 2.7 — Founder Profile: 📊 Pitch Deck Tab
1. Create `src/components/profile/pitch-deck-tab.tsx` — display external URL as styled link preview card
2. Founder inputs URL in profile edit → saved to `founder_profiles.pitch_deck_url`
3. Display as a card with link icon, URL text, and "View Pitch Deck" CTA
4. Click opens external URL in new tab

### 2.8 — Founder Profile: 🗺️ BMC Tab
1. Create `src/components/profile/bmc-tab.tsx` — structured canvas grid layout
2. Fields: Problem, Solution, Key Partners, Key Activities, Value Propositions, Customer Relationships, Customer Segments, Channels, Revenue Streams, Cost Structure
3. Editable by the founder (inline edit or modal per field)
4. Read-only for visitors
5. Create `src/hooks/use-bmc.ts` — fetch and update BMC data (upsert, since one per founder)

### 2.9 — Founder Profile: 🎥 Product Demo Tab
1. Create `src/components/profile/demo-tab.tsx` — video embed or link
2. Create `src/components/profile/video-embed.tsx` — react-player wrapper with aspect ratio container
3. Founder inputs YouTube/Loom URL → saved to `founder_profiles.demo_url`
4. Auto-embed for supported platforms; fallback to styled link card
5. Optional description text below the embed

---

## Completion Criteria
- Founders can create text, image, and video posts
- Global feed displays all posts with reactions and comments
- VCs can react and comment on posts (but not create posts)
- All four founder profile tabs show real content
- BMC is editable by the founder, read-only for others
- Media uploads work (images stored in Supabase Storage)
- Feed navigates to founder profiles on avatar/name click
- Comment threading works (at least one level of replies)
