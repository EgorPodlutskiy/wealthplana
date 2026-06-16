import {
  BADGE_DEFINITIONS,
  LEVEL_THRESHOLDS,
  POINTS_CONFIG,
} from "@/domain/constants/badges";
import type {
  BadgeSlug,
  EarnedBadge,
  SubscriptionTier,
  UserStats,
} from "@/domain/types";
import { todayISO } from "@/lib/utils";

export function calculateLevel(stats: UserStats): number {
  const { totalPoints, currentStreak, completedGoalsCount } = stats;
  let level = 1;
  for (const threshold of LEVEL_THRESHOLDS) {
    if (totalPoints >= threshold.minPoints) {
      level = threshold.level;
    }
  }
  if (currentStreak >= 30 && level < 4) level = 4;
  if (completedGoalsCount >= 2 && level < 5) level = 5;
  return level;
}

export function getLevelName(level: number): string {
  return LEVEL_THRESHOLDS.find((t) => t.level === level)?.name ?? "Beginner";
}

export function awardPoints(
  stats: UserStats,
  points: number
): UserStats {
  const updated = {
    ...stats,
    totalPoints: stats.totalPoints + points,
  };
  return { ...updated, level: calculateLevel(updated) };
}

export function recordActivity(stats: UserStats): UserStats {
  const today = todayISO();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  let currentStreak = stats.currentStreak;
  if (stats.lastActivityDate === today) {
    return stats;
  } else if (stats.lastActivityDate === yesterdayStr) {
    currentStreak += 1;
  } else {
    currentStreak = 1;
  }

  const updated: UserStats = {
    ...stats,
    currentStreak,
    longestStreak: Math.max(stats.longestStreak, currentStreak),
    lastActivityDate: today,
  };
  return { ...updated, level: calculateLevel(updated) };
}

export function awardBadge(
  earnedBadges: EarnedBadge[],
  slug: BadgeSlug
): EarnedBadge[] {
  if (earnedBadges.some((b) => b.slug === slug)) return earnedBadges;
  return [...earnedBadges, { slug, earnedAt: new Date().toISOString() }];
}

export function checkStreakBadges(
  earnedBadges: EarnedBadge[],
  streak: number
): EarnedBadge[] {
  let badges = earnedBadges;
  if (streak >= 7) badges = awardBadge(badges, "streak_7");
  if (streak >= 30) badges = awardBadge(badges, "streak_30");
  return badges;
}

export function getAvailableBadges(tier: SubscriptionTier) {
  if (tier === "family") return BADGE_DEFINITIONS;
  if (tier === "pro")
    return BADGE_DEFINITIONS.filter((b) => b.tier !== "family");
  return BADGE_DEFINITIONS.filter((b) => b.tier === "basic");
}

export function getStreakMessage(streak: number, wasBroken: boolean): string {
  if (wasBroken) {
    return "You didn't break the chain forever — start again from 1 today.";
  }
  if (streak >= 30) return "Incredible! You're on a 30+ day streak. Keep it up!";
  if (streak >= 7) return "One week strong! Your habits are building wealth.";
  if (streak >= 3) return "Nice momentum — 3 days in a row!";
  return "Complete a coach action today to start your streak.";
}

export { POINTS_CONFIG, BADGE_DEFINITIONS };
