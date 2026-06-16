"use client";

import Link from "next/link";
import { BADGE_DEFINITIONS } from "@/domain/constants/badges";
import { getLevelName } from "@/domain/services/gamification.service";
import type { EarnedBadge, UserStats } from "@/domain/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface GamificationStripProps {
  stats: UserStats;
  earnedBadges: EarnedBadge[];
  enabled: boolean;
}

export function GamificationStrip({
  stats,
  earnedBadges,
  enabled,
}: GamificationStripProps) {
  if (!enabled) return null;

  const recentBadges = earnedBadges.slice(-3).map((eb) => {
    const def = BADGE_DEFINITIONS.find((b) => b.slug === eb.slug);
    return def ? { ...def, earnedAt: eb.earnedAt } : null;
  }).filter(Boolean);

  return (
    <Card>
      <CardContent className="p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-4 divide-x divide-border">
          <div className="px-2 text-center first:pl-0">
            <p className="text-2xl font-semibold tabular-nums">{stats.currentStreak}</p>
            <p className="mt-1 text-xs text-muted">дней подряд</p>
          </div>
          <div className="px-2 text-center">
            <p className="text-sm font-semibold">Ур. {stats.level}</p>
            <p className="mt-1 text-xs text-muted">{getLevelName(stats.level)}</p>
          </div>
          <div className="px-2 text-center last:pr-0">
            <p className="text-2xl font-semibold tabular-nums">{earnedBadges.length}</p>
            <p className="mt-1 text-xs text-muted">бейджей</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <div className="flex gap-2">
            {recentBadges.length > 0 ? (
              recentBadges.map((b) => (
                <span key={b!.slug} className="text-xl" title={b!.name}>
                  {b!.icon}
                </span>
              ))
            ) : (
              <span className="text-sm text-muted">Пока нет бейджей</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Badge>{stats.totalPoints} очков</Badge>
            <Button asChild variant="ghost" size="sm">
              <Link href="/achievements">Все бейджи</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
