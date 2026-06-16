"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { RequireOnboarding } from "@/components/layout/require-onboarding";
import { Card, CardContent } from "@/components/ui/card";
import { GameProgressBar } from "@/components/ui/game-progress-bar";
import { GOAL_TYPE_LABELS } from "@/domain/types";
import { useGoalPlanState } from "@/hooks/use-goal-plan-state";
import { formatCurrency } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function PlanPage() {
  return (
    <RequireOnboarding>
      <PlanContent />
    </RequireOnboarding>
  );
}

function PlanContent() {
  const goals = useAppStore((s) => s.goals);
  const subscription = useAppStore((s) => s.subscription);

  return (
    <AppShell>
      <PageHeader
        title="Цели"
        description="Прогресс к вашим финансовым целям"
      />

      {goals.length === 0 ? (
        <Card className="rounded-2xl border border-border bg-surface">
          <CardContent className="p-6 text-center text-sm text-muted">
            Целей пока нет. Пройдите онбординг, чтобы создать первую цель.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {goals.map((goal) => (
            <GoalListItem key={goal.id} goalId={goal.id} />
          ))}
        </ul>
      )}

      {subscription.tier === "free" && goals.length > 0 && (
        <p className="mt-6 text-center text-xs text-muted">
          На тарифе{" "}
          <Link href="/pricing" className="font-medium text-primary hover:underline">
            Про
          </Link>{" "}
          можно задать несколько разных целей
        </p>
      )}
    </AppShell>
  );
}

function GoalListItem({ goalId }: { goalId: string }) {
  const router = useRouter();
  const setActiveGoal = useAppStore((s) => s.setActiveGoal);
  const { goal, forecast } = useGoalPlanState(goalId);

  if (!goal) return null;

  const progress = forecast?.progressPct ?? 0;
  const targetYear = new Date(goal.targetDate).getFullYear();
  const currentAmount = forecast?.currentCapital ?? goal.currentAmount;

  const openOnDashboard = () => {
    setActiveGoal(goal.id);
    router.push("/dashboard");
  };

  return (
    <li>
      <button
        type="button"
        onClick={openOnDashboard}
        className="group w-full rounded-2xl text-left transition-transform hover:scale-[1.01] active:scale-[0.99]"
      >
        <Card className="rounded-2xl border border-border bg-surface shadow-[var(--shadow-sm)] transition-colors group-hover:border-primary/30 group-hover:shadow-[var(--shadow-md)]">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-foreground">{goal.title}</h2>
                <p className="mt-0.5 text-sm text-muted">
                  {GOAL_TYPE_LABELS[goal.type]} · к {targetYear} году
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>

            <GameProgressBar
              value={progress}
              variant={forecast?.onTrack ? "success" : "primary"}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="tabular-nums text-muted">
                {formatCurrency(currentAmount)} из {formatCurrency(goal.targetAmount)}
              </span>
              <span className="text-muted">
                {forecast?.onTrack
                  ? "На пути к цели"
                  : `Не хватает ${formatCurrency(Math.max(forecast?.gapToGoal ?? 0, 0))}`}
              </span>
            </div>
          </CardContent>
        </Card>
      </button>
    </li>
  );
}
