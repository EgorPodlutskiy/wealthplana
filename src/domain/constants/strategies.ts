export type StrategyRiskProfile = "low" | "medium" | "high";

export interface InvestmentStrategy {
  id: string;
  name: string;
  risk_profile: StrategyRiskProfile;
  allocation: Record<string, number>;
  annual_return: number;
  risk: StrategyRiskProfile;
}

/** Смещение к ставке рефинансирования (ключевой ставке ЦБ) */
export const STRATEGY_RETURN_OFFSETS: Record<
  "conservative" | "balanced" | "aggressive",
  number
> = {
  conservative: 0,
  balanced: 2,
  aggressive: 4,
};

const STRATEGY_DEFINITIONS: Omit<InvestmentStrategy, "annual_return">[] = [
  {
    id: "conservative",
    name: "Консервативная",
    risk_profile: "low",
    allocation: {
      deposit: 0.6,
      bond_gov: 0.3,
      fund_mm: 0.1,
    },
    risk: "low",
  },
  {
    id: "balanced",
    name: "Сбалансированная",
    risk_profile: "medium",
    allocation: {
      deposit: 0.3,
      bond_gov: 0.2,
      bond_corp: 0.2,
      fund_mm: 0.1,
      etf_index: 0.2,
    },
    risk: "medium",
  },
  {
    id: "aggressive",
    name: "Агрессивная",
    risk_profile: "high",
    allocation: {
      deposit: 0.1,
      bond_gov: 0.1,
      bond_corp: 0.3,
      fund_mm: 0.2,
      etf_index: 0.3,
    },
    risk: "high",
  },
];

/** Доходность: консервативная = ставка рефинансирования, +2% / +4% для остальных */
export function buildStrategies(refinancingRatePct: number): InvestmentStrategy[] {
  return STRATEGY_DEFINITIONS.map((def) => ({
    ...def,
    annual_return:
      refinancingRatePct +
      STRATEGY_RETURN_OFFSETS[def.id as keyof typeof STRATEGY_RETURN_OFFSETS],
  }));
}

/** @deprecated use buildStrategies(keyRate) */
export const STRATEGIES: InvestmentStrategy[] = buildStrategies(14.5);
