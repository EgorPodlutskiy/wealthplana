"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { ScenarioLineChart } from "@/components/charts/scenario-line-chart";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader, Section } from "@/components/layout/page-header";
import { RequireOnboarding } from "@/components/layout/require-onboarding";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoneyInput } from "@/components/ui/money-input";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  computeForecast,
  computeMultiScenarioTrajectory,
  contributionImpact,
  getProfileReturnRate,
  returnRateImpact,
} from "@/domain/services/forecast.service";
import { TIER_LIMITS } from "@/domain/services/subscription.service";
import type { Scenario } from "@/domain/types";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

const SCENARIO_STYLES = {
  base: { label: "Base", color: "bg-primary", border: "border-primary" },
  optimistic: { label: "Optimistic", color: "bg-success", border: "border-success" },
  stress: { label: "Stress", color: "bg-danger", border: "border-danger" },
};

export default function SimulatorPage() {
  return (
    <RequireOnboarding>
      <SimulatorContent />
    </RequireOnboarding>
  );
}

function SimulatorContent() {
  const profile = useAppStore((s) => s.profile)!;
  const goals = useAppStore((s) => s.goals);
  const scenarios = useAppStore((s) => s.scenarios);
  const subscription = useAppStore((s) => s.subscription);
  const setActiveScenario = useAppStore((s) => s.setActiveScenario);
  const updateScenario = useAppStore((s) => s.updateScenario);
  const updateReturnRate = useAppStore((s) => s.updateReturnRate);
  const awardBadgeManual = useAppStore((s) => s.awardBadgeManual);

  const primaryGoal = goals[0] ?? null;
  const [activeType, setActiveType] = useState<"base" | "optimistic" | "stress">("base");
  const activeScenario = scenarios.find((s) => s.type === activeType) ?? scenarios[0]!;
  const [contribution, setContribution] = useState(activeScenario.monthlyContribution);
  const [returnRate, setReturnRate] = useState(
    activeScenario.expectedReturnPct ?? getProfileReturnRate(profile)
  );

  const localScenario: Scenario = useMemo(
    () => ({
      ...activeScenario,
      monthlyContribution: contribution,
      expectedReturnPct: returnRate,
    }),
    [activeScenario, contribution, returnRate]
  );

  const lineData = useMemo(
    () => computeMultiScenarioTrajectory(profile, scenarios, 5),
    [profile, scenarios]
  );

  const contribImpact = useMemo(
    () => contributionImpact(profile, localScenario, primaryGoal, 10),
    [profile, localScenario, primaryGoal]
  );

  const rateImpact = useMemo(
    () => returnRateImpact(profile, localScenario, primaryGoal, returnRate + 1),
    [profile, localScenario, primaryGoal, returnRate]
  );

  const gapByScenario = useMemo(
    () =>
      scenarios.map((s) => ({
        type: s.type,
        gap: computeForecast(profile, s, primaryGoal).gapToGoal,
      })),
    [profile, scenarios, primaryGoal]
  );

  const selectScenario = (type: "base" | "optimistic" | "stress") => {
    setActiveType(type);
    const s = scenarios.find((sc) => sc.type === type);
    if (s) {
      setActiveScenario(s.id);
      setContribution(s.monthlyContribution);
      setReturnRate(s.expectedReturnPct ?? getProfileReturnRate(profile));
    }
    if (type === "stress") awardBadgeManual("business_builder");
  };

  const saveScenario = () => {
    updateScenario(activeScenario.id, {
      monthlyContribution: contribution,
      expectedReturnPct: returnRate,
    });
    if (activeScenario.type === "base") {
      updateReturnRate(returnRate);
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="Сценарии"
        description="Моделируй what-if и сравнивай прогнозы"
      />

      {subscription.tier === "free" && (
        <Card className="mb-6 border-warning/30 bg-warning-soft">
          <CardContent className="flex items-center gap-3 p-4 text-sm">
            <Lock className="h-5 w-5 shrink-0 text-warning" />
            <span>
              Free: 1 сценарий.{" "}
              <Link href="/pricing" className="font-medium text-primary underline">
                Pro
              </Link>{" "}
              — все сценарии.
            </span>
          </CardContent>
        </Card>
      )}

      <div className="mb-6 flex gap-2">
        {(["base", "optimistic", "stress"] as const).map((type) => {
          const style = SCENARIO_STYLES[type];
          const disabled = subscription.tier === "free" && type !== "base";
          const active = activeType === type;
          return (
            <motion.button
              key={type}
              whileTap={{ scale: 0.97 }}
              disabled={disabled}
              onClick={() => !disabled && selectScenario(type)}
              className={cn(
                "flex-1 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all duration-200",
                active
                  ? `${style.border} bg-surface shadow-[var(--shadow-md)]`
                  : "border-border bg-surface text-muted hover:border-primary/30",
                disabled && "opacity-40"
              )}
            >
              <span className={`mr-2 inline-block h-2 w-2 rounded-full ${style.color}`} />
              {style.label}
            </motion.button>
          );
        })}
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>График прогноза</CardTitle>
          <CardDescription>Base · Optimistic · Stress — 0–5 лет</CardDescription>
        </CardHeader>
        <CardContent className="min-w-0">
          <ScenarioLineChart data={lineData} />
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>What if</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label className="mb-2 block">Взнос в месяц</Label>
            <MoneyInput value={contribution} onChange={setContribution} />
          </div>
          <div>
            <Label className="mb-2 block">Ставка роста капитала (% годовых)</Label>
            <Input
              type="number"
              step="0.1"
              min={0}
              max={30}
              value={returnRate}
              onChange={(e) => setReturnRate(Number(e.target.value))}
            />
            <p className="mt-2 text-xs text-muted">
              Доход реинвестируется ежемесячно (compound + рефинансирование).
              Текущая: {formatPercent(returnRate)}
            </p>
          </div>
          <div className="space-y-2 rounded-xl bg-primary-soft p-4">
            <p className="text-sm text-muted">
              +10% к взносу → прогресс{" "}
              <strong className="text-primary">{contribImpact.newProgressPct}%</strong>
              {" "}(+{contribImpact.delta}%)
            </p>
            <p className="text-sm text-muted">
              +1% к ставке → прогресс{" "}
              <strong className="text-primary">{rateImpact.newProgressPct}%</strong>
              {" "}(+{rateImpact.delta}%)
            </p>
          </div>
          <Button onClick={saveScenario} className="w-full">Сохранить сценарий</Button>
        </CardContent>
      </Card>

      <Section title="Осталось до цели">
        <div className="grid gap-4 sm:grid-cols-3">
          {gapByScenario.map(({ type, gap }) => {
            const style = SCENARIO_STYLES[type as keyof typeof SCENARIO_STYLES];
            return (
              <Card key={type}>
                <CardContent className="p-5">
                  <Badge variant="outline" className="mb-2">{style?.label ?? type}</Badge>
                  <p className={cn("text-xl font-bold tabular-nums", gap <= 0 ? "text-success" : "text-warning")}>
                    {gap <= 0 ? "На пути!" : formatCurrency(gap)}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Section>

      <Card className="mt-6 border-primary/10 bg-primary-soft">
        <CardContent className="p-4 text-sm">
          <p className="font-medium text-primary">+10 очков за исследование сценариев</p>
          <p className="text-muted">Переключай сценарии и сохраняй изменения</p>
        </CardContent>
      </Card>
    </AppShell>
  );
}
