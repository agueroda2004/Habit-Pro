import { useMemo } from "react";
import { useAppContext } from "../context/appContextValue";
import { computeStreak } from "../utils/streaks";
import type { StreakInfo } from "../utils/streaks";
import type { Habit } from "../types/habit";
import { today, toDateString } from "../utils/date";

export function useStreaks(habit: Habit | null): StreakInfo {
  const { entries } = useAppContext();
  return useMemo(() => {
    if (!habit) return { current: 0, best: 0 };
    return computeStreak(habit, entries, today());
  }, [habit, entries]);
}

export function useStreakMap(habits: Habit[]): Record<string, StreakInfo> {
  const { entries } = useAppContext();
  return useMemo(() => {
    const ref = today();
    const map: Record<string, StreakInfo> = {};
    for (const habit of habits) {
      map[habit.id] = computeStreak(habit, entries, ref);
    }
    return map;
  }, [habits, entries]);
}

export function useDailyTotal(habitId: string, date: string = toDateString(today())): number {
  const { entries } = useAppContext();
  return useMemo(
    () => entries.filter((e) => e.habitId === habitId && e.date === date).reduce((sum, e) => sum + e.value, 0),
    [entries, habitId, date],
  );
}
