# OnlyVCs

**Where founders seduce investors and VCs shoot their shot.**

A satirical web app parodying OnlyFans / Patreon by replacing adult content with startup founders "seducing" Silicon Valley VCs into investing. Dark, sensual aesthetic — strictly PG-13, all humor. Founders post thirst-trap-style content alongside real pitch materials. VCs express interest via a sliding investment offer + meeting proposal. All deal communication happens in-app through a dedicated offers inbox.

---

## Features

- **Dual Role System** — Sign up as a Founder or VC, each with distinct dashboards and capabilities
- **Founder Profiles** — Profile photo, cover image, tagline, startup info, and tabbed content: Feed, Pitch Deck, BMC, Product Demo, "Shoot Your Shot"
- **Global Feed** — Founders post text, image, and video content. VCs react (💸 🚀 👀) and comment
- **"Shoot Your Shot"** — VCs submit investment offers via a 4-step wizard: Investment slider with satirical labels → Deal structure selection → Meeting proposal → Review & submit
- **Offers Inbox** — Founders receive, review, accept, or decline offers. VCs track sent offers with live status updates
- **Discovery ("Deal Flow")** — Filterable grid of founder profiles, sorted by Heat Score, with trending section and 🦄 Unicorn badges
- **Realtime** — Offer status syncs live between Founder inbox and VC sent offers via Supabase Realtime

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | TypeScript |
| UI | React 18+ |
| Build / Routing | Vite + React Router v7 |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (Radix UI + Tailwind) |
| Backend | Supabase (Auth, PostgreSQL, Realtime, Storage) |
| State | Zustand |
| Forms | React Hook Form + Zod |
| Animations | Framer Motion |
| Hosting | Vercel |

See `_docs/tech-stack.md` for the full breakdown with best practices and conventions.

---

## Project Structure

```
onlyvcs/
├── public/                  # Static assets
├── src/
│   ├── components/          # React components (feature-grouped)
│   │   ├── ui/              # shadcn/ui primitives
│   │   ├── layout/          # Navigation, sidebar, page wrappers
│   │   ├── auth/            # Login, signup, role selection
│   │   ├── onboarding/      # Founder + VC onboarding flows
│   │   ├── feed/            # Feed, posts, reactions, comments
│   │   ├── profile/         # Profile headers, tabs, content
│   │   ├── offers/          # Offer wizard, inbox, cards
│   │   ├── explore/         # Discovery grid, filters, cards
│   │   └── shared/          # Loading, empty states, badges
│   ├── routes/              # Page-level route components
│   ├── hooks/               # Custom React hooks
│   ├── stores/              # Zustand state stores
│   ├── lib/                 # Utilities, Supabase client, schemas
│   └── types/               # TypeScript type definitions
├── supabase/                # Migrations, seed data, edge functions
├── _docs/                   # Project documentation
│   ├── project-overview.md
│   ├── user-flow.md
│   ├── tech-stack.md
│   ├── ui-theme-rules.md
│   ├── architecture-and-rules.md
│   └── phases/              # Development phase plans
└── ...config files
```

See `_docs/architecture-and-rules.md` for the full directory structure, naming conventions, and development rules.

---

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm
- Supabase account + project

### Setup
```bash
# Clone the repo
git clone <repo-url>
cd onlyvcs

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# Start dev server
pnpm dev
```

### Supabase Setup
```bash
# Link to your Supabase project
supabase link --project-ref <your-project-ref>

# Run migrations
supabase db push

# Generate TypeScript types
supabase gen types typescript --local > src/types/database.types.ts
```

---

## Development Phases

| Phase | Name | Status |
|---|---|---|
| 0 | Project Setup | Not Started |
| 1 | Base (Auth + Profiles) | Not Started |
| 2 | Feed & Content | Not Started |
| 3 | Offers System | Not Started |
| 4 | Discovery & Explore | Not Started |
| 5 | UI Polish & Satire | Not Started |
| 6 | Stretch Goals | Not Started |

See `_docs/phases/` for detailed task breakdowns per phase.

---

## Conventions

- **Components**: kebab-case files, PascalCase exports, one component per file
- **Hooks**: `use-` prefix, camelCase
- **Types**: `.types.ts` suffix, PascalCase interfaces
- **Imports**: path aliases (`@/components/...`), named exports only
- **Styling**: Tailwind utility classes, shadcn/ui component tokens, `cn()` for conditional classes
- **Max file length**: 500 lines
- **State**: Zustand for client/UI state only — server data fetched from Supabase via hooks

See `_docs/architecture-and-rules.md` for the full development ruleset.

---

## Design

- **Theme**: Dark, sensual OnlyFans-style aesthetic applied to startup culture
- **Palette**: Near-black (#0a0a0a), warm gold (#d4a853), soft rose (#e8567f), green (#34d399)
- **Typography**: Inter, clean geometric sans-serif
- **Vibe**: Premium nightclub meets pitch meeting — the design plays it straight, the content is the joke

See `_docs/ui-theme-rules.md` for the full design system.

---

## Important Notes

- No actual nudity or adult content — strictly PG-13 satire
- All financial interactions are satirical — no real money or payment rails
- All offer communication is fully in-app — no email notifications
- Founder phone number only revealed on explicit Accept — never exposed to unaccepted VCs
- Humor targets VC culture broadly, not specific real individuals
