# Wealth Plan — Architecture

## Recommended Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | Next.js 16 (App Router), React 19, TypeScript | Fast MVP, SSR-ready, API routes built-in |
| Styling | Tailwind CSS 4, Radix UI primitives | Responsive UI without heavy component lib |
| State | Zustand + persist (localStorage) | Simple client state; easy swap to React Query later |
| Validation | Zod | Onboarding and form validation |
| Database (schema) | PostgreSQL (Supabase/Neon) | Production-ready schema in `db/schema.sql` |
| Auth (future) | Supabase Auth / NextAuth | Not wired in MVP |
| Payments (future) | Stripe (mock in MVP) | Tier logic abstracted in subscription service |
| Analytics (future) | PostHog | Hook points ready on key flows |

## App Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Next.js App Router                   │
├──────────────┬──────────────────────┬───────────────────┤
│   Pages/UI   │   Zustand Store      │   Domain Services │
│  (React)     │   (client state)     │   (pure logic)    │
├──────────────┴──────────────────────┴───────────────────┤
│              localStorage (MVP persistence)              │
├─────────────────────────────────────────────────────────┤
│         PostgreSQL schema (db/schema.sql) — future       │
└─────────────────────────────────────────────────────────┘
```

## File Structure

```
src/
├── app/                    # Routes (pages)
│   ├── onboarding/
│   ├── dashboard/
│   ├── plan/
│   ├── simulator/
│   ├── coach/
│   ├── achievements/
│   ├── pricing/
│   └── settings/
├── components/
│   ├── ui/                 # Reusable primitives
│   ├── layout/             # Shell, nav, guards
│   ├── dashboard/          # Charts, widgets
│   ├── gamification/       # Streaks, badges UI
│   └── onboarding/         # Aha moment modal
├── domain/
│   ├── types/              # Shared TypeScript types
│   ├── constants/          # Badges, challenges
│   └── services/           # Forecast, coach, gamification, subscription
├── lib/
│   ├── utils.ts
│   └── validations/
└── store/
    └── use-app-store.ts    # Zustand + persist
db/
└── schema.sql              # PostgreSQL DDL + seeds
docs/
└── PRODUCT_SPEC.md
```

## State Management

- **Zustand** holds profile, goals, scenarios, coach actions, gamification stats, subscription tier.
- **Persist middleware** writes to `localStorage` key `wealth-plan-storage`.
- Domain services are pure functions — no React dependencies — easy to unit test and reuse in API routes.

## Subscription / Paywall

- `subscription.service.ts` defines `TIER_LIMITS` and `PRICING_PLANS`.
- UI checks limits before adding goals/scenarios/challenges.
- Paywall shown after aha moment (forecast + gap) and on dashboard for free users.
- `mockUpgrade()` simulates Stripe checkout success.

## Gamification Service

- Points, streaks, levels, badge awards in `gamification.service.ts`.
- Store orchestrates: onboarding → badges + points; coach completion → points + streak.
- Toggle via `profile.gamificationEnabled` in settings.

## MVP Milestones

1. ✅ Scaffold + domain layer + store
2. ✅ Onboarding (5 screens) + aha moment
3. ✅ Dashboard with forecast, gap, next action
4. ✅ Wealth Plan (goals, financial map)
5. ✅ Simulator (scenarios, what-if)
6. ✅ Coach (weekly actions, monthly review, challenges)
7. ✅ Achievements + gamification strip
8. ✅ Pricing / paywall
9. ✅ Demo data + responsive polish

## Running Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 — use **Get Started** or **View Demo**.
