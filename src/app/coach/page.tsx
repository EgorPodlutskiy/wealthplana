"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Flame, Calendar, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { RequireOnboarding } from "@/components/layout/require-onboarding";
import { PointsToast } from "@/components/gamification/points-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CHALLENGE_DEFINITIONS } from "@/domain/constants/challenges";
import { POINTS_CONFIG } from "@/domain/constants/badges";
import { getMonthlyReviewSummary } from "@/domain/services/coach.service";
import { getLevelName, getStreakMessage } from "@/domain/services/gamification.service";
import { TIER_LIMITS } from "@/domain/services/subscription.service";
import { cn, formatCurrency, getWeekStart } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function CoachPage() {
  return (
    <RequireOnboarding>
      <CoachContent />
    </RequireOnboarding>
  );
}

function CoachContent() {
  const profile = useAppStore((s) => s.profile)!;
  const goals = useAppStore((s) => s.goals);
  const coachActions = useAppStore((s) => s.coachActions);
  const stats = useAppStore((s) => s.stats);
  const subscription = useAppStore((s) => s.subscription);
  const activeChallenge = useAppStore((s) => s.activeChallenge);
  const completeCoachAction = useAppStore((s) => s.completeCoachAction);
  const refreshCoachActions = useAppStore((s) => s.refreshCoachActions);
  const startChallenge = useAppStore((s) => s.startChallenge);

  const [toast, setToast] = useState<{ visible: boolean; points: number }>({
    visible: false,
    points: 0,
  });

  useEffect(() => {
    refreshCoachActions();
  }, [refreshCoachActions]);

  const weekStart = getWeekStart();
  const weekActions = coachActions.filter((a) => a.weekStart === weekStart);
  const review = getMonthlyReviewSummary(profile, goals);
  const canChallenge = TIER_LIMITS[subscription.tier].challenges;
  const nextChallenge = CHALLENGE_DEFINITIONS[0];
  const challengeDays = activeChallenge
    ? Math.min(
        30,
        Math.ceil(
          (Date.now() - new Date(activeChallenge.startedAt).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;

  const handleComplete = (id: string) => {
    completeCoachAction(id);
    if (profile.gamificationEnabled) {
      setToast({ visible: true, points: POINTS_CONFIG.weeklyAction });
      setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
    }
  };

  return (
    <AppShell>
      <PointsToast
        points={toast.points}
        message="за действие"
        visible={toast.visible}
      />

      <PageHeader
        title="Наставник"
        description="Твои действия на неделю"
      />

      {profile.gamificationEnabled && (
        <Card className="mb-6 border-warning/30 bg-warning-soft">
          <CardContent className="p-4 text-sm text-warning">
            {getStreakMessage(stats.currentStreak, false)}
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Weekly actions
          </CardTitle>
          <CardDescription>+{POINTS_CONFIG.weeklyAction} очков за каждое действие</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {weekActions.map((action) => (
            <motion.button
              key={action.id}
              layout
              onClick={() => !action.completed && handleComplete(action.id)}
              disabled={action.completed}
              className={cn(
                "flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-all duration-200",
                action.completed
                  ? "border-success/30 bg-success-soft"
                  : "border-border bg-surface hover:border-primary/30 hover:shadow-[var(--shadow-sm)]"
              )}
            >
              <AnimatePresence mode="wait">
                {action.completed ? (
                  <motion.div
                    key="done"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <CheckCircle2 className="h-6 w-6 text-success" />
                  </motion.div>
                ) : (
                  <Circle className="h-6 w-6 text-border" />
                )}
              </AnimatePresence>
              <div className="flex-1">
                <p className={cn("font-medium", action.completed && "text-muted line-through")}>
                  {action.title}
                </p>
                {action.description && (
                  <p className="mt-1 text-sm text-muted">{action.description}</p>
                )}
                {action.completed && profile.gamificationEnabled && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 text-sm font-semibold text-primary"
                  >
                    +{POINTS_CONFIG.weeklyAction} points
                  </motion.p>
                )}
              </div>
            </motion.button>
          ))}
        </CardContent>
      </Card>

      {profile.gamificationEnabled && (
        <Card className="mb-6 border-warning/30">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warning-soft text-3xl">
              🔥
            </div>
            <div>
              <p className="text-xl font-bold">Серия: {stats.currentStreak} дней</p>
              <p className="text-sm text-muted">
                Продолжай — ты на пути к уровню {Math.min(stats.level + 1, 5)}: {getLevelName(Math.min(stats.level + 1, 5))}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Monthly review
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted">Как изменился капитал</p>
            <p className={cn("text-2xl font-bold", review.capitalChange >= 0 ? "text-success" : "text-danger")}>
              {review.capitalChange >= 0 ? "+" : ""}{formatCurrency(review.capitalChange)}
            </p>
          </div>
          {review.goalProgress.map((g) => (
            <div key={g.title} className="flex justify-between text-sm">
              <span>{g.title}</span>
              <span className="font-semibold text-success">{g.progressPct}%</span>
            </div>
          ))}
          <div>
            <p className="mb-2 text-sm font-medium">Что скорректировать</p>
            <ul className="space-y-1">
              {review.suggestions.map((s, i) => (
                <li key={i} className="text-sm text-muted">• {s}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-warning" /> Challenge
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeChallenge ? (
            <div>
              <p className="font-semibold">
                {CHALLENGE_DEFINITIONS.find((c) => c.slug === activeChallenge.slug)?.name}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Progress value={(challengeDays / 30) * 100} className="flex-1" />
                <span className="text-sm font-medium">{challengeDays}/30</span>
              </div>
            </div>
          ) : canChallenge && nextChallenge ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">Твой next challenge: {nextChallenge.name}</p>
                <p className="text-sm text-muted">{nextChallenge.description}</p>
              </div>
              <Button onClick={() => startChallenge(nextChallenge.slug)}>
                Принять challenge
              </Button>
            </div>
          ) : (
            <Button asChild variant="outline">
              <Link href="/pricing">Unlock Challenges</Link>
            </Button>
          )}
          {stats.weeklyActionsStreak >= 4 && (
            <Badge variant="gold" className="mt-4">🛡️ Weekly Warrior</Badge>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
