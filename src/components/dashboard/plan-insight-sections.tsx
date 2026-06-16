"use client";

import { OnboardingProgressLadder } from "@/components/onboarding/onboarding-progress-ladder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PlanInsightData } from "@/domain/services/onboarding.service";
import { REINVESTMENT_FREQUENCY_LABELS } from "@/domain/services/onboarding.service";
import { cn, formatCurrency } from "@/lib/utils";

const RISK_LABELS: Record<string, string> = {
  low: "низкий",
  medium: "средний",
  high: "высокий",
};

const TABLE_HEAD =
  "bg-[var(--border-subtle)] px-6 py-3.5 text-left text-xs font-medium text-muted first:rounded-l-xl last:rounded-r-xl sm:px-8";
const TABLE_CELL =
  "border-b border-border px-6 py-4 text-sm sm:px-8";
const TABLE_CLASS =
  "w-full min-w-[800px] border-separate border-spacing-x-4 border-spacing-y-0 text-sm sm:border-spacing-x-6";

function isStrategyOutsideProfile(
  strategyRisk: string,
  userRiskProfile: string
): boolean {
  if (userRiskProfile === "high") return false;
  if (userRiskProfile === "medium") return strategyRisk === "high";
  return strategyRisk !== "low";
}

function isGoalReachedAtTarget(
  gapToGoal: number,
  yearOfGoal: number | null,
  targetDate: number
): boolean {
  if (gapToGoal <= 0) return true;
  return yearOfGoal != null && yearOfGoal <= targetDate;
}

export interface PlanGamificationProps {
  targetAmount: number;
  monthsToGoal: number;
  level: number;
  levelName: string;
  streak: number;
  badgeIcon: string;
  badgeName: string;
  totalPoints: number;
  currentStep?: number;
}

interface PlanInsightSectionsProps {
  insights: PlanInsightData;
  gamification: PlanGamificationProps;
  /** Таблица стратегий внутри карточки с графиком (без отдельного Card) */
  strategyTableEmbedded?: boolean;
  /** Какие блоки показать; по умолчанию все */
  includeSections?: Array<"strategy" | "contribution" | "actions" | "progress">;
}

export function PlanInsightSections({
  insights,
  gamification,
  strategyTableEmbedded = false,
  includeSections = ["strategy", "contribution", "actions", "progress"],
}: PlanInsightSectionsProps) {
  const currentYear = new Date().getFullYear();
  const recommended = insights.recommended_strategy;
  const recommendedGoalReached = isGoalReachedAtTarget(
    recommended.gap_to_goal,
    recommended.year_of_goal,
    insights.target_date
  );

  const strategyTable = (
    <>
      <div className="overflow-x-auto pb-2">
        <table className={TABLE_CLASS}>
          <thead>
            <tr>
              <th className={cn(TABLE_HEAD, "min-w-[148px]")}>Стратегия</th>
              <th className={cn(TABLE_HEAD, "min-w-[96px]")}>Доходность</th>
              <th className={cn(TABLE_HEAD, "min-w-[128px]")}>Прогноз 5 лет</th>
              <th className={cn(TABLE_HEAD, "min-w-[128px]")}>Не хватает до цели</th>
              <th className={cn(TABLE_HEAD, "min-w-[88px]")}>Год цели</th>
            </tr>
          </thead>
          <tbody>
            {insights.strategies.map((row) => {
              const isRecommended = row.strategy_id === recommended.strategy_id;
              const isOutsideProfile = isStrategyOutsideProfile(
                row.risk,
                insights.risk_profile
              );
              const goalReached = isGoalReachedAtTarget(
                row.gap_to_goal,
                row.year_of_goal,
                insights.target_date
              );
              return (
                <tr
                  key={row.strategy_id}
                  className={cn(
                    "border-b border-border last:border-0",
                    isRecommended && "bg-primary-soft/60 ring-1 ring-inset ring-primary/30",
                    isOutsideProfile && !isRecommended && "opacity-80"
                  )}
                >
                  <td className={cn(TABLE_CELL, "font-medium")}>
                    {row.strategy_name}
                    {isOutsideProfile && (
                      <span className="ml-2 text-xs font-normal text-muted">
                        (выше профиля)
                      </span>
                    )}
                  </td>
                  <td className={cn(TABLE_CELL, "tabular-nums")}>{row.annual_return}%</td>
                  <td className={cn(TABLE_CELL, "tabular-nums")}>
                    {formatCurrency(row.forecast_5_years)}
                  </td>
                  <td
                    className={cn(
                      TABLE_CELL,
                      "tabular-nums",
                      goalReached ? "font-medium text-success" : "text-warning"
                    )}
                  >
                    {goalReached
                      ? "Цель достигнута!"
                      : formatCurrency(row.gap_to_goal)}
                  </td>
                  <td className={cn(TABLE_CELL, "tabular-nums")}>
                    {row.year_of_goal ?? "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="space-y-2 px-6 pb-4 pt-3 text-sm text-muted">
        <p>
          Рекомендуемая стратегия для твоего риск-профиля (
          {RISK_LABELS[insights.risk_profile]}):{" "}
          <strong className="text-primary">{recommended.strategy_name}</strong>
        </p>
        <p>
          Если ты выберешь эту стратегию, ты достигнешь цели в{" "}
          <strong
            className={cn(
              recommendedGoalReached ? "text-success" : "text-foreground"
            )}
          >
            {recommended.year_of_goal ?? insights.target_date}
          </strong>{" "}
          вместо {currentYear + 5}
        </p>
      </div>
    </>
  );

  return (
    <div className="space-y-4">
      {includeSections.includes("strategy") &&
        (strategyTableEmbedded ? (
          <div
            className="border-t border-border/60"
            style={{ paddingTop: "1.25rem", paddingLeft: "1.25rem", paddingRight: "1.25rem" }}
          >
            {strategyTable}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Что будет, если ты выберешь вот эти варианты?
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0 pb-2">{strategyTable}</CardContent>
          </Card>
        ))}

      {includeSections.includes("contribution") && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Если ты хочешь достичь цели в {insights.target_date} при разных
            стратегиях:
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0 pb-2">
          <table className={TABLE_CLASS}>
            <thead>
              <tr>
                <th className={cn(TABLE_HEAD, "min-w-[148px]")}>Стратегия</th>
                <th className={cn(TABLE_HEAD, "min-w-[128px]")}>Текущий взнос</th>
                <th className={cn(TABLE_HEAD, "min-w-[140px]")}>Нужно для цели</th>
                <th className={cn(TABLE_HEAD, "min-w-[108px]")}>Разница</th>
              </tr>
            </thead>
            <tbody>
              {insights.strategies.map((row) => {
                const isRecommended = row.strategy_id === recommended.strategy_id;
                const isOutsideProfile = isStrategyOutsideProfile(
                  row.risk,
                  insights.risk_profile
                );
                return (
                  <tr
                    key={row.strategy_id}
                    className={cn(
                      "border-b border-border last:border-0",
                      isRecommended && "bg-primary-soft/60 ring-1 ring-inset ring-primary/30",
                      isOutsideProfile && !isRecommended && "opacity-80"
                    )}
                  >
                    <td className={cn(TABLE_CELL, "font-medium")}>
                      {row.strategy_name}
                      {isOutsideProfile && (
                        <span className="ml-2 text-xs font-normal text-muted">
                          (выше профиля)
                        </span>
                      )}
                    </td>
                    <td className={cn(TABLE_CELL, "tabular-nums")}>
                      {formatCurrency(insights.monthly_contribution)}
                    </td>
                    <td className={cn(TABLE_CELL, "tabular-nums")}>
                      {formatCurrency(row.contribution_needed_for_goal_in_target_year)}
                    </td>
                    <td
                      className={cn(
                        TABLE_CELL,
                        "tabular-nums",
                        row.contribution_difference > 0 ? "text-warning" : "text-success"
                      )}
                    >
                      {row.contribution_difference > 0 ? "+" : ""}
                      {formatCurrency(row.contribution_difference)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="space-y-2 px-6 pb-4 pt-3 text-sm text-muted">
            <p>
              При <strong className="text-primary">{recommended.strategy_name}</strong>{" "}
              стратегии тебе нужно докладывать только{" "}
              <strong className="text-foreground">
                {formatCurrency(recommended.contribution_needed_for_goal_in_target_year)}
              </strong>{" "}
              в месяц, а не{" "}
              <strong className="text-foreground">
                {formatCurrency(insights.deposit_contribution_needed)}
              </strong>
            </p>
          </div>
        </CardContent>
      </Card>
      )}

      {includeSections.includes("actions") && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Что ты можешь сделать в этой неделе:</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="space-y-2">
            {insights.next_actions.map((action) => (
              <li
                key={action}
                className="flex items-start gap-3 rounded-xl border border-border bg-[var(--border-subtle)] px-4 py-3 text-sm"
              >
                <span className="mt-0.5 text-primary">•</span>
                {action}
              </li>
            ))}
          </ul>
          <p className="text-sm font-medium text-primary">
            +20 очков за каждую completed action
          </p>
        </CardContent>
      </Card>
      )}

      {includeSections.includes("progress") && (
      <Card className="border-warning/30 bg-warning-soft/30">
        <CardHeader>
          <CardTitle className="text-base">Твой прогресс</CardTitle>
        </CardHeader>
        <OnboardingProgressLadder
          targetAmount={gamification.targetAmount}
          monthsToGoal={gamification.monthsToGoal}
          level={gamification.level}
          levelName={gamification.levelName}
          streak={gamification.streak}
          badgeIcon={gamification.badgeIcon}
          badgeName={gamification.badgeName}
          totalPoints={gamification.totalPoints}
          currentStep={gamification.currentStep ?? 1}
        />
      </Card>
      )}
    </div>
  );
}
