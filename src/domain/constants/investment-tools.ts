export type InvestmentToolType =
  | "deposit"
  | "bond_gov"
  | "bond_corp"
  | "fund_mm"
  | "etf_index"
  | "etf";

export type ToolRisk = "low" | "medium";
export type ToolLiquidity = "low" | "medium" | "high";

export interface InvestmentTool {
  id: string;
  name: string;
  type: InvestmentToolType;
  annual_return: number;
  risk: ToolRisk;
  liquidity: ToolLiquidity;
  term_years: number | null;
  min_amount: number;
}

export const INVESTMENT_TOOLS: InvestmentTool[] = [
  {
    id: "deposit",
    name: "Депозит (Сбербанк 12 мес)",
    type: "deposit",
    annual_return: 16,
    risk: "low",
    liquidity: "low",
    term_years: 1,
    min_amount: 10000,
  },
  {
    id: "pfiz_26238",
    name: "ОФЗ 26238",
    type: "bond_gov",
    annual_return: 14,
    risk: "low",
    liquidity: "high",
    term_years: 10,
    min_amount: 1000,
  },
  {
    id: "corp_bond_gazprom",
    name: "Корпоративная облигация Газпром Капитал",
    type: "bond_corp",
    annual_return: 18,
    risk: "medium",
    liquidity: "medium",
    term_years: 4,
    min_amount: 1000,
  },
  {
    id: "fund_money_market",
    name: "ПИФ ликвидности ВТБ Деньги",
    type: "fund_mm",
    annual_return: 15,
    risk: "low",
    liquidity: "high",
    term_years: null,
    min_amount: 1000,
  },
  {
    id: "bpif_mosbirja",
    name: "БПИФ на индекс Мосбиржи",
    type: "etf_index",
    annual_return: 12,
    risk: "medium",
    liquidity: "high",
    term_years: null,
    min_amount: 1000,
  },
  {
    id: "etf_spx500",
    name: "ETF на S&P 500 (iShares)",
    type: "etf",
    annual_return: 10,
    risk: "medium",
    liquidity: "high",
    term_years: null,
    min_amount: 1000,
  },
];
