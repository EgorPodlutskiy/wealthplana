import type { CoachAction, Goal, UserProfile } from "@/domain/types";
import { generateId, getWeekStart } from "@/lib/utils";

export function generateWeeklyActions(
  profile: UserProfile,
  goals: Goal[]
): CoachAction[] {
  const weekStart = getWeekStart();
  const surplus = Math.max(
    profile.monthlyIncome - profile.monthlyExpenses,
    0
  );
  const saveTarget = Math.round(surplus * 0.1);
  const primaryGoal = goals.find((g) => g.status === "active");

  const actions: Omit<CoachAction, "id">[] = [
    {
      weekStart,
      title: `Save ${saveTarget > 0 ? `$${saveTarget.toLocaleString()}` : "any amount"} this week`,
      description: "Transfer to your savings or investment account",
      actionType: "save",
      targetValue: saveTarget,
      completed: false,
    },
    {
      weekStart,
      title: "Review your monthly expenses",
      description: "Check for subscriptions or costs you can reduce",
      actionType: "check",
      completed: false,
    },
    {
      weekStart,
      title: "Update your current capital",
      description: "Log any changes to savings or investments",
      actionType: "review",
      completed: false,
    },
  ];

  if (primaryGoal) {
    actions.push({
      weekStart,
      title: `Check progress toward "${primaryGoal.title}"`,
      description: `You're at ${Math.round((primaryGoal.currentAmount / primaryGoal.targetAmount) * 100)}% of your goal`,
      actionType: "review",
      completed: false,
    });

    if (profile.riskLevel !== "conservative") {
      actions.push({
        weekStart,
        title: "Review portfolio allocation",
        description: "Ensure your mix matches your risk level",
        actionType: "rebalance",
        completed: false,
      });
    }
  }

  return actions.slice(0, 5).map((a) => ({ ...a, id: generateId() }));
}

export function getNextBestAction(
  actions: CoachAction[]
): CoachAction | null {
  return actions.find((a) => !a.completed && a.weekStart === getWeekStart()) ?? null;
}

export function getMonthlyReviewSummary(
  profile: UserProfile,
  goals: Goal[],
  previousCapital?: number
): {
  capitalChange: number;
  capitalChangePct: number;
  goalProgress: { title: string; progressPct: number }[];
  suggestions: string[];
} {
  const currentCapital =
    profile.currentSavings +
    profile.currentInvestments -
    profile.liabilities;
  const prev = previousCapital ?? currentCapital * 0.97;
  const capitalChange = currentCapital - prev;
  const capitalChangePct = prev > 0 ? (capitalChange / prev) * 100 : 0;

  const goalProgress = goals
    .filter((g) => g.status === "active")
    .map((g) => ({
      title: g.title,
      progressPct: Math.round((g.currentAmount / g.targetAmount) * 100),
    }));

  const suggestions: string[] = [];
  const surplus = profile.monthlyIncome - profile.monthlyExpenses;
  if (surplus < profile.monthlyIncome * 0.1) {
    suggestions.push("Try to increase your savings rate to at least 10% of income.");
  }
  if (goals.some((g) => g.currentAmount / g.targetAmount < 0.25)) {
    suggestions.push("Consider boosting monthly contributions to your primary goal.");
  }
  if (profile.liabilities > profile.currentSavings) {
    suggestions.push("Focus on reducing high-interest debt before increasing risk.");
  }
  if (suggestions.length === 0) {
    suggestions.push("You're on track — keep your weekly coach actions going!");
  }

  return { capitalChange, capitalChangePct, goalProgress, suggestions };
}
