import { useMemo } from "react";
import { useAppContext } from "../context/appContextValue";
import type { Entry } from "../types/entry";
import type { Habit } from "../types/habit";
import { computeStreak } from "../utils/streaks";
import { daysBetween, isScheduledOn, today, toDateString, fromDateString } from "../utils/date";
import { isCompletedOn, totalForDate } from "../services/habitService";

export interface HabitHistoryDay {
  date: string;
  scheduled: boolean;
  total: number;
  completed: boolean;
}

export function useHabitHistory(habit: Habit | null, days: number = 90): HabitHistoryDay[] {
  const { state } = useAppContext();
  return useMemo(() => {
    if (!habit) return [];
    const end = today();
    const startDate = fromDateString(habit.createdAt.slice(0, 10));
    const period = daysBetween(startDate, end).slice(-days);
    return period.map((date) => {
      const key = toDateString(date);
      const scheduled = isScheduledOn(habit.days, date);
      const total = totalForDate(state, habit.id, key);
      const completed = scheduled && isCompletedOn(state, habit, key);
      return { date: key, scheduled, total, completed };
    });
  }, [habit, days, state]);
}

export interface HabitHistorySummary {
  totalDays: number;
  scheduledDays: number;
  completedDays: number;
  skippedDays: number;
  totalMinutes: number;
  compliance: number;
  current: number;
  best: number;
}

const EMPTY_SUMMARY: HabitHistorySummary = {
  totalDays: 0,
  scheduledDays: 0,
  completedDays: 0,
  skippedDays: 0,
  totalMinutes: 0,
  compliance: 0,
  current: 0,
  best: 0,
};

export function useHabitHistorySummary(habit: Habit | null, days: number = 90): HabitHistorySummary {
  const history = useHabitHistory(habit, days);
  const { entries } = useAppContext();
  return useMemo(() => {
    if (!habit) return EMPTY_SUMMARY;
    let scheduled = 0;
    let completed = 0;
    let totalMinutes = 0;
    for (const d of history) {
      if (!d.scheduled) continue;
      scheduled += 1;
      if (d.completed) completed += 1;
      if (habit.type === "time") totalMinutes += d.total;
    }
    const compliance = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
    const { current, best } = computeStreak(habit, entries, today());
    return {
      totalDays: history.length,
      scheduledDays: scheduled,
      completedDays: completed,
      skippedDays: scheduled - completed,
      totalMinutes,
      compliance,
      current,
      best,
    };
  }, [history, habit, entries]);
}

export function useHabitEntries(habit: Habit | null, days: number = 90): Entry[] {
  const { entries } = useAppContext();
  return useMemo(() => {
    if (!habit) return [];
    const end = today();
    const startDate = fromDateString(habit.createdAt.slice(0, 10));
    const period = daysBetween(startDate, end).slice(-days);
    const dates = new Set(period.map((d) => toDateString(d)));
    return entries
      .filter((e) => e.habitId === habit.id && dates.has(e.date))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [habit, days, entries]);
}
