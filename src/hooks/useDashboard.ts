import { useMemo } from "react";
import { useAppContext } from "../context/appContextValue";
import { dayFromDate, dayInfo } from "../constants/days";
import { isScheduledOn, today, toDateString } from "../utils/date";
import { isCompletedOn, totalForDate, progressPercent } from "../services/habitService";
import type { Habit } from "../types/habit";
import type { Category } from "../types/category";
import { getCategory } from "../services/categoryService";

export interface DashboardHabit {
  habit: Habit;
  category: Category | null;
  total: number;
  percent: number;
  completed: boolean;
}

export interface DashboardSummary {
  date: Date;
  dateString: string;
  scheduled: number;
  completed: number;
  pending: number;
  compliance: number;
  totalMinutes: number;
  habits: DashboardHabit[];
}

export function useToday(): Date {
  return today();
}

export function useTodayString(): string {
  return toDateString(today());
}

export function useTodayDayInfo() {
  return dayInfo(dayFromDate(today()));
}

export function useDashboard(): DashboardSummary {
  const { state } = useAppContext();
  return useMemo(() => {
    const date = today();
    const dateString = toDateString(date);
    const candidates = state.habits.filter((h) => h.active && isScheduledOn(h.days, date));
    const items: DashboardHabit[] = candidates.map((habit) => {
      const total = totalForDate(state, habit.id, dateString);
      return {
        habit,
        category: getCategory(state, habit.categoryId),
        total,
        percent: progressPercent(habit, total),
        completed: isCompletedOn(state, habit, dateString),
      };
    });
    const completed = items.filter((i) => i.completed).length;
    const scheduled = items.length;
    const pending = scheduled - completed;
    const totalMinutes = items
      .filter((i) => i.habit.type === "time")
      .reduce((sum, i) => sum + i.total, 0);
    const compliance = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
    return {
      date,
      dateString,
      scheduled,
      completed,
      pending,
      compliance,
      totalMinutes,
      habits: items,
    };
  }, [state]);
}
