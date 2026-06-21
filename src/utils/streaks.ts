import type { Entry } from "../types/entry";
import type { Habit } from "../types/habit";
import { daysBetween, fromDateString, isScheduledOn, toDateString } from "./date";

export interface StreakInfo {
  current: number;
  best: number;
}

interface CompletionDay {
  date: Date;
  scheduled: boolean;
  completed: boolean;
}

function buildCompletionDays(habit: Habit, entries: Entry[], today: Date): CompletionDay[] {
  const start = fromDateString(habit.createdAt.slice(0, 10));
  const period = daysBetween(start, today);
  const daily = new Map<string, number>();

  for (const entry of entries) {
    if (entry.habitId !== habit.id) continue;
    daily.set(entry.date, (daily.get(entry.date) ?? 0) + entry.value);
  }

  return period.map((date) => {
    const scheduled = isScheduledOn(habit.days, date);
    if (!scheduled) {
      return { date, scheduled, completed: false };
    }
    const key = toDateString(date);
    const value = daily.get(key) ?? 0;
    const completed =
      habit.type === "check" ? value > 0 : habit.goal > 0 && value >= habit.goal;
    return { date, scheduled, completed };
  });
}

export function computeStreak(habit: Habit, entries: Entry[], today: Date = new Date()): StreakInfo {
  const days = buildCompletionDays(habit, entries, today);
  if (days.length === 0) return { current: 0, best: 0 };

  let best = 0;
  let running = 0;
  for (const day of days) {
    if (!day.scheduled) continue;
    if (day.completed) {
      running += 1;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }

  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const day = days[i];
    if (!day.scheduled) continue;
    if (!day.completed) break;
    current += 1;
  }

  return { current, best };
}
