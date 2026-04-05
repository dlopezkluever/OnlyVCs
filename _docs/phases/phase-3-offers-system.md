# Phase 3 — "Shoot Your Shot" Offers System (MVP Core)

## Goal
The full investment offer flow works end-to-end: VCs can submit offers via the 4-step "Shoot Your Shot" wizard, founders receive offers in their inbox, and offers can be accepted or declined with real consequences (phone number shared, total raised incremented). Realtime status sync between both sides.

## Depends On
- Phase 2 (Feed & Content) completed

## Deliverables
- "Shoot Your Shot" 4-step offer wizard on founder's 💰 tab
- Investment slider with satirical labels
- Deal structure selection with conditional fields
- Meeting proposal with date/time pickers
- Offers inbox for founders (pending, accepted, declined)
- Sent offers tab for VCs (with live status)
- Accept/Decline flow with consequences
- Supabase Realtime for live offer status updates
- Database: `offers` table with full schema and RLS

---

## Features & Tasks

### 3.1 — Database Schema: Offers
1. Create migration: `offers` table (full schema from architecture doc — amount, deal_type, all conditional fields, meeting slots, status, timestamps)
2. Add RLS policies: VCs insert, founders see their own, founders update status
3. Create DB function: `accept_offer(offer_id)` — atomically updates status to 'accepted' and increments `founder_profiles.total_raised`
4. Add indexes on `founder_id + status` and `vc_id + status`
5. Regenerate TypeScript types
Resume this session with:───────────────
claude --resume "db-offers-table-schema"

### 3.2 — Investment Slider (Step 1)
1. Create `src/components/offers/investment-slider.tsx` — custom styled slider
2. Implement slider bounded by founder's `target_raise` amount
3. Add escalating satirical labels at threshold positions (from constants)
4. Style the slider track with gradient (muted → gold → rose as value increases)
5. Add "go further..." manual input field for amounts outside slider range

### 3.3 — Deal Structure Selection (Step 2)
1. Create `src/components/offers/deal-type-tile.tsx` — selectable tile with icon + descriptor
2. Render all 6 deal types as a grid of tiles (equity, cash-equity hybrid, royalty, contingent, SAFE, convertible)
3. On tile selection → animate in the relevant conditional fields
4. Create Zod schemas for each deal type's fields (equity %, valuation cap, etc.)
5. Validate required fields per selected deal type

### 3.4 — Meeting Proposal (Step 3)
1. Create meeting proposal step with up to 3 date/time picker slots
2. Add location free-text field
3. Add personal note textarea ("the DM slide")
4. All meeting fields are optional except at least one time slot
5. Style date pickers to match OnlyVCs dark theme

### 3.5 — Offer Wizard & Submission (Step 4)
1. Create `src/components/offers/shoot-your-shot/offer-wizard.tsx` — manages all 4 steps with step indicator
2. Create `step-review.tsx` — summary card showing all offer details
3. CTA: "Send the Term Sheet 💌"
4. On submit → insert offer row in Supabase with status 'pending'
5. Show satirical confirmation toast: "Offer sent. Try not to refresh every 30 seconds. 👀"

### 3.6 — 💰 Tab Integration
DEFERED AND NOT IMPLEMENTED: {
1. Wire the "Shoot Your Shot" wizard into the 💰 tab on founder profiles
2. Tab only shows the wizard for VC users viewing a founder's profile
3. For the founder viewing their own profile: show a teaser message or summary of received offers
}
4. For other founders viewing: tab is hidden or shows "VCs only" message
5. Create `src/hooks/use-offers.ts` — offer CRUD operations

### 3.7 — Founder Offers Inbox
1. Create `src/routes/offers.tsx` — dedicated offers page for founders
2. Create `src/components/offers/offer-card.tsx` — card with VC info, amount, deal type, status
3. Implement three sections/filters: Pending, Accepted, Declined
4. Create `src/components/offers/offer-detail.tsx` — full detail view with VC profile summary, deal terms, meeting times, personal note
5. Add unread offer badge count in navigation

### 3.8 — Accept & Decline Flow
1. Accept button on offer detail → calls `accept_offer` DB function
2. On accept: status → 'accepted', phone number shared with VC, total_raised incremented
3. Decline button → updates status to 'declined'
4. On decline: offer moves to declined section, no contact shared
5. Both actions show confirmation toast with satirical copy

### 3.9 — VC Sent Offers Tab
1. Create `src/routes/sent-offers.tsx` — list of all offers sent by this VC
2. Each offer shows: founder name, amount, deal type, status badge (Pending/Accepted/Declined)
3. Accepted offers prominently display founder's phone number
4. Declined offers shown greyed out
5. Click any offer → detail view showing full terms submitted

### 3.10 — Realtime Status Sync
1. Create `src/hooks/use-realtime.ts` — generic Supabase Realtime subscription helper
2. Founder inbox subscribes to changes on offers where `founder_id = currentUser`
3. VC sent offers subscribes to changes on offers where `vc_id = currentUser`
4. When status changes (pending → accepted/declined) → UI updates instantly
5. Test: VC submits offer → founder sees it appear; founder accepts → VC sees status change live

---

## Completion Criteria
- VC can complete full 4-step offer flow on any founder's 💰 tab
- Slider works with satirical labels and manual override
- All 6 deal types render correct conditional fields
- Meeting proposal with date pickers works
- Founder sees new offers in inbox with unread badge
- Offer detail view shows all submitted information
- Accept shares phone number + increments total raised
- Decline removes from active inbox + updates VC side
- Realtime: both sides see status changes without refresh
- RLS prevents unauthorized offer access
