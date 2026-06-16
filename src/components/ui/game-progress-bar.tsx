"use client";

import "./game-progress-bar.css";
import { cn } from "@/lib/utils";

interface GameProgressBarProps {
  value: number;
  className?: string;
  variant?: "primary" | "success";
  showLabel?: boolean;
}

export function GameProgressBar({
  value,
  className,
  variant = "primary",
  showLabel = true,
}: GameProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const fillWidth = clamped > 0 ? Math.max(clamped, 3) : 0;

  return (
    <div
      className={cn("game-progress-bar", className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "game-progress-fill",
          variant === "success"
            ? "game-progress-fill--success"
            : "game-progress-fill--primary"
        )}
        style={{ width: `${fillWidth}%` }}
      >
        <div className="game-progress-fill-shine" />
      </div>
      {showLabel && (
        <span className="game-progress-label">{clamped}%</span>
      )}
    </div>
  );
}
