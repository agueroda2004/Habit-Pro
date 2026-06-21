import type { AppState } from "../types";
import type { Habit } from "../types/habit";
import { daysBetween, isScheduledOn, toDateString, rangeOfDays, today } from "../utils/date";
import { isCompletedOn, totalForDate } from "./habitService";

export interface HabitPeriodStat {
  habit: Habit;
  scheduled: number;
  completed: number;
  compliance: number;
  totalMinutes: number;
}

export function habitStatsForRange(state: AppState, habit: Habit, from: Date, to: Date): HabitPeriodStat {
  const period = daysBetween(from, to);
  let scheduled = 0;
  let completed = 0;
  let totalMinutes = 0;
  for (const date of period) {
    if (!isScheduledOn(habit.days, date)) continue;
    if (date > today()) continue;
    scheduled += 1;
    const key = toDateString(date);
    const total = totalForDate(state, habit.id, key);
    if (habit.type === "time") {
      totalMinutes += total;
    }
    if (isCompletedOn(state, habit, key)) completed += 1;
  }
  const compliance = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
  return { habit, scheduled, completed, compliance, totalMinutes };
}

export interface PeriodSummary {
  compliance: number;
  scheduled: number;
  completed: number;
  totalMinutes: number;
  byHabit: HabitPeriodStat[];
}

function buildSummary(state: AppState, from: Date, to: Date): PeriodSummary {
  const habits = state.habits.filter((h) => h.active);
  const byHabit = habits.map((h) => habitStatsForRange(state, h, from, to));
  const scheduled = byHabit.reduce((sum, s) => sum + s.scheduled, 0);
  const completed = byHabit.reduce((sum, s) => sum + s.completed, 0);
  const totalMinutes = byHabit.reduce((sum, s) => sum + s.totalMinutes, 0);
  const compliance = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
  return { compliance, scheduled, completed, totalMinutes, byHabit };
}

export function weeklySummary(state: AppState): PeriodSummary {
  const to = today();
  const from = rangeOfDays(to, 7)[0];
  return buildSummary(state, from, to);
}

export function monthlySummary(state: AppState): PeriodSummary {
  const to = today();
  const from = rangeOfDays(to, 30)[0];
  return buildSummary(state, from, to);
}

export interface HeatmapCell {
  date: string;
  count: number;
  intensity: number;
}

export function buildHeatmap(state: AppState, days: number): HeatmapCell[] {
  const period = rangeOfDays(today(), days);
  return period.map((date) => {
    const key = toDateString(date);
    let count = 0;
    let max = 0;
    for (const habit of state.habits) {
      if (!habit.active) continue;
      if (!isScheduledOn(habit.days, date)) continue;
      const total = totalForDate(state, habit.id, key);
      if (habit.type === "check") {
        if (total > 0) count += 1;
      } else {
        if (habit.goal > 0 && total >= habit.goal) count += 1;
        else if (total > 0) count += total / habit.goal;
      }
      max += 1;
    }
    const intensity = max > 0 ? Math.min(1, count / max) : 0;
    return { date: key, count: Math.round(count * 10) / 10, intensity };
  });
}

export function mostConsistent(state: AppState, limit: number = 5): HabitPeriodStat[] {
  const summary = monthlySummary(state);
  return summary.byHabit
    .filter((s) => s.scheduled > 0)
    .sort((a, b) => b.compliance - a.compliance || b.completed - a.completed)
    .slice(0, limit);
}
