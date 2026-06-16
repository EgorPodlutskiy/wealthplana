import type { Subscription, SubscriptionTier } from "@/domain/types";

export interface TierLimits {
  maxGoals: number;
  maxScenarios: number;
  weeklyCoach: boolean;
  advancedAnalytics: boolean;
  export: boolean;
  allBadges: boolean;
  challenges: boolean;
  sharedGoals: boolean;
}

export const TIER_LIMITS: Record<SubscriptionTier, TierLimits> = {
  free: {
    maxGoals: 1,
    maxScenarios: 1,
    weeklyCoach: false,
    advancedAnalytics: false,
    export: false,
    allBadges: false,
    challenges: false,
    sharedGoals: false,
  },
  pro: {
    maxGoals: Infinity,
    maxScenarios: Infinity,
    weeklyCoach: true,
    advancedAnalytics: true,
    export: true,
    allBadges: true,
    challenges: true,
    sharedGoals: false,
  },
  family: {
    maxGoals: Infinity,
    maxScenarios: Infinity,
    weeklyCoach: true,
    advancedAnalytics: true,
    export: true,
    allBadges: true,
    challenges: true,
    sharedGoals: true,
  },
};

export interface PricingPlan {
  tier: SubscriptionTier;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  highlighted?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    tier: "free",
    name: "Бесплатно",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      "1 цель",
      "1 сценарий",
      "Базовый прогноз",
      "Базовые советы наставника",
      "Базовые серии и 3 значка",
    ],
  },
  {
    tier: "pro",
    name: "Про",
    monthlyPrice: 200,
    yearlyPrice: 2000,
    highlighted: true,
    features: [
      "Неограниченно целей и сценариев",
      "Расширенная аналитика",
      "Еженедельный чек-лист наставника",
      "Экспорт отчётов",
      "Все значки и челленджи",
      "Расширенный учёт серий",
    ],
  },
];

export function canAccessFeature(
  subscription: Subscription,
  feature: keyof TierLimits
): boolean {
  const limits = TIER_LIMITS[subscription.tier];
  const value = limits[feature];
  if (typeof value === "number") return value > 0;
  return Boolean(value);
}

export function mockUpgrade(
  tier: SubscriptionTier,
  billingPeriod: "monthly" | "yearly"
): Subscription {
  return { tier, billingPeriod, status: "active" };
}
