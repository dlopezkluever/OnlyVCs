# OnlyVCs — UI Theme Rules & Design System

## Overview

This document defines the visual design language, component behaviors, color system, typography, and interaction principles for OnlyVCs. The aesthetic is a direct parody of OnlyFans' dark, premium, intimate design language — applied to startup/VC culture instead of adult content. Think "nightclub meets pitch meeting."

Design decisions are informed by research on OnlyFans (dark social feed, locked content, premium intimacy) and Patreon (tier cards, typographic hierarchy, creator-centric layout), combined with the features defined in `project-overview.md`, `user-flow.md`, and the tech capabilities in `tech-stack.md`.

---

## Design Philosophy

### Core Principles

1. **Dark & Sensual** — OnlyFans' near-black backgrounds, soft glows, and intimate atmosphere applied to startup content. The UI should feel like a VIP lounge, not a SaaS dashboard.
2. **Satirical Tension** — The premium/sensual design creates humor through contrast with the mundane reality of pitch decks, TAM slides, and term sheets. The UI plays it straight; the content is the joke.
3. **Content-First** — Founder posts, profiles, and offer cards are the stars. Chrome (nav, controls) fades into the background.
4. **Mobile-First** — Designed for phones first, then scales up. Feed-based apps live on mobile.
5. **Accessible Dark Mode** — Dark doesn't mean invisible. Maintain WCAG AA contrast ratios (4.5:1 for text, 3:1 for large text/UI elements) even in the darkest theme.

### What to Emulate from OnlyFans
- Near-black backgrounds with subtle surface layering (not flat black)
- Single-column social feed layout (center content, sidebar nav)
- Profile pages: banner → avatar → bio → tabbed content
- Soft glows and accent color highlights on interactive elements
- Dense, app-like navigation (sidebar on desktop, bottom tabs on mobile)
- Blur/lock patterns for premium content tease (adapted: not paywalled, just atmospheric)

### What to Borrow from Patreon
- Strong typographic hierarchy (large, bold headlines + readable body text)
- Multi-tier card comparison layout (adapted: deal type selection tiles)
- Card elevation with subtle shadows for depth
- Generous spacing in profile and detail views
- "Creator-centric" layout — the founder's brand is front and center

---

## Color System

### Brand Palette

All colors are defined as CSS custom properties in Tailwind v4's `@theme` directive and referenced via semantic tokens throughout the app.

#### Primary Colors

| Token | Hex | Usage |
|---|---|---|
| `--color-background` | `#0a0a0a` | Page background — near-black, the deepest layer |
| `--color-surface` | `#141414` | Card backgrounds, elevated panels |
| `--color-surface-hover` | `#1a1a1a` | Hovered cards, active surface states |
| `--color-surface-raised` | `#1f1f1f` | Modals, sheets, popover backgrounds |
| `--color-border` | `#2a2a2a` | Subtle borders, dividers |
| `--color-border-focus` | `#3a3a3a` | Focused input borders |

#### Accent Colors

| Token | Hex | Usage |
|---|---|---|
| `--color-gold` | `#d4a853` | Primary accent — slider track, premium CTA highlights, "Total Raised" counter, hot/featured indicators |
| `--color-gold-light` | `#e8c874` | Gold glow effects, hover states on gold elements |
| `--color-gold-dim` | `#a07d3a` | Muted gold for secondary elements, inactive gold states |
| `--color-rose` | `#e8567f` | Secondary accent — notification badges, "Shoot Your Shot" CTA, hearts/engagement, warmth |
| `--color-rose-light` | `#f07898` | Rose hover/glow states |
| `--color-rose-dim` | `#b3445f` | Muted rose for secondary elements |
| `--color-green` | `#34d399` | Money/success — Accept buttons, "Total Raised" numbers, accepted offer status, cash-related graphics |
| `--color-green-dim` | `#22a577` | Muted green for secondary success states |

#### Text Colors

| Token | Hex | Usage |
|---|---|---|
| `--color-text-primary` | `#f5f5f5` | Main body text, headings — near-white, not pure white (reduces eye strain on dark bg) |
| `--color-text-secondary` | `#a0a0a0` | Metadata, timestamps, captions, placeholder text |
| `--color-text-muted` | `#666666` | Disabled text, least important info |
| `--color-text-accent` | `var(--color-gold)` | Links, interactive text, highlighted labels |

#### Status Colors

| Token | Hex | Usage |
|---|---|---|
| `--color-status-pending` | `#d4a853` (gold) | Pending offer status |
| `--color-status-accepted` | `#34d399` (green) | Accepted offer status |
| `--color-status-declined` | `#666666` (muted) | Declined offer status (greyed out) |

#### Gradient Presets

```css
/* Hero/header gradient — subtle depth */
--gradient-surface: linear-gradient(180deg, #141414 0%, #0a0a0a 100%);

/* Gold glow for premium elements */
--gradient-gold: linear-gradient(135deg, #d4a853 0%, #e8c874 50%, #d4a853 100%);

/* Rose accent for engagement/CTA */
--gradient-rose: linear-gradient(135deg, #e8567f 0%, #f07898 50%, #e8567f 100%);

/* Slider track gradient — escalates visually */
--gradient-slider: linear-gradient(90deg, #666666 0%, #d4a853 40%, #e8567f 75%, #f07898 100%);

/* Profile header bokeh overlay */
--gradient-bokeh-overlay: radial-gradient(circle at 30% 50%, rgba(212, 168, 83, 0.15) 0%, transparent 50%),
                          radial-gradient(circle at 70% 30%, rgba(232, 86, 127, 0.1) 0%, transparent 40%);
```

---

## Typography

### Font Stack

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-display: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

**Inter** is the primary typeface — clean, geometric, excellent legibility at all sizes. It maps to the utilitarian feel of OnlyFans' UI while providing the typographic hierarchy Patreon demonstrates. Use system font fallbacks for performance.

### Type Scale

| Element | Size | Weight | Line Height | Usage |
|---|---|---|---|---|
| Display | 36px / 2.25rem | 800 (ExtraBold) | 1.1 | Landing page hero headline |
| H1 | 28px / 1.75rem | 700 (Bold) | 1.2 | Page titles (Dashboard, Offers, Profile name) |
| H2 | 22px / 1.375rem | 600 (SemiBold) | 1.3 | Section headings (Feed, Pitch Deck, BMC tabs) |
| H3 | 18px / 1.125rem | 600 (SemiBold) | 1.4 | Card titles, offer amount display |
| Body | 16px / 1rem | 400 (Regular) | 1.5 | Post content, descriptions, form labels |
| Body Small | 14px / 0.875rem | 400 (Regular) | 1.5 | Metadata, timestamps, secondary info |
| Caption | 12px / 0.75rem | 500 (Medium) | 1.4 | Badges, tags, slider labels, fine print |
| Button | 14px / 0.875rem | 600 (SemiBold) | 1 | Button text, CTAs |

### Typography Rules
- **No decorative or script fonts** — keep the UI clean and app-like
- **Headings**: always near-white (`--color-text-primary`), bold/semibold
- **Body text**: near-white for primary content, muted gray for secondary
- **Satirical copy**: same font, same sizing — the humor comes from the words, not the typography
- **Numbers/money**: slightly bolder weight (600+) to draw the eye, especially on the investment slider and "Total Raised" counter
- **Letter spacing**: default for body, slightly tighter (-0.01em) for display/h1

---

## Spacing & Layout

### Spacing Scale (Tailwind defaults, referenced by number)

| Token | Value | Common Use |
|---|---|---|
| `1` | 4px | Tight icon gaps |
| `2` | 8px | Between inline elements, badge padding |
| `3` | 12px | Card internal padding (compact) |
| `4` | 16px | Standard card padding, form field gaps |
| `5` | 20px | Between form sections |
| `6` | 24px | Between card groups, section spacing |
| `8` | 32px | Major section breaks |
| `10` | 40px | Page top/bottom padding |
| `12` | 48px | Large section separators |
| `16` | 64px | Hero section padding |

### Layout Grid

**Mobile (< 640px)**:
- Single column, full-width with 16px horizontal padding
- Bottom tab bar navigation (Home, Explore, Post/Offers, Profile)
- Cards fill full width minus padding

**Tablet (640px – 1024px)**:
- Single column, max-width 640px, centered
- Sidebar nav appears (collapsible)
- Cards fill content column

**Desktop (> 1024px)**:
- Three-column layout (OnlyFans pattern):
  - Left sidebar: 240px — navigation
  - Center content: 600px max — feed, profile, offers
  - Right sidebar: 300px — trending founders, suggestions (Explore-page-like widget)
- Max container width: 1200px, centered

### Border Radius Scale

| Element | Radius |
|---|---|
| Buttons (pill) | 9999px (full round) |
| Cards | 12px |
| Inputs | 8px |
| Avatars | 9999px (circle) |
| Image/media containers | 8px |
| Modals / Sheets | 16px (top corners) |
| Badges / Tags | 9999px (pill) |

---

## Component Design Rules

### Navigation

**Desktop — Left Sidebar**:
- Dark surface background (`--color-surface`)
- Nav items: icon (20px) + label text, vertically stacked
- Active item: gold text + subtle gold left border accent
- Hover: `--color-surface-hover` background
- Offers nav item: includes unread badge (rose circle with count)
- Logo at top: "OnlyVCs" wordmark in gold

**Mobile — Bottom Tab Bar**:
- 4-5 tabs max: Home, Explore, Quick Post (center, prominent), Offers/Sent Offers, Profile
- Active tab: gold icon + label
- Inactive: muted gray icon
- Quick Post button: slightly raised, gold/rose accent — differentiated from other tabs

### Cards

All cards share a base style:
- Background: `--color-surface`
- Border: 1px `--color-border`
- Border radius: 12px
- Padding: 16px
- Hover: border shifts to `--color-border-focus`, subtle Y-translate (-2px) lift with shadow
- Transition: 150ms ease

**Post Card** (Feed):
- Avatar (40px circle) + username (bold) + timestamp (muted) in header row
- Content body: text, image, or video
- Footer: reaction buttons (💸 🚀 👀) with counts, comment button with count
- No outer shadow — flat card with border, consistent with OnlyFans' dense feed

**Offer Card** (Inbox):
- VC avatar (48px circle) prominently on left
- Right side: VC name (bold), fund name (muted), offer amount (large, gold text), deal type badge
- Status badge: color-coded (gold/pending, green/accepted, gray/declined)
- Click → expands to full detail view
- Accept button: green glow, "They're interested 💸"
- Decline button: muted ghost style, minimal — easy to dismiss, not alarming

**Founder Discovery Card** (Explore grid):
- Profile photo as card hero (fills top portion, 3:4 aspect ratio)
- Overlay at bottom: startup name, tagline, funding stage badge
- Heat Score indicator (small flame icon + number) in corner
- 🦄 Unicorn badge for high Heat Score founders
- Hover: subtle glow border (gold), lift animation

**Deal Type Tile** (Shoot Your Shot — Step 2):
- Styled like a risqué à la carte menu card
- Icon + deal type name + one-line descriptor
- Unselected: `--color-surface` background, muted border
- Selected: gold border, subtle gold glow, slightly elevated
- Grid layout: 2 columns on mobile, 3 columns on desktop

### Buttons

**Primary CTA**:
- Pill shape (border-radius: 9999px)
- Background: `--color-gold` or gradient-gold
- Text: dark (`#0a0a0a`), semibold
- Height: 44px
- Hover: glow effect (box-shadow with gold spread), slight brighten
- Active: scale down slightly (0.98)
- Example: "Send the Term Sheet 💌", "Let's Go", "Start Scouting"

**Secondary CTA**:
- Pill shape, outline style
- Border: 1px `--color-gold`
- Text: gold
- Background: transparent
- Hover: fill with gold at 10% opacity

**Destructive / Accent CTA** (Shoot Your Shot):
- Pill shape
- Background: `--color-rose` or gradient-rose
- Text: white, semibold
- Hover: rose glow effect
- Example: "Shoot Your Shot 💰"

**Accept Button**:
- Pill shape
- Background: `--color-green`
- Text: dark
- Glow: green box-shadow on hover
- Example: "They're interested 💸"

**Decline Button**:
- Ghost style, no fill
- Text: `--color-text-muted`
- Border: 1px `--color-border`
- Hover: very subtle surface-hover background
- Minimal visual weight — easy to find but doesn't compete with Accept

**Icon Buttons** (reactions, share, etc.):
- Circular or rounded-square
- Background: transparent
- Hover: `--color-surface-hover` background appears
- Active state: icon color changes to relevant accent (gold for 💸, green for 🚀, etc.)

### Forms & Inputs

**Text Inputs**:
- Background: `--color-surface`
- Border: 1px `--color-border`
- Border radius: 8px
- Text: `--color-text-primary`
- Placeholder: `--color-text-muted`
- Focus: border changes to `--color-gold`, subtle gold glow (box-shadow)
- Height: 44px
- Padding: 12px 16px

**Select / Dropdown**:
- Same base styling as text inputs
- Dropdown menu: `--color-surface-raised` background, items highlight on hover

**Multi-Step Forms** (Onboarding, Offer Flow):
- Step indicator at top: dots or numbered steps with gold for completed, rose for current, muted for upcoming
- Smooth transition between steps (Framer Motion slide left/right)
- One step visible at a time on mobile
- "Back" and "Next" buttons at bottom of each step

### Investment Slider ("Shoot Your Shot")

This is a signature UI element — must feel premium and seductive.

- **Track**: gradient from muted gray → gold → rose as value increases (`--gradient-slider`)
- **Filled track**: follows the gradient up to current position, with a soft glow
- **Thumb**: 24px circle, gold fill, white border, drop shadow, slight glow
- **Thumb drag**: scale up to 28px, glow intensifies
- **Labels**: positioned below the slider at threshold points
  - Labels escalate in size, weight, and color intensity as amount increases
  - Lowest: small, muted gray, subtle
  - Highest: larger, bold, rose/gold, glowing
- **Current value display**: large number above slider, animates on change
- **"Go further..." input**: positioned below the slider, styled as a text input with a wink — smaller, italic label, subtle border. Only appears on tap/click of a "Go further..." link

### Profile Headers

- **Cover image**: full-width, 200px height (mobile) / 280px (desktop), with `--gradient-bokeh-overlay` applied on top for the soft glow effect
- **Avatar**: 96px circle (mobile) / 120px (desktop), 4px gold border, positioned overlapping the bottom edge of the cover
- **Name/tagline area**: below the cover, left-aligned on desktop, centered on mobile
- **Stats row**: horizontal flex, gold text for "Total Raised", muted for other counts
- **Tab bar**: horizontal scroll on mobile, underline indicator in gold for active tab

### Toasts & Confirmations

- Position: bottom-center on mobile, bottom-right on desktop
- Background: `--color-surface-raised`
- Border: 1px `--color-border`
- Rounded: 12px
- Gold or rose accent stripe on the left edge
- Auto-dismiss after 4 seconds with slide-down animation
- Satirical copy: "Offer sent. Try not to refresh every 30 seconds. 👀"

### Empty States

Every empty state should have satirical copy:
- Empty feed: "No posts yet. The founders are warming up... 🔥"
- Empty offers inbox: "No offers yet. Your DMs are dry. 📭"
- Empty sent offers: "You haven't shot your shot yet. Feeling shy? 👀"
- No search results: "No founders match your vibe. Try broadening your horizons. 🌎"

---

## Effects & Atmosphere

### Glow Effects
- Used on: gold CTAs (hover), slider thumb (drag), accepted offer indicators, featured founder cards
- Implementation: `box-shadow` with accent color at low opacity and large spread
- Example: `box-shadow: 0 0 20px rgba(212, 168, 83, 0.3)`
- Keep glows subtle — they should enhance, not overwhelm

### Bokeh / Blur
- **Profile cover headers**: apply `--gradient-bokeh-overlay` (radial gradients with gold/rose at low opacity) on top of the cover image
- **Locked/teaser content** (if implemented): frosted glass blur (`backdrop-filter: blur(12px)`) with a centered icon
- **Background ambient**: optional very subtle animated bokeh circles in hero sections (CSS only, no heavy JS)

### Shadows
- Cards: `box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3)` — subtle, dark shadows (not gray — we're on a dark background)
- Modals: `box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5)` — heavier for overlay depth
- Floating buttons: `box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4)`
- No shadows on flat cards in the feed — depth comes from background color layering

### Transitions & Animations
- Default transition: `150ms ease` for hovers, focus states
- Page transitions: `300ms` slide or fade via Framer Motion
- Card hover lift: `transform: translateY(-2px)` with `200ms ease`
- Slider animations: spring physics via Framer Motion
- Form step transitions: 400ms slide with slight opacity fade
- Toast enter/exit: 200ms slide up / slide down

---

## Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|---|---|---|
| Mobile (default) | < 640px | Single column, bottom nav, full-width cards |
| `sm` | ≥ 640px | Slightly wider cards with margins, still single column |
| `md` | ≥ 768px | Sidebar nav appears (collapsible), content centered |
| `lg` | ≥ 1024px | Full three-column layout: sidebar + content + right panel |
| `xl` | ≥ 1280px | Max-width container, more generous spacing |

---

## Accessibility Requirements

Even in a dark, atmospheric design, accessibility is non-negotiable.

- **Contrast**: all text meets WCAG AA (4.5:1 body, 3:1 large text) against its background
- **Focus indicators**: visible focus rings (gold outline, 2px offset) on all interactive elements — keyboard users must never lose track of focus
- **Motion**: respect `prefers-reduced-motion` — disable non-essential animations for users who prefer it
- **Screen readers**: all images have alt text, all icons are labelled or hidden (`aria-hidden`), form fields have labels
- **Touch targets**: minimum 44x44px for all interactive elements on mobile
- **Color independence**: don't rely on color alone for status (Pending/Accepted/Declined) — use icons or text labels alongside

---

## Satirical Copy Guidelines

The UI copy is a critical part of the design. Rules:

1. **Play it straight** — the design and copy should feel premium and confident, not winking at the camera. The humor is in the contrast.
2. **Double-entendre over explicit** — "Shoot Your Shot", "Show me your deck", "I can't stop thinking about your TAM" — never crude, always deniable.
3. **Startup jargon as innuendo** — TAM, runway, penetration rate, seed round, cap table — the industry provides endless material.
4. **Escalate with the slider** — labels get more intense (more "thirsty") as the investment amount increases. The visual design should match: text gets bolder, color gets warmer.
5. **Confirmation messages are the punchline** — after a user completes an action, the confirmation copy delivers the joke. "Offer sent. Try not to refresh every 30 seconds. 👀"
6. **Empty states are opportunities** — every empty state gets a satirical line. No generic "nothing here" messages.
7. **Button labels > generic** — "Send the Term Sheet 💌" not "Submit". "They're interested 💸" not "Accept". "Start Scouting" not "Continue".
