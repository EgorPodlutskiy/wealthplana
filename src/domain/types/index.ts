export type RiskLevel = "conservative" | "moderate" | "aggressive";

/** Частота начисления и реинвестирования доходности */
export type ReinvestmentFrequency = "monthly" | "annual";

export type GoalType =
  | "capital"
  | "apartment"
  | "education"
  | "retirement"
  | "passive_income"
  | "emergency";

export type ScenarioType = "base" | "optimistic" | "stress" | "custom";

export type SubscriptionTier = "free" | "pro" | "family";

export type BadgeSlug =
  | "first_goal"
  | "first_forecast"
  | "first_deposit"
  | "streak_7"
  | "streak_30"
  | "goal_50"
  | "goal_complete"
  | "family_planner"
  | "business_builder"
  | "weekly_warrior";

export type ChallengeSlug =
  | "savings_30"
  | "no_spend_week"
  | "monthly_invest"
  | "family_savings";

export interface UserProfile {
  monthlyIncome: number;
  monthlyExpenses: number;
  currentSavings: number;
  currentInvestments: number;
  liabilities: number;
  riskLevel: RiskLevel;
  /** Годовая ставка роста капитала (%), вводится вручную */
  annualReturnRatePct?: number;
  /** Годовая инфляция (%), задаётся при онбординге */
  inflationAnnualPct?: number;
  /** Ключевая ставка ЦБ (%), задаётся при онбординге */
  keyRateCbrPct?: number;
  /** Горизонт накопления из онбординга */
  horizon?: string;
  /** Ежемесячное или ежегодное реинвестирование доходности */
  reinvestmentFrequency?: ReinvestmentFrequency;
  gamificationEnabled: boolean;
  onboardingCompleted: boolean;
  displayName?: string;
}

export interface Goal {
  id: string;
  type: GoalType;
  title: string;
  targetAmount: number;
  targetDate: string;
  priority: number;
  currentAmount: number;
  status: "active" | "paused" | "completed";
}

export interface Scenario {
  id: string;
  goalId?: string;
  name: string;
  type: ScenarioType;
  monthlyContribution: number;
  expectedReturnPct: number;
  inflationPct: number;
  stressFactorPct?: number;
  isDefault: boolean;
}

export interface ForecastPoint {
  years: number;
  value: number;
  realValue: number;
}

export interface ForecastResult {
  currentCapital: number;
  monthlyContribution: number;
  effectiveReturnRatePct: number;
  points: ForecastPoint[];
  gapToGoal: number;
  progressPct: number;
  onTrack: boolean;
  targetAmount: number;
  targetDate: string;
}

export interface CoachAction {
  id: string;
  weekStart: string;
  title: string;
  description?: string;
  actionType: "save" | "check" | "rebalance" | "review" | "challenge";
  targetValue?: number;
  completed: boolean;
  completedAt?: string;
}

export interface BadgeDefinition {
  slug: BadgeSlug;
  name: string;
  description: string;
  icon: string;
  tier: "basic" | "pro" | "family";
}

export interface EarnedBadge {
  slug: BadgeSlug;
  earnedAt: string;
}

export interface ChallengeDefinition {
  slug: ChallengeSlug;
  name: string;
  description: string;
  durationDays: number;
  tier: SubscriptionTier;
}

export interface ActiveChallenge {
  slug: ChallengeSlug;
  startedAt: string;
  endsAt: string;
  progressPct: number;
  status: "active" | "completed" | "abandoned";
}

export interface UserStats {
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: string;
  level: number;
  completedGoalsCount: number;
  weeklyActionsStreak: number;
}

export interface Subscription {
  tier: SubscriptionTier;
  billingPeriod?: "monthly" | "yearly";
  status: "active" | "canceled" | "past_due" | "trialing";
}

export interface WhatIfPreset {
  id: string;
  label: string;
  description: string;
  icon: string;
  apply: (profile: UserProfile, scenario: Scenario) => Partial<Scenario>;
}

export interface AppState {
  profile: UserProfile | null;
  goals: Goal[];
  activeGoalId: string | null;
  scenarios: Scenario[];
  activeScenarioId: string | null;
  coachActions: CoachAction[];
  stats: UserStats;
  earnedBadges: EarnedBadge[];
  activeChallenge: ActiveChallenge | null;
  subscription: Subscription;
  paywallSeen: boolean;
  ahaMomentShown: boolean;
}

export const LEVEL_NAMES: Record<number, string> = {
  1: "Beginner",
  2: "Active",
  3: "Consistent",
  4: "Strategic",
  5: "Wealth Builder",
};

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  capital: "Рост капитала",
  apartment: "Квартира / жильё",
  education: "Образование",
  retirement: "Пенсия",
  passive_income: "Пассивный доход",
  emergency: "Подушка безопасности",
};

export const RISK_RETURN_MAP: Record<RiskLevel, number> = {
  conservative: 4.5,
  moderate: 7.0,
  aggressive: 9.5,
};
