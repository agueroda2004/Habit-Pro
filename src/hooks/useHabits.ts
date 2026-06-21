import { useMemo } from "react";
import { useAppContext } from "../context/appContextValue";
import type { Category } from "../types/category";
import type { Habit } from "../types/habit";
import { listCategories, getCategory } from "../services/categoryService";

export interface HabitWithCategory extends Habit {
  category: Category | null;
}

export function useCategories(): Category[] {
  const { state } = useAppContext();
  return useMemo(() => listCategories(state), [state]);
}

export function useCategory(id: string | null): Category | null {
  const { state } = useAppContext();
  return useMemo(() => getCategory(state, id), [state, id]);
}

export function useHabits(): HabitWithCategory[] {
  const { state } = useAppContext();
  return useMemo(() => {
    return state.habits
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "es"))
      .map((habit) => ({
        ...habit,
        category: getCategory(state, habit.categoryId),
      }));
  }, [state]);
}

export function useActiveHabits(): HabitWithCategory[] {
  return useHabits().filter((h) => h.active);
}

export function useHabit(id: string | null): HabitWithCategory | null {
  const habits = useHabits();
  return useMemo(() => (id ? habits.find((h) => h.id === id) ?? null : null), [habits, id]);
}
