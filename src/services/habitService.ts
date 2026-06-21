import type { AppState } from "../types";
import type { Entry } from "../types/entry";
import type { Habit, HabitType, DayOfWeek } from "../types/habit";
import { createId } from "../utils/id";
import { nowIso } from "../utils/date";
import { ALL_DAYS } from "../constants/days";
import { computeStreak } from "../utils/streaks";

export function listHabits(state: AppState): Habit[] {
  return state.habits.slice().sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function listActiveHabits(state: AppState): Habit[] {
  return listHabits(state).filter((h) => h.active);
}

export function getHabit(state: AppState, id: string): Habit | null {
  return state.habits.find((h) => h.id === id) ?? null;
}

export interface HabitInput {
  name: string;
  description: string;
  type: HabitType;
  categoryId: string | null;
  days: DayOfWeek[];
  goal: number;
  active: boolean;
}

export function createHabit(state: AppState, input: HabitInput): AppState {
  const now = nowIso();
  const habit: Habit = {
    id: createId(),
    name: input.name.trim(),
    description: input.description.trim(),
    type: input.type,
    categoryId: input.categoryId,
    days: input.days.length > 0 ? input.days : [...ALL_DAYS],
    goal: input.type === "time" ? Math.max(0, Math.floor(input.goal)) : 0,
    active: input.active,
    createdAt: now,
    updatedAt: now,
  };
  return { ...state, habits: [...state.habits, habit] };
}

export function updateHabit(state: AppState, id: string, patch: Partial<HabitInput>): AppState {
  return {
    ...state,
    habits: state.habits.map((h) => {
      if (h.id !== id) return h;
      const merged: Habit = {
        ...h,
        name: patch.name?.trim() ?? h.name,
        description: patch.description?.trim() ?? h.description,
        type: patch.type ?? h.type,
        categoryId: patch.categoryId !== undefined ? patch.categoryId : h.categoryId,
        days: patch.days && patch.days.length > 0 ? patch.days : h.days,
        goal: patch.type ? (patch.type === "time" ? Math.max(0, Math.floor(patch.goal ?? h.goal)) : 0) : h.goal,
        active: patch.active !== undefined ? patch.active : h.active,
        updatedAt: nowIso(),
      };
      return merged;
    }),
  };
}

export function toggleHabitActive(state: AppState, id: string): AppState {
  return {
    ...state,
    habits: state.habits.map((h) => (h.id === id ? { ...h, active: !h.active, updatedAt: nowIso() } : h)),
  };
}

export function deleteHabit(state: AppState, id: string): AppState {
  return {
    ...state,
    habits: state.habits.filter((h) => h.id !== id),
    entries: state.entries.filter((e) => e.habitId !== id),
  };
}

export function duplicateHabit(state: AppState, id: string): AppState {
  const original = getHabit(state, id);
  if (!original) return state;
  const now = nowIso();
  const copy: Habit = {
    ...original,
    id: createId(),
    name: `${original.name} (copia)`,
    active: false,
    createdAt: now,
    updatedAt: now,
  };
  return { ...state, habits: [...state.habits, copy] };
}

export function entriesForDate(state: AppState, habitId: string, date: string): Entry[] {
  return state.entries.filter((e) => e.habitId === habitId && e.date === date);
}

export function totalForDate(state: AppState, habitId: string, date: string): number {
  return entriesForDate(state, habitId, date).reduce((sum, e) => sum + e.value, 0);
}

export function isCompletedOn(state: AppState, habit: Habit, date: string): boolean {
  const total = totalForDate(state, habit.id, date);
  if (habit.type === "check") return total > 0;
  return habit.goal > 0 && total >= habit.goal;
}

export function progressPercent(habit: Habit, total: number): number {
  if (habit.type === "check") return total > 0 ? 100 : 0;
  if (habit.goal <= 0) return 0;
  return Math.min(100, Math.round((total / habit.goal) * 100));
}

export interface ToggleResult {
  state: AppState;
  completed: boolean;
}

export function toggleCheckOn(state: AppState, habit: Habit, date: string): ToggleResult {
  const total = totalForDate(state, habit.id, date);
  if (total > 0) {
    const nextEntries = state.entries.filter((e) => !(e.habitId === habit.id && e.date === date));
    return { state: { ...state, entries: nextEntries }, completed: false };
  }
  const entry: Entry = {
    id: createId(),
    habitId: habit.id,
    date,
    value: 1,
    createdAt: nowIso(),
  };
  return { state: { ...state, entries: [...state.entries, entry] }, completed: true };
}

export interface LogTimeResult {
  state: AppState;
  total: number;
}

export function logTime(state: AppState, habit: Habit, date: string, minutes: number): LogTimeResult {
  if (habit.type !== "time" || minutes <= 0) {
    return { state, total: totalForDate(state, habit.id, date) };
  }
  const entry: Entry = {
    id: createId(),
    habitId: habit.id,
    date,
    value: minutes,
    createdAt: nowIso(),
  };
  const next = { ...state, entries: [...state.entries, entry] };
  return { state: next, total: totalForDate(next, habit.id, date) };
}

export function setTimeTotal(state: AppState, habit: Habit, date: string, total: number): AppState {
  if (habit.type !== "time") return state;
  const filtered = state.entries.filter((e) => !(e.habitId === habit.id && e.date === date));
  if (total <= 0) {
    return { ...state, entries: filtered };
  }
  const entry: Entry = {
    id: createId(),
    habitId: habit.id,
    date,
    value: total,
    createdAt: nowIso(),
  };
  return { ...state, entries: [...filtered, entry] };
}

export function removeTime(state: AppState, habit: Habit, date: string, minutes: number): AppState {
  if (habit.type !== "time" || minutes <= 0) return state;
  const todays = entriesForDate(state, habit.id, date);
  const others = state.entries.filter((e) => !(e.habitId === habit.id && e.date === date));
  const sorted = todays.slice().sort((a, b) => b.value - a.value);
  let remaining = minutes;
  const kept: Entry[] = [];
  for (const e of sorted) {
    if (remaining <= 0) {
      kept.push(e);
      continue;
    }
    if (e.value <= remaining) {
      remaining -= e.value;
    } else {
      kept.push({ ...e, value: e.value - remaining });
      remaining = 0;
    }
  }
  return { ...state, entries: [...others, ...kept] };
}

export { computeStreak };
