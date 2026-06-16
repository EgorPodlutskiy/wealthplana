"use client";

import { LEVEL_THRESHOLDS } from "@/domain/constants/badges";
import { getLevelName } from "@/domain/services/gamification.service";
import { Progress } from "@/components/ui/progress";

interface LevelProgressCardProps {
  level: number;
  totalPoints: number;
  className?: string;
}

export function LevelProgressCard({
  level,
  totalPoints,
  className,
}: LevelProgressCardProps) {
  const current = LEVEL_THRESHOLDS.find((t) => t.level === level);
  const next = LEVEL_THRESHOLDS.find((t) => t.level === level + 1);
  const min = current?.minPoints ?? 0;
  const max = next?.minPoints ?? min + 200;
  const progress = next
    ? Math.min(100, Math.round(((totalPoints - min) / (max - min)) * 100))
    : 100;

  return (
    <div className={className}>
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-2xl">
          ⭐
        </span>
        <div>
          <p className="text-lg font-semibold text-foreground">
            Уровень {level}: {getLevelName(level)}
          </p>
          {next && (
            <p className="text-sm text-muted">
              До уровня {next.level}: {max - totalPoints} очков
            </p>
          )}
        </div>
      </div>
      <Progress value={progress} indicatorClassName="bg-gradient-to-r from-primary to-success" />
    </div>
  );
}
