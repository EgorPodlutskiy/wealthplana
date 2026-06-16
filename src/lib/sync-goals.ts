import type { Goal, UserProfile } from "@/domain/types";
import { getCurrentCapital } from "@/domain/services/forecast.service";

/** Синхронизирует currentAmount всех целей с капиталом из профиля */
export function syncGoalsWithProfile(
  goals: Goal[],
  profile: UserProfile
): Goal[] {
  const capital = getCurrentCapital(profile);
  return goals.map((g) => ({ ...g, currentAmount: capital }));
}
