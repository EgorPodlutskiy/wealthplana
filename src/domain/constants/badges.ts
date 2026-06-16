import type { BadgeDefinition } from "@/domain/types";

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    slug: "first_goal",
    name: "First Goal",
    description: "Created your first financial goal",
    icon: "🎯",
    tier: "basic",
  },
  {
    slug: "first_forecast",
    name: "First Forecast",
    description: "Viewed your personalized wealth forecast",
    icon: "🔮",
    tier: "basic",
  },
  {
    slug: "first_deposit",
    name: "First Deposit",
    description: "Logged your first savings deposit",
    icon: "💰",
    tier: "basic",
  },
  {
    slug: "streak_7",
    name: "Streak 7 Days",
    description: "Maintained a 7-day activity streak",
    icon: "🔥",
    tier: "pro",
  },
  {
    slug: "streak_30",
    name: "Streak 30 Days",
    description: "Maintained a 30-day activity streak",
    icon: "⚡",
    tier: "pro",
  },
  {
    slug: "goal_50",
    name: "Halfway There",
    description: "Reached 50% of a financial goal",
    icon: "📈",
    tier: "pro",
  },
  {
    slug: "goal_complete",
    name: "Goal Complete",
    description: "Fully achieved a financial goal",
    icon: "🏁",
    tier: "pro",
  },
  {
    slug: "family_planner",
    name: "Family Planner",
    description: "Set up a shared family goal",
    icon: "👨‍👩‍👧",
    tier: "family",
  },
  {
    slug: "business_builder",
    name: "Business Builder",
    description: "Modeled a business or entrepreneurship scenario",
    icon: "🚀",
    tier: "pro",
  },
  {
    slug: "weekly_warrior",
    name: "Weekly Warrior",
    description: "Completed coach actions for 4 weeks straight",
    icon: "🛡️",
    tier: "pro",
  },
];

export const POINTS_CONFIG = {
  onboarding: 10,
  firstGoal: 10,
  firstForecast: 10,
  firstDeposit: 20,
  weeklyAction: 20,
  quiz: 10,
} as const;

export const LEVEL_THRESHOLDS = [
  { level: 1, minPoints: 0, name: "Beginner" },
  { level: 2, minPoints: 50, name: "Active" },
  { level: 3, minPoints: 150, name: "Consistent" },
  { level: 4, minPoints: 300, name: "Strategic" },
  { level: 5, minPoints: 500, name: "Wealth Builder" },
] as const;
