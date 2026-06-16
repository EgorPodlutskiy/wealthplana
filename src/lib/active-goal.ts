import type { Goal } from "@/domain/types";

export function getActiveGoal(
  goals: Goal[],
  activeGoalId: string | null
): Goal | null {
  if (!goals.length) return null;
  if (activeGoalId) {
    const found = goals.find((g) => g.id === activeGoalId);
    if (found) return found;
  }
  return goals[0] ?? null;
}
