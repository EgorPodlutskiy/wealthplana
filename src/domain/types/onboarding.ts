import type { GoalType, ReinvestmentFrequency } from "@/domain/types";
import type { StrategyRiskProfile } from "@/domain/constants/strategies";

export type OnboardingRiskProfile = StrategyRiskProfile;

export interface OnboardingFormData {
  monthly_income: number;
  monthly_expenses: number;
  current_savings: number;
  current_investments: number;
  goal_type: GoalType;
  target_amount: number;
  target_date: number;
  risk_profile: OnboardingRiskProfile | null;
  reinvestment_frequency: ReinvestmentFrequency;
}

export interface StrategyForecastRow {
  strategy_id: string;
  strategy_name: string;
  annual_return: number;
  risk: StrategyRiskProfile;
  forecast_1_year: number;
  forecast_3_years: number;
  forecast_5_years: number;
  gap_to_goal: number;
  year_of_goal: number | null;
  contribution_needed_for_goal_in_target_year: number;
  contribution_difference: number;
}

/** Точка графика: год + значения по ключам серий (savings_only, invested, …) */
export type StrategyChartPoint = {
  year: number;
} & Record<string, number>;

export interface ChartSeriesDef {
  id: string;
  name: string;
  emphasized?: boolean;
}

export interface OnboardingBadge {
  badge_key: string;
  badge_name: string;
  badge_icon: string;
  earned_at: string;
}

export interface OnboardingCompleteResult {
  inflation_annual: number;
  key_rate_cbr: number;
  reinvestment_frequency: ReinvestmentFrequency;
  monthly_contribution: number;
  current_capital: number;
  target_amount: number;
  target_date: number;
  goal_type: GoalType;
  goal_summary: string;
  risk_profile: OnboardingRiskProfile;
  horizon: string;
  strategies: StrategyForecastRow[];
  recommended_strategy: StrategyForecastRow;
  strategy_chart: StrategyChartPoint[];
  chart_series: ChartSeriesDef[];
  deposit_contribution_needed: number;
  next_actions: string[];
  total_points: number;
  level: number;
  level_name: string;
  streak: number;
  badge: OnboardingBadge;
}
