# Wealth Plan MVP

Personal wealth planning app with **Wealth Plan**, **Simulator**, **Coach**, and a **gamification layer**.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

- **Get Started** — 5-screen onboarding → forecast aha moment → dashboard
- **View Demo** — pre-loaded sample scenario (Alex, retirement + emergency fund)

## Modules

| Module | Route | Description |
|--------|-------|-------------|
| Onboarding | `/onboarding` | Income, assets, goal, risk (5 screens) |
| Dashboard | `/dashboard` | Capital, forecast, gap, next action, gamification |
| Wealth Plan | `/plan` | Goals, financial map, scenarios overview |
| Simulator | `/simulator` | Scenario modeling + what-if presets |
| Coach | `/coach` | Weekly checklist, monthly review, challenges |
| Achievements | `/achievements` | Badges, points, levels |
| Pricing | `/pricing` | Free / Pro / Family (mock upgrade) |
| Settings | `/settings` | Gamification toggle, capital update, reset |

## Stack

Next.js 16 · TypeScript · Tailwind CSS 4 · Zustand · Zod · Radix UI

Data persists in **localStorage** for MVP. PostgreSQL schema: [`db/schema.sql`](db/schema.sql).

## Docs

- [Product Spec](docs/PRODUCT_SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)

## Subscription Tiers (MVP)

- **Free**: 1 goal, 1 scenario, basic coach & gamification
- **Pro**: Unlimited goals/scenarios, challenges, all badges
- **Family**: Pro + shared features (schema ready)

Payments are mocked — no real charges.
