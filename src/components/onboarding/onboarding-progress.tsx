"use client";

import { cn } from "@/lib/utils";

interface OnboardingProgressProps {
  step: number;
  total?: number;
  className?: string;
}

export function OnboardingProgress({
  step,
  total = 5,
  className,
}: OnboardingProgressProps) {
  const pct = (step / total) * 100;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex justify-between text-xs font-medium text-muted">
        <span>Шаг {step} из {total}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
