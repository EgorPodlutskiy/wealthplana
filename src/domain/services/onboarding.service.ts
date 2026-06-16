import { buildStrategies, STRATEGY_RETURN_OFFSETS, type InvestmentStrategy } from "@/domain/constants/strategies";
import {
  futureValueWithReinvestment,
  getCurrentCapital,
  getMonthlyContribution,
} from "@/domain/services/forecast.service";
import type {
  ChartSeriesDef,
  OnboardingCompleteResult,
  OnboardingFormData,
  OnboardingRiskProfile,
  StrategyChartPoint,
  StrategyForecastRow,
} from "@/domain/types/onboarding";
import { LEVEL_NAMES, type Goal, type GoalType, type ReinvestmentFrequency, type UserProfile } from "@/domain/types";
import { formatCurrencyPlain } from "@/lib/utils";

export const DEFAULT_INFLATION_ANNUAL = 7.5;
export const DEFAULT_KEY_RATE_CBR = 14.5;

export const CHART_SAVINGS_ONLY_ID = "savings_only";
export const CHART_INVESTED_ID = "invested";

export const REINVESTMENT_FREQUENCY_LABELS: Record<ReinvestmentFrequency, string> = {
  monthly: "ежемесячно",
  annual: "ежегодно",
};

const RISK_ORDER: OnboardingRiskProfile[] = ["low", "medium", "high"];

/** Вариант 1: только откладывает, без доходности на капитал */
export function forecastSavingsOnly(
  capital0: number,
  monthlyContribution: number,
  months: number
): number {
  return capital0 + monthlyContribution * months;
}

/** Вариант 2: весь капитал в инвестициях, каждый месяц +взнос, доход реинвестируется */
export function forecastWithReinvestment(
  capital0: number,
  monthlyContribution: number,
  annualReturnPct: number,
  months: number,
  frequency: ReinvestmentFrequency = "monthly"
): number {
  if (months <= 0) return capital0;
  return futureValueWithReinvestment(
    capital0,
    monthlyContribution,
    annualReturnPct,
    months,
    0,
    frequency
  );
}

export function buildComparisonChartData(
  capital0: number,
  monthlyContribution: number,
  annualReturnPct: number,
  years = 5,
  frequency: ReinvestmentFrequency = "monthly"
): StrategyChartPoint[] {
  const startYear = new Date().getFullYear();
  const points: StrategyChartPoint[] = [];

  for (let y = 0; y <= years; y++) {
    const months = y * 12;
    points.push({
      year: startYear + y,
      [CHART_SAVINGS_ONLY_ID]: Math.round(
        forecastSavingsOnly(capital0, monthlyContribution, months)
      ),
      [CHART_INVESTED_ID]: Math.round(
        forecastWithReinvestment(
          capital0,
          monthlyContribution,
          annualReturnPct,
          months,
          frequency
        )
      ),
    });
  }

  return points;
}

export function buildChartSeries(
  annualReturnPct: number,
  frequency: ReinvestmentFrequency = "monthly"
): ChartSeriesDef[] {
  const freqLabel = REINVESTMENT_FREQUENCY_LABELS[frequency];
  return [
    {
      id: CHART_SAVINGS_ONLY_ID,
      name: "Только взносы (без инвестиций)",
    },
    {
      id: CHART_INVESTED_ID,
      name: `Взносы + реинвестирование (${annualReturnPct}% годовых, ${freqLabel})`,
      emphasized: true,
    },
  ];
}

function solveYearOfGoal(
  capital0: number,
  annualReturnPct: number,
  monthlyContribution: number,
  targetAmount: number,
  frequency: ReinvestmentFrequency,
  maxYears = 50
): number | null {
  if (capital0 >= targetAmount) return new Date().getFullYear();

  for (let y = 1; y <= maxYears; y++) {
    const value = forecastWithReinvestment(
      capital0,
      monthlyContribution,
      annualReturnPct,
      y * 12,
      frequency
    );
    if (value >= targetAmount) {
      return new Date().getFullYear() + y;
    }
  }
  return null;
}

function buildNextActions(monthlyContribution: number): string[] {
  const extraAmount = Math.max(
    500,
    Math.round((monthlyContribution * 0.1) / 100) * 100
  );
  const extra = formatCurrencyPlain(extraAmount);

  return [
    "Открыть ИИС",
    `Дополнительно внести ${extra} ₽ в этом месяце`,
    `Настроить автоперевод ${extra} ₽ на накопительный счёт`,
    `Отложить ${extra} ₽ в день поступления зарплаты`,
  ];
}

function contributionNeeded(
  capital0: number,
  annualReturnPct: number,
  targetAmount: number,
  yearsToGoal: number,
  frequency: ReinvestmentFrequency
): number {
  if (yearsToGoal <= 0) return 0;
  const months = yearsToGoal * 12;

  const atZero = forecastWithReinvestment(capital0, 0, annualReturnPct, months, frequency);
  if (atZero >= targetAmount) return 0;

  let lo = 0;
  let hi = Math.max(
    Math.ceil((targetAmount - capital0) / months),
    1
  );

  while (
    forecastWithReinvestment(capital0, hi, annualReturnPct, months, frequency) <
    targetAmount
  ) {
    hi *= 2;
    if (hi > 10_000_000) break;
  }

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = forecastWithReinvestment(
      capital0,
      mid,
      annualReturnPct,
      months,
      frequency
    );
    if (value < targetAmount) lo = mid + 1;
    else hi = mid;
  }

  return lo;
}

function deriveHorizon(targetYear: number): string {
  const years = targetYear - new Date().getFullYear();
  if (years <= 3) return "1-3";
  if (years <= 5) return "3-5";
  if (years <= 10) return "5-10";
  return "10+";
}

function filterStrategies(
  riskProfile: OnboardingRiskProfile,
  refinancingRatePct: number
): InvestmentStrategy[] {
  const allowedRisks: OnboardingRiskProfile[] =
    riskProfile === "low"
      ? ["low"]
      : riskProfile === "medium"
        ? ["low", "medium"]
        : ["low", "medium", "high"];

  return buildStrategies(refinancingRatePct).filter((s) =>
    allowedRisks.includes(s.risk)
  );
}

function pickRecommendedStrategy(
  allowed: InvestmentStrategy[],
  userRisk: OnboardingRiskProfile
): InvestmentStrategy {
  const exact = allowed.find((s) => s.risk_profile === userRisk);
  if (exact) return exact;

  const userIdx = RISK_ORDER.indexOf(userRisk);
  return [...allowed].sort((a, b) => {
    const diffA = Math.abs(RISK_ORDER.indexOf(a.risk_profile) - userIdx);
    const diffB = Math.abs(RISK_ORDER.indexOf(b.risk_profile) - userIdx);
    return diffA - diffB;
  })[0]!;
}

const GOAL_TYPE_LABELS_RU: Record<GoalType, string> = {
  capital: "капитал",
  apartment: "квартира",
  education: "образование",
  retirement: "пенсия",
  passive_income: "пассивный доход",
  emergency: "подушка безопасности",
};

function buildGoalSummary(goalType: GoalType, targetAmount: number, targetYear: number): string {
  const typeLabel = GOAL_TYPE_LABELS_RU[goalType];
  const yearsFromNow = targetYear - new Date().getFullYear();
  return `${typeLabel} ${formatCurrencyPlain(targetAmount)} ₽ через ${yearsFromNow} ${yearsLabel(yearsFromNow)}`;
}

function yearsLabel(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return "лет";
  if (mod10 === 1) return "год";
  if (mod10 >= 2 && mod10 <= 4) return "года";
  return "лет";
}

function buildStrategyRow(
  strategy: InvestmentStrategy,
  capital0: number,
  monthlyContribution: number,
  targetAmount: number,
  yearsToGoal: number,
  frequency: ReinvestmentFrequency
): StrategyForecastRow {
  const monthsToGoal = yearsToGoal * 12;
  const forecast1 = Math.round(
    forecastWithReinvestment(
      capital0,
      monthlyContribution,
      strategy.annual_return,
      12,
      frequency
    )
  );
  const forecast3 = Math.round(
    forecastWithReinvestment(
      capital0,
      monthlyContribution,
      strategy.annual_return,
      36,
      frequency
    )
  );
  const forecast5 = Math.round(
    forecastWithReinvestment(
      capital0,
      monthlyContribution,
      strategy.annual_return,
      60,
      frequency
    )
  );
  const forecastAtTarget = Math.round(
    forecastWithReinvestment(
      capital0,
      monthlyContribution,
      strategy.annual_return,
      monthsToGoal,
      frequency
    )
  );
  const gap = Math.max(0, targetAmount - forecastAtTarget);
  const yearOfGoal = solveYearOfGoal(
    capital0,
    strategy.annual_return,
    monthlyContribution,
    targetAmount,
    frequency
  );
  const needed = contributionNeeded(
    capital0,
    strategy.annual_return,
    targetAmount,
    yearsToGoal,
    frequency
  );

  return {
    strategy_id: strategy.id,
    strategy_name: strategy.name,
    annual_return: strategy.annual_return,
    risk: strategy.risk,
    forecast_1_year: forecast1,
    forecast_3_years: forecast3,
    forecast_5_years: forecast5,
    gap_to_goal: gap,
    year_of_goal: yearOfGoal,
    contribution_needed_for_goal_in_target_year: needed,
    contribution_difference: needed - monthlyContribution,
  };
}

export async function mockOnboardingComplete(
  formData: OnboardingFormData
): Promise<OnboardingCompleteResult> {
  await new Promise((resolve) => setTimeout(resolve, 400));

  const inflation_annual = DEFAULT_INFLATION_ANNUAL;
  const key_rate_cbr = DEFAULT_KEY_RATE_CBR;
  const monthly_contribution = Math.max(
    0,
    formData.monthly_income - formData.monthly_expenses
  );
  const current_capital = formData.current_investments + (formData.current_savings ?? 0);
  const currentYear = new Date().getFullYear();
  const yearsToGoal = Math.max(1, formData.target_date - currentYear);
  const risk_profile = formData.risk_profile!;
  const horizon = deriveHorizon(formData.target_date);
  const reinvestment_frequency = formData.reinvestment_frequency;

  const allStrategies = buildStrategies(key_rate_cbr);
  const allowedStrategies = filterStrategies(risk_profile, key_rate_cbr);
  const strategyRows = allStrategies.map((s) =>
    buildStrategyRow(
      s,
      current_capital,
      monthly_contribution,
      formData.target_amount,
      yearsToGoal,
      reinvestment_frequency
    )
  );

  const recommended = pickRecommendedStrategy(allowedStrategies, risk_profile);
  const recommended_strategy = strategyRows.find((r) => r.strategy_id === recommended.id)!;

  const deposit_contribution_needed = contributionNeeded(
    current_capital,
    key_rate_cbr,
    formData.target_amount,
    yearsToGoal,
    reinvestment_frequency
  );

  const next_actions = buildNextActions(monthly_contribution);

  const now = new Date().toISOString();

  return {
    inflation_annual,
    key_rate_cbr,
    reinvestment_frequency,
    monthly_contribution,
    current_capital,
    target_amount: formData.target_amount,
    target_date: formData.target_date,
    goal_type: formData.goal_type,
    goal_summary: buildGoalSummary(
      formData.goal_type,
      formData.target_amount,
      formData.target_date
    ),
    risk_profile,
    horizon,
    strategies: strategyRows,
    recommended_strategy,
    strategy_chart: buildComparisonChartData(
      current_capital,
      monthly_contribution,
      recommended.annual_return,
      Math.max(5, yearsToGoal),
      reinvestment_frequency
    ),
    chart_series: buildChartSeries(recommended.annual_return, reinvestment_frequency),
    deposit_contribution_needed,
    next_actions,
    total_points: 10,
    level: 1,
    level_name: LEVEL_NAMES[1] ?? "Beginner",
    streak: 0,
    badge: {
      badge_key: "first_goal",
      badge_name: "Первая цель",
      badge_icon: "🏆",
      earned_at: now,
    },
  };
}

export interface PlanInsightData {
  target_date: number;
  monthly_contribution: number;
  risk_profile: OnboardingRiskProfile;
  reinvestment_frequency: ReinvestmentFrequency;
  strategies: StrategyForecastRow[];
  recommended_strategy: StrategyForecastRow;
  deposit_contribution_needed: number;
  next_actions: string[];
}

/** Данные для таблиц и блоков после графика (онбординг и дашборд) */
export function buildPlanInsights(
  profile: UserProfile,
  goal: Goal
): PlanInsightData {
  const key_rate_cbr = profile.keyRateCbrPct ?? DEFAULT_KEY_RATE_CBR;
  const monthly_contribution = getMonthlyContribution(profile);
  const current_capital = getCurrentCapital(profile);
  const targetYear = new Date(goal.targetDate).getFullYear();
  const currentYear = new Date().getFullYear();
  const yearsToGoal = Math.max(1, targetYear - currentYear);
  const risk_profile = riskLevelToRiskProfile(profile.riskLevel);
  const reinvestment_frequency = profile.reinvestmentFrequency ?? "monthly";

  const allStrategies = buildStrategies(key_rate_cbr);
  const allowedStrategies = filterStrategies(risk_profile, key_rate_cbr);
  const strategyRows = allStrategies.map((s) =>
    buildStrategyRow(
      s,
      current_capital,
      monthly_contribution,
      goal.targetAmount,
      yearsToGoal,
      reinvestment_frequency
    )
  );

  const recommended = pickRecommendedStrategy(allowedStrategies, risk_profile);
  const recommended_strategy = strategyRows.find(
    (r) => r.strategy_id === recommended.id
  )!;

  const deposit_contribution_needed = contributionNeeded(
    current_capital,
    key_rate_cbr,
    goal.targetAmount,
    yearsToGoal,
    reinvestment_frequency
  );

  return {
    target_date: targetYear,
    monthly_contribution,
    risk_profile,
    reinvestment_frequency,
    strategies: strategyRows,
    recommended_strategy,
    deposit_contribution_needed,
    next_actions: buildNextActions(monthly_contribution),
  };
}

export function riskProfileToRiskLevel(
  profile: OnboardingRiskProfile
): "conservative" | "moderate" | "aggressive" {
  const map = {
    low: "conservative",
    medium: "moderate",
    high: "aggressive",
  } as const;
  return map[profile];
}

export function riskLevelToRiskProfile(
  risk: "conservative" | "moderate" | "aggressive"
): OnboardingRiskProfile {
  const map = {
    conservative: "low",
    moderate: "medium",
    aggressive: "high",
  } as const;
  return map[risk];
}

const RISK_TO_STRATEGY_ID: Record<
  OnboardingRiskProfile,
  keyof typeof STRATEGY_RETURN_OFFSETS
> = {
  low: "conservative",
  medium: "balanced",
  high: "aggressive",
};

/** Годовая доходность рекомендуемой стратегии по ключевой ставке и риск-профилю */
export function annualReturnForRiskProfile(
  keyRateCbr: number,
  riskProfile: OnboardingRiskProfile
): number {
  return (
    keyRateCbr + STRATEGY_RETURN_OFFSETS[RISK_TO_STRATEGY_ID[riskProfile]]
  );
}

export function buildGoalTitle(goalType: GoalType, targetAmount: number): string {
  const label = GOAL_TYPE_LABELS_RU[goalType];
  return `${label.charAt(0).toUpperCase() + label.slice(1)} — ${formatCurrencyPlain(targetAmount)} ₽`;
}
