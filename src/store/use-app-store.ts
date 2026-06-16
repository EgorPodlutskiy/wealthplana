"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CHALLENGE_DEFINITIONS } from "@/domain/constants/challenges";
import { generateWeeklyActions } from "@/domain/services/coach.service";
import {
  createDefaultScenarios,
  getCurrentCapital,
  getMonthlyContribution,
  syncScenariosContributions,
  syncScenariosToReturnRate,
} from "@/domain/services/forecast.service";
import {
  awardBadge,
  awardPoints,
  checkStreakBadges,
  POINTS_CONFIG,
  recordActivity,
} from "@/domain/services/gamification.service";
import { mockUpgrade, TIER_LIMITS } from "@/domain/services/subscription.service";
import type {
  AppState,
  BadgeSlug,
  ChallengeSlug,
  Goal,
  GoalType,
  ReinvestmentFrequency,
  RiskLevel,
  Scenario,
  SubscriptionTier,
  UserProfile,
} from "@/domain/types";
import type { OnboardingCompleteResult, OnboardingFormData, OnboardingRiskProfile } from "@/domain/types/onboarding";
import {
  annualReturnForRiskProfile,
  buildGoalTitle,
  DEFAULT_KEY_RATE_CBR,
  riskProfileToRiskLevel,
} from "@/domain/services/onboarding.service";
import { generateId, getWeekStart } from "@/lib/utils";
import { syncGoalsWithProfile } from "@/lib/sync-goals";

export interface DashboardPlanInputs {
  monthlyIncome?: number;
  monthlyExpenses?: number;
  currentSavings?: number;
  currentInvestments?: number;
  goalType?: GoalType;
  targetAmount?: number;
  targetYear?: number;
  riskProfile?: OnboardingRiskProfile;
  reinvestmentFrequency?: ReinvestmentFrequency;
}

interface AppActions {
  completeOnboarding: (
    profile: UserProfile,
    goal: {
      type: GoalType;
      title: string;
      targetAmount: number;
      targetDate: string;
      priority: number;
    }
  ) => void;
  completeOnboardingWithResult: (
    form: OnboardingFormData,
    result: OnboardingCompleteResult
  ) => void;
  addGoal: (goal: Omit<Goal, "id" | "currentAmount" | "status">) => boolean;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  addScenario: (scenario: Omit<Scenario, "id">) => boolean;
  updateScenario: (id: string, updates: Partial<Scenario>) => void;
  setActiveScenario: (id: string) => void;
  completeCoachAction: (id: string) => void;
  refreshCoachActions: () => void;
  updateCapital: (savings: number, investments: number) => void;
  updateReturnRate: (annualReturnRatePct: number) => void;
  updateDashboardPlan: (updates: DashboardPlanInputs) => void;
  setActiveGoal: (id: string) => void;
  markAhaMoment: () => void;
  markPaywallSeen: () => void;
  upgradeSubscription: (
    tier: SubscriptionTier,
    billingPeriod: "monthly" | "yearly"
  ) => void;
  toggleGamification: (enabled: boolean) => void;
  startChallenge: (slug: ChallengeSlug) => boolean;
  loadDemoData: () => void;
  resetApp: () => void;
  awardBadgeManual: (slug: BadgeSlug) => void;
}

const initialStats: AppState["stats"] = {
  totalPoints: 0,
  currentStreak: 0,
  longestStreak: 0,
  level: 1,
  completedGoalsCount: 0,
  weeklyActionsStreak: 0,
};

const initialState: AppState = {
  profile: null,
  goals: [],
  activeGoalId: null,
  scenarios: [],
  activeScenarioId: null,
  coachActions: [],
  stats: initialStats,
  earnedBadges: [],
  activeChallenge: null,
  subscription: { tier: "free", status: "active" },
  paywallSeen: false,
  ahaMomentShown: false,
};

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      completeOnboarding: (profile, goalData) => {
        const goal: Goal = {
          id: generateId(),
          ...goalData,
          currentAmount: getCurrentCapital(profile),
          status: "active",
        };
        const scenarios = createDefaultScenarios(profile, goal.id);
        let stats = awardPoints(initialStats, POINTS_CONFIG.onboarding);
        stats = awardPoints(stats, POINTS_CONFIG.firstGoal);
        let badges = awardBadge([], "first_goal");
        badges = awardBadge(badges, "first_forecast");
        stats = awardPoints(stats, POINTS_CONFIG.firstForecast);
        stats = recordActivity(stats);
        badges = checkStreakBadges(badges, stats.currentStreak);
        const coachActions = generateWeeklyActions(profile, [goal]);

        set({
          profile: { ...profile, onboardingCompleted: true },
          goals: [goal],
          activeGoalId: goal.id,
          scenarios,
          activeScenarioId: scenarios[0]?.id ?? null,
          coachActions,
          stats,
          earnedBadges: badges,
        });
      },

      completeOnboardingWithResult: (form, result) => {
        const profile: UserProfile = {
          monthlyIncome: form.monthly_income,
          monthlyExpenses: form.monthly_expenses,
          currentSavings: form.current_savings,
          currentInvestments: form.current_investments,
          liabilities: 0,
          riskLevel: riskProfileToRiskLevel(result.risk_profile),
          annualReturnRatePct: result.recommended_strategy.annual_return,
          inflationAnnualPct: result.inflation_annual,
          keyRateCbrPct: result.key_rate_cbr,
          horizon: result.horizon,
          reinvestmentFrequency: form.reinvestment_frequency,
          gamificationEnabled: true,
          onboardingCompleted: true,
        };

        const goal: Goal = {
          id: generateId(),
          type: form.goal_type,
          title: buildGoalTitle(form.goal_type, form.target_amount),
          targetAmount: form.target_amount,
          targetDate: `${form.target_date}-01-01`,
          priority: 1,
          currentAmount: result.current_capital,
          status: "active",
        };

        const scenarios = createDefaultScenarios(profile, goal.id);
        const stats: AppState["stats"] = {
          ...initialStats,
          totalPoints: result.total_points,
          level: result.level,
          currentStreak: result.streak,
        };
        const earnedBadges = [
          {
            slug: "first_goal" as BadgeSlug,
            earnedAt: result.badge.earned_at,
          },
        ];
        const coachActions = generateWeeklyActions(profile, [goal]);

        set({
          profile,
          goals: [goal],
          activeGoalId: goal.id,
          scenarios,
          activeScenarioId: scenarios[0]?.id ?? null,
          coachActions,
          stats,
          earnedBadges,
          ahaMomentShown: true,
        });
      },

      addGoal: (goalData) => {
        const { goals, subscription, profile, stats, earnedBadges } = get();
        if (goals.length >= TIER_LIMITS[subscription.tier].maxGoals) {
          return false;
        }
        const goal: Goal = {
          id: generateId(),
          ...goalData,
          currentAmount: profile ? getCurrentCapital(profile) : 0,
          status: "active",
        };
        set({ goals: [...goals, goal] });
        if (goals.length === 0) {
          let s = awardPoints(stats, POINTS_CONFIG.firstGoal);
          const b = awardBadge(earnedBadges, "first_goal");
          set({ stats: s, earnedBadges: b });
        }
        return true;
      },

      updateGoal: (id, updates) => {
        const { goals, stats, earnedBadges } = get();
        const updated = goals.map((g) => {
          if (g.id !== id) return g;
          const merged = { ...g, ...updates };
          const pct = merged.currentAmount / merged.targetAmount;
          if (pct >= 0.5 && pct < 1) {
            set({
              earnedBadges: awardBadge(get().earnedBadges, "goal_50"),
            });
          }
          if (pct >= 1) {
            set({
              earnedBadges: awardBadge(get().earnedBadges, "goal_complete"),
              stats: {
                ...get().stats,
                completedGoalsCount: get().stats.completedGoalsCount + 1,
              },
            });
          }
          return merged;
        });
        set({ goals: updated });
      },

      addScenario: (scenarioData) => {
        const { scenarios, subscription } = get();
        if (
          scenarios.length >= TIER_LIMITS[subscription.tier].maxScenarios
        ) {
          return false;
        }
        const scenario: Scenario = {
          id: generateId(),
          ...scenarioData,
        };
        set({ scenarios: [...scenarios, scenario] });
        return true;
      },

      updateScenario: (id, updates) => {
        set({
          scenarios: get().scenarios.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        });
      },

      setActiveScenario: (id) => set({ activeScenarioId: id }),

      completeCoachAction: (id) => {
        const { coachActions, stats, earnedBadges, profile } = get();
        const action = coachActions.find((a) => a.id === id);
        if (!action || action.completed) return;

        const updated = coachActions.map((a) =>
          a.id === id
            ? { ...a, completed: true, completedAt: new Date().toISOString() }
            : a
        );
        let newStats = awardPoints(stats, POINTS_CONFIG.weeklyAction);
        newStats = recordActivity(newStats);
        let badges = checkStreakBadges(earnedBadges, newStats.currentStreak);

        const weekActions = updated.filter(
          (a) => a.weekStart === getWeekStart()
        );
        const allDone = weekActions.every((a) => a.completed);
        if (allDone) {
          newStats = {
            ...newStats,
            weeklyActionsStreak: newStats.weeklyActionsStreak + 1,
          };
          if (newStats.weeklyActionsStreak >= 4) {
            badges = awardBadge(badges, "weekly_warrior");
          }
        }

        set({ coachActions: updated, stats: newStats, earnedBadges: badges });

        if (action.actionType === "save" && profile) {
          const hasDeposit = get().earnedBadges.some(
            (b) => b.slug === "first_deposit"
          );
          if (!hasDeposit) {
            set({
              earnedBadges: awardBadge(get().earnedBadges, "first_deposit"),
              stats: awardPoints(get().stats, POINTS_CONFIG.firstDeposit),
            });
          }
        }
      },

      refreshCoachActions: () => {
        const { profile, goals, coachActions } = get();
        if (!profile) return;
        const weekStart = getWeekStart();
        if (coachActions.some((a) => a.weekStart === weekStart)) return;
        set({
          coachActions: [
            ...coachActions,
            ...generateWeeklyActions(profile, goals),
          ],
        });
      },

      updateCapital: (savings, investments) => {
        const { profile, goals, stats, earnedBadges } = get();
        if (!profile) return;
        const nextProfile = {
          ...profile,
          currentSavings: savings,
          currentInvestments: investments,
        };
        let newStats = recordActivity(stats);
        let badges = checkStreakBadges(earnedBadges, newStats.currentStreak);
        set({
          profile: nextProfile,
          goals: syncGoalsWithProfile(goals, nextProfile),
          stats: newStats,
          earnedBadges: badges,
        });
      },

      updateReturnRate: (annualReturnRatePct) => {
        const { profile, scenarios } = get();
        if (!profile) return;
        const clamped = Math.min(30, Math.max(0, annualReturnRatePct));
        set({
          profile: { ...profile, annualReturnRatePct: clamped },
          scenarios: syncScenariosToReturnRate(scenarios, clamped),
        });
      },

      updateDashboardPlan: (updates) => {
        const { profile, goals, scenarios, activeGoalId } = get();
        if (!profile || goals.length === 0) return;

        const activeGoal = goals.find((g) => g.id === activeGoalId) ?? goals[0]!;
        const keyRate = profile.keyRateCbrPct ?? DEFAULT_KEY_RATE_CBR;
        const nextProfile = { ...profile };

        if (updates.monthlyIncome != null) {
          nextProfile.monthlyIncome = Math.max(0, updates.monthlyIncome);
        }
        if (updates.monthlyExpenses != null) {
          nextProfile.monthlyExpenses = Math.max(0, updates.monthlyExpenses);
        }
        if (updates.currentSavings != null) {
          nextProfile.currentSavings = Math.max(0, updates.currentSavings);
        }
        if (updates.currentInvestments != null) {
          nextProfile.currentInvestments = Math.max(0, updates.currentInvestments);
        }
        if (updates.reinvestmentFrequency != null) {
          nextProfile.reinvestmentFrequency = updates.reinvestmentFrequency;
        }
        if (updates.riskProfile != null) {
          nextProfile.riskLevel = riskProfileToRiskLevel(updates.riskProfile);
          nextProfile.annualReturnRatePct = annualReturnForRiskProfile(
            keyRate,
            updates.riskProfile
          );
        }

        const monthlyContribution = getMonthlyContribution(nextProfile);

        let nextActiveGoal: Goal = { ...activeGoal };
        if (updates.goalType != null) {
          nextActiveGoal.type = updates.goalType;
        }
        if (updates.targetAmount != null) {
          nextActiveGoal.targetAmount = Math.max(0, updates.targetAmount);
        }
        if (updates.goalType != null || updates.targetAmount != null) {
          nextActiveGoal.title = buildGoalTitle(
            nextActiveGoal.type,
            nextActiveGoal.targetAmount
          );
        }
        if (updates.targetYear != null) {
          const minYear = new Date().getFullYear() + 1;
          const maxYear = new Date().getFullYear() + 50;
          const year = Math.min(maxYear, Math.max(minYear, updates.targetYear));
          nextActiveGoal.targetDate = `${year}-01-01`;
        }

        const nextGoals = syncGoalsWithProfile(
          goals.map((g) => (g.id === activeGoal.id ? nextActiveGoal : g)),
          nextProfile
        );

        const returnRate =
          nextProfile.annualReturnRatePct ??
          annualReturnForRiskProfile(keyRate, "medium");

        let nextScenarios = syncScenariosContributions(scenarios, monthlyContribution);
        nextScenarios = syncScenariosToReturnRate(nextScenarios, returnRate);
        nextScenarios = nextScenarios.map((s) =>
          s.goalId === activeGoal.id || (!s.goalId && s.isDefault)
            ? { ...s, goalId: activeGoal.id }
            : s
        );

        set({
          profile: nextProfile,
          goals: nextGoals,
          scenarios: nextScenarios,
        });
      },

      setActiveGoal: (id) => {
        const { goals } = get();
        if (!goals.some((g) => g.id === id)) return;
        set({ activeGoalId: id });
      },

      markAhaMoment: () => set({ ahaMomentShown: true }),

      markPaywallSeen: () => set({ paywallSeen: true }),

      upgradeSubscription: (tier, billingPeriod) => {
        set({ subscription: mockUpgrade(tier, billingPeriod) });
      },

      toggleGamification: (enabled) => {
        const { profile } = get();
        if (profile) {
          set({ profile: { ...profile, gamificationEnabled: enabled } });
        }
      },

      startChallenge: (slug) => {
        const { subscription } = get();
        if (!TIER_LIMITS[subscription.tier].challenges) return false;
        const def = CHALLENGE_DEFINITIONS.find((c) => c.slug === slug);
        if (!def) return false;
        const startedAt = new Date();
        const endsAt = new Date(startedAt);
        endsAt.setDate(endsAt.getDate() + def.durationDays);
        set({
          activeChallenge: {
            slug,
            startedAt: startedAt.toISOString(),
            endsAt: endsAt.toISOString(),
            progressPct: 0,
            status: "active",
          },
        });
        return true;
      },

      loadDemoData: () => {
        const profile: UserProfile = {
          monthlyIncome: 250000,
          monthlyExpenses: 160000,
          currentSavings: 500000,
          currentInvestments: 700000,
          liabilities: 200000,
          riskLevel: "moderate",
          annualReturnRatePct: 7.0,
          gamificationEnabled: true,
          onboardingCompleted: true,
          displayName: "Алекс",
        };
        const goal: Goal = {
          id: generateId(),
          type: "capital",
          title: "Капитал 5 000 000 ₽ через 5 лет",
          targetAmount: 5000000,
          targetDate: "2030-06-01",
          priority: 1,
          currentAmount: 1200000,
          status: "active",
        };
        const goal2: Goal = {
          id: generateId(),
          type: "emergency",
          title: "Подушка безопасности",
          targetAmount: 600000,
          targetDate: "2027-12-01",
          priority: 2,
          currentAmount: 420000,
          status: "active",
        };
        const scenarios = createDefaultScenarios(profile, goal.id);
        let stats: AppState["stats"] = {
          totalPoints: 180,
          currentStreak: 14,
          longestStreak: 21,
          lastActivityDate: new Date().toISOString().split("T")[0],
          level: 3,
          completedGoalsCount: 0,
          weeklyActionsStreak: 3,
        };
        const earnedBadges = [
          { slug: "first_goal" as BadgeSlug, earnedAt: "2026-06-01T10:00:00Z" },
          { slug: "first_forecast" as BadgeSlug, earnedAt: "2026-06-01T10:01:00Z" },
          { slug: "first_deposit" as BadgeSlug, earnedAt: "2026-06-05T14:00:00Z" },
          { slug: "streak_7" as BadgeSlug, earnedAt: "2026-06-10T09:00:00Z" },
          { slug: "goal_50" as BadgeSlug, earnedAt: "2026-06-12T11:00:00Z" },
        ];
        const coachActions = generateWeeklyActions(profile, [goal, goal2]);
        coachActions[0]!.completed = true;

        set({
          profile,
          goals: [goal, goal2],
          activeGoalId: goal.id,
          scenarios,
          activeScenarioId: scenarios[0]?.id ?? null,
          coachActions,
          stats,
          earnedBadges,
          subscription: { tier: "pro", billingPeriod: "yearly", status: "active" },
          ahaMomentShown: true,
          paywallSeen: true,
        });
      },

      resetApp: () => set(initialState),

      awardBadgeManual: (slug) => {
        set({ earnedBadges: awardBadge(get().earnedBadges, slug) });
      },
    }),
    { name: "wealth-plan-storage" }
  )
);
