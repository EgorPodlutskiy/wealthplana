"use client";

import { motion } from "framer-motion";
import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlanInsightSections } from "@/components/dashboard/plan-insight-sections";
import { OnboardingStrategyChart } from "@/components/charts/onboarding-strategy-chart";
import type { OnboardingCompleteResult } from "@/domain/types/onboarding";
import { REINVESTMENT_FREQUENCY_LABELS } from "@/domain/services/onboarding.service";
import { formatCurrency } from "@/lib/utils";

function isGoalReachedAtTarget(
  gapToGoal: number,
  yearOfGoal: number | null,
  targetDate: number
): boolean {
  if (gapToGoal <= 0) return true;
  return yearOfGoal != null && yearOfGoal <= targetDate;
}

interface OnboardingSuccessScreenProps {
  result: OnboardingCompleteResult;
  onGoToDashboard: () => void;
}

export function OnboardingSuccessScreen({
  result,
  onGoToDashboard,
}: OnboardingSuccessScreenProps) {
  const currentYear = new Date().getFullYear();
  const recommended = result.recommended_strategy;
  const monthsToGoal = Math.max(1, (result.target_date - currentYear) * 12);
  const recommendedGoalReached = isGoalReachedAtTarget(
    recommended.gap_to_goal,
    recommended.year_of_goal,
    result.target_date
  );

  const insights = {
    target_date: result.target_date,
    monthly_contribution: result.monthly_contribution,
    risk_profile: result.risk_profile,
    reinvestment_frequency: result.reinvestment_frequency,
    strategies: result.strategies,
    recommended_strategy: result.recommended_strategy,
    deposit_contribution_needed: result.deposit_contribution_needed,
    next_actions: result.next_actions,
  };

  const gamification = {
    targetAmount: result.target_amount,
    monthsToGoal,
    level: result.level,
    levelName: result.level_name,
    streak: result.streak,
    badgeIcon: result.badge.badge_icon,
    badgeName: result.badge.badge_name,
    totalPoints: result.total_points,
    currentStep: 1,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-surface px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-3xl space-y-6"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-success-soft"
          >
            <PartyPopper className="h-8 w-8 text-success" />
          </motion.div>
          <h1 className="text-2xl font-bold md:text-3xl">Твой план создан!</h1>
          {recommendedGoalReached ? (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-success-soft px-4 py-1.5 text-sm font-medium text-success">
              Цель достижима к {recommended.year_of_goal ?? result.target_date} году
            </p>
          ) : (
            <p className="mt-2 text-muted">
              Мы показали, сколько у тебя будет денег через N лет при разных стратегиях.
            </p>
          )}
        </div>

        <Card>
          <CardContent className="space-y-4 p-6">
            <div>
              <p className="text-sm text-muted">Твой текущий капитал</p>
              <p className="text-3xl font-bold tabular-nums">
                {formatCurrency(result.current_capital)}
              </p>
            </div>
            <div className="h-px bg-border" />
            <div>
              <p className="text-sm text-muted">Твоя цель</p>
              <p className="text-lg font-semibold capitalize">{result.goal_summary}</p>
              <p className="mt-1 text-xs text-muted">target_date: {result.target_date}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-muted">
              <span>Инфляция: {result.inflation_annual}%</span>
              <span>Ключевая ставка ЦБ: {result.key_rate_cbr}%</span>
              <span>
                Реинвестирование:{" "}
                {REINVESTMENT_FREQUENCY_LABELS[result.reinvestment_frequency]}
              </span>
              <span>Взнос: {formatCurrency(result.monthly_contribution)}/мес</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Что будет, если ты выберешь вот эти варианты?
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0 pb-2">
            <div className="border-b border-border px-4 py-4 sm:px-6">
              <p className="mb-1 text-xs font-medium text-foreground">
                Сравнение при взносе {formatCurrency(result.monthly_contribution)}/мес
              </p>
              <p className="mb-3 text-xs text-muted">
                Серая линия — просто откладываете без доходности. Фиолетовая — весь капитал
                инвестирован, каждый месяц довносите взнос, доход реинвестируется{" "}
                {REINVESTMENT_FREQUENCY_LABELS[result.reinvestment_frequency]} (
                {recommended.annual_return}% годовых).
              </p>
              <OnboardingStrategyChart
                data={result.strategy_chart}
                series={result.chart_series}
                targetAmount={result.target_amount}
                targetYear={result.target_date}
              />
            </div>
            <PlanInsightSections
              insights={insights}
              gamification={gamification}
              strategyTableEmbedded
              includeSections={["strategy"]}
            />
          </CardContent>
        </Card>

        <PlanInsightSections
          insights={insights}
          gamification={gamification}
          includeSections={["contribution", "actions"]}
        />

        <Button
          size="lg"
          className="h-16 w-full text-lg font-semibold"
          onClick={onGoToDashboard}
        >
          Перейти в дашборд
        </Button>

        <PlanInsightSections
          insights={insights}
          gamification={gamification}
          includeSections={["progress"]}
        />
      </motion.div>
    </div>
  );
}
