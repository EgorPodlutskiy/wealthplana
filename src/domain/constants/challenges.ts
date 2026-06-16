import type { ChallengeDefinition } from "@/domain/types";

export const CHALLENGE_DEFINITIONS: ChallengeDefinition[] = [
  {
    slug: "savings_30",
    name: "30-Day Savings Challenge",
    description: "Save consistently every day for 30 days",
    durationDays: 30,
    tier: "pro",
  },
  {
    slug: "no_spend_week",
    name: "No-Spend Week",
    description: "Avoid discretionary spending for 7 days",
    durationDays: 7,
    tier: "pro",
  },
  {
    slug: "monthly_invest",
    name: "Monthly Investment Challenge",
    description: "Make an investment every week this month",
    durationDays: 30,
    tier: "pro",
  },
  {
    slug: "family_savings",
    name: "Family Savings Challenge",
    description: "Save together as a household for 30 days",
    durationDays: 30,
    tier: "family",
  },
];
