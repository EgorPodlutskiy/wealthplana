import type {
  ForecastPoint,
  ForecastResult,
  Goal,
  ReinvestmentFrequency,
  Scenario,
  UserProfile,
} from "@/domain/types";
import { RISK_RETURN_MAP } from "@/domain/types";

const HORIZONS = [1, 3, 5, 10] as const;

function monthsUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  const months =
    (target.getFullYear() - now.getFullYear()) * 12 +
    (target.getMonth() - now.getMonth());
  return Math.max(months, 1);
}

/** Ставка из профиля (fallback по риск-профилю для старых данных) */
export function getProfileReturnRate(profile: UserProfile): number {
  return profile.annualReturnRatePct ?? RISK_RETURN_MAP[profile.riskLevel];
}

/** Ставка сценария или профиля */
export function resolveReturnRate(
  profile: UserProfile,
  scenario: Scenario
): number {
  return scenario.expectedReturnPct ?? getProfileReturnRate(profile);
}

function resolveReinvestmentFrequency(
  profile?: UserProfile | null
): ReinvestmentFrequency {
  return profile?.reinvestmentFrequency ?? "monthly";
}

/**
 * Рост капитала с реинвестированием.
 * monthly: capital[m] = capital[m-1] × (1 + r/12) + contribution
 * annual: раз в год capital = capital × (1 + r) + 12×contribution;
 *         взносы за год не приносят доход внутри года
 */
export function futureValueWithReinvestment(
  principal: number,
  monthlyPayment: number,
  annualReturnPct: number,
  months: number,
  stressFactorPct = 0,
  frequency: ReinvestmentFrequency = "monthly"
): number {
  const effectiveAnnual = annualReturnPct * (1 - stressFactorPct / 100);

  if (frequency === "annual") {
    const annualRate = effectiveAnnual / 100;
    let capital = principal;
    const fullYears = Math.floor(months / 12);
    const remainderMonths = months % 12;

    for (let y = 0; y < fullYears; y++) {
      capital = capital * (1 + annualRate) + monthlyPayment * 12;
    }
    capital += monthlyPayment * remainderMonths;
    return capital;
  }

  const monthlyRate = effectiveAnnual / 100 / 12;
  let capital = principal;
  for (let m = 0; m < months; m++) {
    capital = capital * (1 + monthlyRate) + monthlyPayment;
  }
  return capital;
}

export function getCurrentCapital(profile: UserProfile): number {
  return (
    profile.currentSavings +
    profile.currentInvestments -
    profile.liabilities
  );
}

export function getMonthlyContribution(profile: UserProfile): number {
  return Math.max(profile.monthlyIncome - profile.monthlyExpenses, 0);
}

export function computeForecast(
  profile: UserProfile,
  scenario: Scenario,
  goal: Goal | null
): ForecastResult {
  const currentCapital = getCurrentCapital(profile);
  const monthlyContribution =
    scenario.monthlyContribution ?? getMonthlyContribution(profile);
  const stress = scenario.stressFactorPct ?? 0;
  const returnRate = resolveReturnRate(profile, scenario);
  const frequency = resolveReinvestmentFrequency(profile);

  const points: ForecastPoint[] = HORIZONS.map((years) => {
    const months = years * 12;
    const value = futureValueWithReinvestment(
      currentCapital,
      monthlyContribution,
      returnRate,
      months,
      stress,
      frequency
    );
    const inflationFactor = Math.pow(
      1 + scenario.inflationPct / 100,
      years
    );
    return {
      years,
      value: Math.round(value),
      realValue: Math.round(value / inflationFactor),
    };
  });

  const targetAmount = goal?.targetAmount ?? 0;
  const targetDate = goal?.targetDate ?? "";
  const monthsToGoal = targetDate ? monthsUntil(targetDate) : 60;
  const projectedAtGoal = futureValueWithReinvestment(
    currentCapital,
    monthlyContribution,
    returnRate,
    monthsToGoal,
    stress,
    frequency
  );

  const gapToGoal = targetAmount > 0 ? targetAmount - projectedAtGoal : 0;
  const progressPct =
    targetAmount > 0
      ? Math.min(100, Math.round((currentCapital / targetAmount) * 100))
      : 0;

  return {
    currentCapital,
    monthlyContribution,
    effectiveReturnRatePct: returnRate,
    points,
    gapToGoal: Math.round(gapToGoal),
    progressPct,
    onTrack: gapToGoal <= 0,
    targetAmount,
    targetDate,
  };
}

export function createDefaultScenarios(
  profile: UserProfile,
  goalId?: string
): Scenario[] {
  const baseReturn = getProfileReturnRate(profile);
  const contribution = getMonthlyContribution(profile);

  return [
    {
      id: crypto.randomUUID(),
      goalId,
      name: "Base Case",
      type: "base",
      monthlyContribution: contribution,
      expectedReturnPct: baseReturn,
      inflationPct: 2.5,
      isDefault: true,
    },
    {
      id: crypto.randomUUID(),
      goalId,
      name: "Optimistic",
      type: "optimistic",
      monthlyContribution: contribution * 1.1,
      expectedReturnPct: baseReturn + 2,
      inflationPct: 2.0,
      isDefault: false,
    },
    {
      id: crypto.randomUUID(),
      goalId,
      name: "Stress Test",
      type: "stress",
      monthlyContribution: contribution * 0.85,
      expectedReturnPct: Math.max(baseReturn - 3, 0),
      inflationPct: 4.0,
      stressFactorPct: 25,
      isDefault: false,
    },
  ];
}

export function contributionImpact(
  profile: UserProfile,
  scenario: Scenario,
  goal: Goal | null,
  increasePct: number
): { newProgressPct: number; delta: number } {
  const base = computeForecast(profile, scenario, goal);
  const boosted: Scenario = {
    ...scenario,
    monthlyContribution:
      scenario.monthlyContribution * (1 + increasePct / 100),
  };
  const updated = computeForecast(profile, boosted, goal);
  return {
    newProgressPct: updated.progressPct,
    delta: updated.progressPct - base.progressPct,
  };
}

export function returnRateImpact(
  profile: UserProfile,
  scenario: Scenario,
  goal: Goal | null,
  newRatePct: number
): { newProgressPct: number; delta: number } {
  const base = computeForecast(profile, scenario, goal);
  const updated = computeForecast(
    profile,
    { ...scenario, expectedReturnPct: newRatePct },
    goal
  );
  return {
    newProgressPct: updated.progressPct,
    delta: updated.progressPct - base.progressPct,
  };
}

export function computeYearlyTrajectory(
  profile: UserProfile,
  scenario: Scenario,
  maxYears = 5
): { year: number; value: number }[] {
  const capital = getCurrentCapital(profile);
  const contribution = scenario.monthlyContribution;
  const stress = scenario.stressFactorPct ?? 0;
  const returnRate = resolveReturnRate(profile, scenario);
  const frequency = resolveReinvestmentFrequency(profile);
  const points: { year: number; value: number }[] = [{ year: 0, value: capital }];
  for (let y = 1; y <= maxYears; y++) {
    points.push({
      year: y,
      value: Math.round(
        futureValueWithReinvestment(
          capital,
          contribution,
          returnRate,
          y * 12,
          stress,
          frequency
        )
      ),
    });
  }
  return points;
}

export function computeMultiScenarioTrajectory(
  profile: UserProfile,
  scenarios: Scenario[],
  maxYears = 5
): { year: number; base?: number; optimistic?: number; stress?: number }[] {
  const byType = Object.fromEntries(scenarios.map((s) => [s.type, s]));
  const result: { year: number; base?: number; optimistic?: number; stress?: number }[] = [];
  for (let y = 0; y <= maxYears; y++) {
    const row: { year: number; base?: number; optimistic?: number; stress?: number } = { year: y };
    if (byType.base) {
      const t = computeYearlyTrajectory(profile, byType.base, maxYears);
      row.base = t[y]?.value;
    }
    if (byType.optimistic) {
      const t = computeYearlyTrajectory(profile, byType.optimistic, maxYears);
      row.optimistic = t[y]?.value;
    }
    if (byType.stress) {
      const t = computeYearlyTrajectory(profile, byType.stress, maxYears);
      row.stress = t[y]?.value;
    }
    result.push(row);
  }
  return result;
}

/** Пересчитать взносы сценариев после изменения дохода/расходов */
export function syncScenariosContributions(
  scenarios: Scenario[],
  baseContribution: number
): Scenario[] {
  return scenarios.map((s) => {
    if (s.type === "base") return { ...s, monthlyContribution: baseContribution };
    if (s.type === "optimistic")
      return { ...s, monthlyContribution: baseContribution * 1.1 };
    if (s.type === "stress")
      return { ...s, monthlyContribution: baseContribution * 0.85 };
    return s;
  });
}

/** Пересчитать ставки сценариев после изменения базовой ставки профиля */
export function syncScenariosToReturnRate(
  scenarios: Scenario[],
  baseRate: number
): Scenario[] {
  return scenarios.map((s) => {
    if (s.type === "base") return { ...s, expectedReturnPct: baseRate };
    if (s.type === "optimistic") return { ...s, expectedReturnPct: baseRate + 2 };
    if (s.type === "stress")
      return { ...s, expectedReturnPct: Math.max(baseRate - 3, 0) };
    return s;
  });
}
