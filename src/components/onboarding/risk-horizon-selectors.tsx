"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { OnboardingRiskProfile } from "@/domain/types/onboarding";
import type { ReinvestmentFrequency } from "@/domain/types";

interface RiskSelectorProps {
  value: OnboardingRiskProfile | null;
  onChange: (v: OnboardingRiskProfile) => void;
}

const RISK_OPTIONS: { id: OnboardingRiskProfile; label: string; sub: string }[] = [
  { id: "low", label: "Low", sub: "Консервативный" },
  { id: "medium", label: "Medium", sub: "Сбалансированный" },
  { id: "high", label: "High", sub: "Агрессивный" },
];

export function RiskSelector({ value, onChange }: RiskSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {RISK_OPTIONS.map((opt) => (
        <motion.button
          key={opt.id}
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onChange(opt.id)}
          className={cn(
            "rounded-xl border-2 p-4 text-center transition-all duration-200",
            value === opt.id
              ? "border-primary bg-primary-soft shadow-[var(--shadow-md)]"
              : "border-border bg-surface hover:border-primary/30"
          )}
        >
          <p className="font-semibold text-foreground">{opt.label}</p>
          <p className="mt-1 text-xs text-muted">{opt.sub}</p>
        </motion.button>
      ))}
    </div>
  );
}

const REINVESTMENT_OPTIONS: {
  id: ReinvestmentFrequency;
  label: string;
  sub: string;
}[] = [
  {
    id: "monthly",
    label: "Ежемесячно",
    sub: "Доход реинвестируется каждый месяц",
  },
  {
    id: "annual",
    label: "Ежегодно",
    sub: "Доход реинвестируется раз в год",
  },
];

export function ReinvestmentSelector({
  value,
  onChange,
}: {
  value: ReinvestmentFrequency;
  onChange: (v: ReinvestmentFrequency) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {REINVESTMENT_OPTIONS.map((opt) => (
        <motion.button
          key={opt.id}
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onChange(opt.id)}
          className={cn(
            "rounded-xl border-2 p-4 text-left transition-all duration-200",
            value === opt.id
              ? "border-primary bg-primary-soft shadow-[var(--shadow-md)]"
              : "border-border bg-surface hover:border-primary/30"
          )}
        >
          <p className="font-semibold text-foreground">{opt.label}</p>
          <p className="mt-1 text-xs text-muted">{opt.sub}</p>
        </motion.button>
      ))}
    </div>
  );
}

interface HorizonSelectorProps {
  value: string | null;
  onChange: (v: string) => void;
}

const HORIZONS = [
  { id: "1-3", label: "1–3 года" },
  { id: "3-5", label: "3–5 лет" },
  { id: "5-10", label: "5–10 лет" },
  { id: "10+", label: "10+ лет" },
];

export function HorizonSelector({ value, onChange }: HorizonSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {HORIZONS.map((h) => (
        <motion.button
          key={h.id}
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onChange(h.id)}
          className={cn(
            "rounded-xl border-2 px-4 py-3 text-sm font-medium transition-all duration-200",
            value === h.id
              ? "border-primary bg-primary-soft text-primary"
              : "border-border bg-surface text-foreground hover:border-primary/30"
          )}
        >
          {h.label}
        </motion.button>
      ))}
    </div>
  );
}
