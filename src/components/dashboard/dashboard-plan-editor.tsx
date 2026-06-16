"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import {
  ReinvestmentSelector,
  RiskSelector,
} from "@/components/onboarding/risk-horizon-selectors";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  annualReturnForRiskProfile,
  REINVESTMENT_FREQUENCY_LABELS,
  riskLevelToRiskProfile,
} from "@/domain/services/onboarding.service";
import { getMonthlyContribution } from "@/domain/services/forecast.service";
import { GOAL_TYPE_LABELS, type GoalType } from "@/domain/types";
import { getActiveGoal } from "@/lib/active-goal";
import { cn, formatCurrency, formatInputYear, formatPercent } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

function PlanField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <Label className="text-xs text-muted">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export function DashboardPlanEditor({ embedded = false }: { embedded?: boolean }) {
  const [open, setOpen] = useState(false);
  const profile = useAppStore((s) => s.profile)!;
  const goals = useAppStore((s) => s.goals);
  const activeGoalId = useAppStore((s) => s.activeGoalId);
  const activeGoal = getActiveGoal(goals, activeGoalId);
  const updateDashboardPlan = useAppStore((s) => s.updateDashboardPlan);

  if (!activeGoal) return null;

  const riskProfile = riskLevelToRiskProfile(profile.riskLevel);
  const keyRate = profile.keyRateCbrPct ?? 14.5;
  const returnRate =
    profile.annualReturnRatePct ?? annualReturnForRiskProfile(keyRate, riskProfile);
  const monthlyContribution = getMonthlyContribution(profile);
  const targetYear = new Date(activeGoal.targetDate).getFullYear();
  const reinvestmentFrequency = profile.reinvestmentFrequency ?? "monthly";

  const toggleButton = (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      className="flex w-full items-center justify-between gap-3 p-5 text-left transition-colors hover:bg-[var(--border-subtle)]/50 sm:px-8 sm:py-6"
      aria-expanded={open}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">Настройки плана</p>
          <p className="mt-0.5 text-xs text-muted">
            Меняйте параметры — график и прогноз обновятся сразу
          </p>
        </div>
      </div>
      <ChevronDown
        className={cn(
          "h-5 w-5 shrink-0 text-muted transition-transform duration-200",
          open && "rotate-180"
        )}
      />
    </button>
  );

  const editorFields = open && (
    <div className="space-y-4 border-t border-border px-5 pb-5 pt-4 sm:px-8 sm:pb-6">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "0.75rem",
        }}
      >
        <PlanField label="Доход в месяц">
          <MoneyInput
            value={profile.monthlyIncome}
            onChange={(v) => updateDashboardPlan({ monthlyIncome: v })}
          />
        </PlanField>
        <PlanField label="Расходы в месяц">
          <MoneyInput
            value={profile.monthlyExpenses}
            onChange={(v) => updateDashboardPlan({ monthlyExpenses: v })}
          />
        </PlanField>
        <PlanField label="Инвестиции">
          <MoneyInput
            value={profile.currentInvestments}
            onChange={(v) => updateDashboardPlan({ currentInvestments: v })}
          />
        </PlanField>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "0.75rem",
        }}
      >
        <PlanField label="Тип цели">
          <Select
            value={activeGoal.type}
            onValueChange={(v) => updateDashboardPlan({ goalType: v as GoalType })}
          >
            <SelectTrigger className="h-10 text-sm">
              <SelectValue>{GOAL_TYPE_LABELS[activeGoal.type]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(GOAL_TYPE_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </PlanField>
        <PlanField label="Целевая сумма">
          <MoneyInput
            value={activeGoal.targetAmount}
            onChange={(v) => updateDashboardPlan({ targetAmount: v })}
          />
        </PlanField>
        <PlanField label="Год цели">
          <Input
            className="tabular-nums"
            type="text"
            inputMode="numeric"
            value={formatInputYear(targetYear)}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^\d]/g, "");
              if (digits) updateDashboardPlan({ targetYear: Number(digits) });
            }}
          />
        </PlanField>
      </div>

      <PlanField label="Свободный взнос" className="max-w-md">
        <div className="flex h-11 flex-col justify-center rounded-xl bg-[var(--border-subtle)] px-3">
          <p className="text-sm font-semibold tabular-nums">
            {formatCurrency(monthlyContribution)}/мес
          </p>
          <p className="text-[11px] text-muted">
            {formatPercent(returnRate)} ·{" "}
            {REINVESTMENT_FREQUENCY_LABELS[reinvestmentFrequency]}
          </p>
        </div>
      </PlanField>

      <div className="space-y-4">
        <div className="min-w-0 space-y-2">
          <Label className="text-xs text-muted">Риск-профиль</Label>
          <RiskSelector
            value={riskProfile}
            onChange={(v) => updateDashboardPlan({ riskProfile: v })}
          />
        </div>
        <div className="min-w-0 space-y-2">
          <Label className="text-xs text-muted">Реинвестирование</Label>
          <ReinvestmentSelector
            value={reinvestmentFrequency}
            onChange={(v) => updateDashboardPlan({ reinvestmentFrequency: v })}
          />
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return (
      <div
        className="border-t border-border/60"
        style={{ paddingBottom: "0.75rem" }}
      >
        {toggleButton}
        {editorFields}
      </div>
    );
  }

  return (
    <Card className="w-full rounded-3xl border border-border bg-surface shadow-[var(--shadow-sm)]">
      <CardHeader className="p-0">{toggleButton}</CardHeader>
      {editorFields}
    </Card>
  );
}
