# Wealth Plan — Product Spec (MVP)

## Target Users

| Segment | Profile | Primary need |
|---------|---------|--------------|
| Beginner investors | 25–35, first job, little investing experience | Understand where they stand and what to do first |
| Intermediate investors | 35–50, some portfolio, multiple goals | Model scenarios and stay on track |
| Families / couples | Shared household finances | Align on goals and shared progress |
| Entrepreneurs / self-employed | Variable income, business assets | Cash-flow planning and stress scenarios |

## Jobs-to-be-Done

1. **See my future** — "If I keep doing this, where will I be in 5–10 years?"
2. **Close the gap** — "How far am I from my goal, and what changes get me there?"
3. **Know what to do next** — "Give me 3–5 concrete actions this week."
4. **Stay motivated** — "Make progress visible and rewarding so I keep going."
5. **Plan together** (Family tier) — "Share goals and streaks with my partner."

## MVP Features

### Onboarding (5 screens, ~5–7 min)
Income, expenses, savings, investments, liabilities → goal amount, horizon, risk level → first forecast + gap + badge.

### Wealth Plan
- Goal types: capital, apartment, education, retirement, passive_income, emergency
- Financial map: assets, liabilities, cash flow
- Scenarios: base, optimistic, stress

### Simulator
- Inputs: contribution, return %, inflation %, optional stress factor
- Outputs: capital at 1/3/5/10 years, trajectory, gap
- What-if presets: income change, contribution bump, risk change, mortgage, job change, start business

### Coach
- Weekly checklist (3–5 actions)
- Monthly review summary
- Alerts (drop, partial achievement, life events)
- Next best action on dashboard

### Gamification
- Streaks, points, badges, levels, challenges
- Toggle off in settings
- Paywall unlocks advanced gamification (Pro/Family)

### Dashboard
Capital, forecast, gap, next action, progress, streak, level, badge preview.

## Monetization

| Tier | Price (mock) | Limits |
|------|--------------|--------|
| Free | $0 | 1 goal, 1 scenario, basic coach, 3 badges |
| Pro | $9.99/mo or $79/yr | Unlimited goals/scenarios, weekly coach, export, all badges |
| Family | $14.99/mo or $119/yr | Pro + shared goals, dashboard, streaks, challenges |

**Paywall trigger:** After first forecast + gap ("aha moment").

## Key User Flows

```mermaid
flowchart TD
  A[Land / Sign up] --> B[Onboarding 5 screens]
  B --> C[First forecast + gap]
  C --> D[Aha: badge + points]
  D --> E{Upgrade?}
  E -->|Skip| F[Dashboard]
  E -->|Upgrade| G[Pricing]
  G --> F
  F --> H[Plan / Simulator / Coach]
  H --> I[Complete coach action]
  I --> J[+points + streak]
  J --> F
```

## Gamification Mechanics

| Mechanic | Rule |
|----------|------|
| Points | Onboarding +10, first goal +10, first deposit +20, weekly action +20, quiz +10 |
| Streaks | +1 per coach action or capital update; 7d → streak_7, 30d → streak_30 |
| Levels | 1–5 from points + streaks + completed goals |
| Badges | first_goal, first_forecast, first_deposit, streak_7/30, goal_50%, goal_complete, family_planner, business_builder, weekly_warrior |
| Challenges | 30-day savings, no-spend week, monthly investment, family savings |

## Success Metrics (MVP)

- Onboarding completion rate
- Time to first forecast (< 7 min)
- Coach action completion (week 1)
- Paywall view → upgrade (mock conversion)
- D7 return (streak retention)
