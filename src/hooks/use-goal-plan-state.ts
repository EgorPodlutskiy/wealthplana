"use client";

import { useMemo } from "react";
import { computeForecast } from "@/domain/services/forecast.service";
import type { ForecastResult, Goal, Scenario, UserProfile } from "@/domain/types";
import { useAppStore } from "@/store/use-app-store";

export interface GoalPlanState {
  goal: Goal | null;
  profile: UserProfile | null;
  scenario: Scenario | null;
  forecast: ForecastResult | null;
}

/** Единый источник данных цели для дашборда и списка целей */
export function useGoalPlanState(goalId: string | null): GoalPlanState {
  const profile = useAppStore((s) => s.profile);
  const goal = useAppStore((s) =>
    goalId ? s.goals.find((g) => g.id === goalId) ?? null : null
  );
  const scenarios = useAppStore((s) => s.scenarios);
  const activeScenarioId = useAppStore((s) => s.activeScenarioId);

  const scenario = useMemo(() => {
    if (!goalId) return scenarios[0] ?? null;
    const forGoal = scenarios.find((s) => s.goalId === goalId);
    if (forGoal) return forGoal;
    const active = scenarios.find((s) => s.id === activeScenarioId);
    if (active) return active;
    return scenarios.find((s) => s.isDefault) ?? scenarios[0] ?? null;
  }, [scenarios, goalId, activeScenarioId]);

  const forecast = useMemo(() => {
    if (!profile || !scenario || !goal) return null;
    return computeForecast(profile, scenario, goal);
  }, [profile, scenario, goal]);

  return { goal, profile, scenario, forecast };
}
