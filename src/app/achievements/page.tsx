"use client";

import { AppShell } from "@/components/layout/app-shell";
import { PageHeader, Section } from "@/components/layout/page-header";
import { RequireOnboarding } from "@/components/layout/require-onboarding";
import { LevelProgressCard } from "@/components/gamification/level-progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BADGE_DEFINITIONS } from "@/domain/constants/badges";
import { CHALLENGE_DEFINITIONS } from "@/domain/constants/challenges";
import { getAvailableBadges } from "@/domain/services/gamification.service";
import { cn, formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function AchievementsPage() {
  return (
    <RequireOnboarding>
      <AchievementsContent />
    </RequireOnboarding>
  );
}

function AchievementsContent() {
  const profile = useAppStore((s) => s.profile)!;
  const stats = useAppStore((s) => s.stats);
  const earnedBadges = useAppStore((s) => s.earnedBadges);
  const subscription = useAppStore((s) => s.subscription);
  const activeChallenge = useAppStore((s) => s.activeChallenge);

  const available = getAvailableBadges(subscription.tier);
  const earnedSlugs = new Set(earnedBadges.map((b) => b.slug));

  if (!profile.gamificationEnabled) {
    return (
      <AppShell>
        <PageHeader title="Достижения" description="Бейджи, уровни и streak" />
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted">Геймификация отключена</p>
            <p className="mt-2 text-sm text-muted">Включите в настройках</p>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        title="Достижения"
        description="Бейджи, уровни и streak"
      />

      <Card className="mb-8">
        <CardContent className="p-6">
          <LevelProgressCard level={stats.level} totalPoints={stats.totalPoints} />
        </CardContent>
      </Card>

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <span className="text-4xl">🔥</span>
            <div>
              <p className="text-3xl font-bold tabular-nums">{stats.currentStreak} дней</p>
              <p className="text-sm text-muted">
                Максимальная серия: {stats.longestStreak} дней
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <span className="text-4xl">✨</span>
            <div>
              <p className="text-3xl font-bold tabular-nums">{stats.totalPoints}</p>
              <p className="text-sm text-muted">Всего очков</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Section title={`Мои бейджи (${earnedBadges.length}/${available.length})`}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const earned = earnedSlugs.has(badge.slug);
            const earnedAt = earnedBadges.find((b) => b.slug === badge.slug)?.earnedAt;
            const locked = !earned && !available.some((a) => a.slug === badge.slug);

            return (
              <Card
                key={badge.slug}
                className={cn(
                  earned && "border-primary/20 bg-gradient-to-br from-surface to-primary-soft",
                  locked && "opacity-45"
                )}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <span className={cn("text-4xl", !earned && "grayscale opacity-50")}>
                      {badge.icon}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{badge.name}</h3>
                        {earned && <Badge variant="success">Earned</Badge>}
                        {locked && <Badge variant="outline">Pro</Badge>}
                      </div>
                      <p className="mt-1 text-sm text-muted">{badge.description}</p>
                      {earnedAt && (
                        <p className="mt-2 text-xs text-primary">{formatDate(earnedAt)}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Section>

      <Section title="Челленджи">
        <div className="space-y-3">
          {CHALLENGE_DEFINITIONS.map((ch) => {
            const active = activeChallenge?.slug === ch.slug;
            return (
              <Card key={ch.slug} className={active ? "border-primary/20" : ""}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{ch.name}</p>
                      <p className="text-sm text-muted">{ch.description}</p>
                    </div>
                    <Badge variant={active ? "default" : "secondary"}>
                      {active ? "Active" : "Available"}
                    </Badge>
                  </div>
                  {active && activeChallenge && (
                    <Progress value={activeChallenge.progressPct || 33} className="mt-3" />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Section>
    </AppShell>
  );
}
