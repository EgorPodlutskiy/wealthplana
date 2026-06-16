"use client";

import { useMemo } from "react";
import { OnboardingStrategyChart } from "@/components/charts/onboarding-strategy-chart";
import { DashboardPlanEditor } from "@/components/dashboard/dashboard-plan-editor";
import { PlanInsightSections } from "@/components/dashboard/plan-insight-sections";
import { AppShell } from "@/components/layout/app-shell";
import { RequireOnboarding } from "@/components/layout/require-onboarding";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GameProgressBar } from "@/components/ui/game-progress-bar";
import { BADGE_DEFINITIONS } from "@/domain/constants/badges";
import {
  buildChartSeries,
  buildComparisonChartData,
  buildPlanInsights,
} from "@/domain/services/onboarding.service";
import { LEVEL_NAMES } from "@/domain/types";
import { useGoalPlanState } from "@/hooks/use-goal-plan-state";
import { getActiveGoal } from "@/lib/active-goal";
import { formatCurrency } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function DashboardPage() {
  return (
    <RequireOnboarding>
      <DashboardContent />
    </RequireOnboarding>
  );
}

function DashboardContent() {
  const profile = useAppStore((s) => s.profile)!;
  const goals = useAppStore((s) => s.goals);
  const activeGoalId = useAppStore((s) => s.activeGoalId);
  const stats = useAppStore((s) => s.stats);
  const earnedBadges = useAppStore((s) => s.earnedBadges);

  const activeGoal = getActiveGoal(goals, activeGoalId);
  const { forecast } = useGoalPlanState(activeGoal?.id ?? null);
  const targetYear = activeGoal
    ? new Date(activeGoal.targetDate).getFullYear()
    : new Date().getFullYear() + 5;
  const chartYears = Math.max(5, targetYear - new Date().getFullYear());
  const reinvestmentFrequency = profile.reinvestmentFrequency ?? "monthly";
  const strategyChartData = buildComparisonChartData(
    forecast?.currentCapital ?? 0,
    forecast?.monthlyContribution ?? 0,
    forecast?.effectiveReturnRatePct ?? 0,
    chartYears,
    reinvestmentFrequency
  );
  const strategyChartSeries = buildChartSeries(
    forecast?.effectiveReturnRatePct ?? 0,
    reinvestmentFrequency
  );

  const planInsights = useMemo(
    () => (activeGoal ? buildPlanInsights(profile, activeGoal) : null),
    [profile, activeGoal]
  );

  const monthsToGoal = Math.max(1, (targetYear - new Date().getFullYear()) * 12);

  const gamification = useMemo(() => {
    const latestBadge = earnedBadges[earnedBadges.length - 1];
    const badgeDef = BADGE_DEFINITIONS.find((b) => b.slug === latestBadge?.slug);
    const progressStep = forecast
      ? Math.min(10, Math.max(1, Math.ceil(forecast.progressPct / 10)))
      : 1;

    return {
      targetAmount: activeGoal?.targetAmount ?? 0,
      monthsToGoal,
      level: stats.level,
      levelName: LEVEL_NAMES[stats.level] ?? "Beginner",
      streak: stats.currentStreak,
      badgeIcon: badgeDef?.icon ?? "🏆",
      badgeName: badgeDef?.name ?? "Первая цель",
      totalPoints: stats.totalPoints,
      currentStep: progressStep,
    };
  }, [activeGoal, earnedBadges, forecast, monthsToGoal, stats]);

  return (
    <AppShell>
      <section className="w-full space-y-4">
        <Card className="w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-md)]">
          <div
            className="border-b border-border/60 bg-gradient-to-br from-primary-soft/60 via-surface to-surface px-5 py-6 sm:px-8 sm:py-7"
            style={{ paddingLeft: "1.75rem", paddingRight: "1.25rem" }}
          >
            <div style={{ paddingLeft: "0.75rem" }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "baseline",
                  gap: "0.75rem",
                }}
              >
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  Цель
                </p>
                <p className="text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">
                  {formatCurrency(activeGoal?.targetAmount ?? 0)}
                </p>
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "0.625rem",
                  marginTop: "0.5rem",
                }}
              >
                <p className="text-sm text-muted">
                  к {targetYear} году · взнос{" "}
                  {formatCurrency(forecast?.monthlyContribution ?? 0)}/мес
                </p>
                <Badge
                  variant={forecast?.onTrack ? "success" : "warning"}
                  className="w-fit shrink-0"
                >
                  {forecast?.onTrack ? "На пути к цели" : "Нужно ускорить темп"}
                </Badge>
              </div>
            </div>

            {forecast && activeGoal && (
              <div
                className="mt-6"
                style={{ paddingLeft: "0.75rem", paddingRight: "0.75rem" }}
              >
                <p className="mb-2 text-xs text-muted">Прогресс к цели</p>
                <GameProgressBar
                  value={forecast.progressPct}
                  variant={forecast.onTrack ? "success" : "primary"}
                />
              </div>
            )}
          </div>

          <CardContent className="p-5 sm:p-8">
            <p className="mb-1 text-sm font-medium text-foreground">
              Динамика капитала
            </p>
            <p className="mb-4 text-xs text-muted">
              Накопления vs инвестирование до {targetYear} года
            </p>
            <OnboardingStrategyChart
              data={strategyChartData}
              series={strategyChartSeries}
              targetAmount={activeGoal?.targetAmount}
              targetYear={targetYear}
              height={300}
              showGoalStatus={false}
            />
          </CardContent>

          <DashboardPlanEditor embedded />

          {planInsights && (
            <PlanInsightSections
              insights={planInsights}
              gamification={gamification}
              strategyTableEmbedded
              includeSections={["strategy"]}
            />
          )}
        </Card>

        {planInsights && (
          <PlanInsightSections
            insights={planInsights}
            gamification={gamification}
            includeSections={["contribution", "actions", "progress"]}
          />
        )}

      </section>
    </AppShell>
  );
}
