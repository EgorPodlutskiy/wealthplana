import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
  highlight?: boolean;
}

export function StatCard({
  label,
  value,
  hint,
  trend = "neutral",
  className,
  highlight,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-sm)]",
        highlight && "border-primary/20 bg-gradient-to-br from-primary-soft to-surface",
        className
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 text-2xl font-semibold tabular-nums tracking-tight text-foreground sm:text-3xl",
          trend === "up" && "text-success",
          trend === "down" && "text-danger"
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}
