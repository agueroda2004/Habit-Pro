import { createContext, useContext } from "react";
import type { AppState } from "../types";

export interface HabitInput {
  name: string;
  description: string;
  type: import("../types/habit").HabitType;
  categoryId: string | null;
  days: import("../types/habit").DayOfWeek[];
  goal: number;
  active: boolean;
}

export interface CategoryInput {
  name: string;
  color: string;
  icon: string;
}

export interface AppContextValue {
  state: AppState;
  habits: import("../types/habit").Habit[];
  categories: import("../types/category").Category[];
  entries: import("../types/entry").Entry[];

  setTheme: (theme: "light" | "dark") => void;

  createHabit: (input: HabitInput) => void;
  updateHabit: (id: string, patch: Partial<HabitInput>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitActive: (id: string) => void;
  duplicateHabit: (id: string) => void;
  toggleCheck: (habitId: string, date: string) => void;
  logTime: (habitId: string, date: string, minutes: number) => void;
  setTimeTotal: (habitId: string, date: string, total: number) => void;
  removeTime: (habitId: string, date: string, minutes: number) => void;

  createCategory: (input: CategoryInput) => void;
  updateCategory: (id: string, patch: CategoryInput) => void;
  deleteCategory: (id: string) => void;

  exportData: () => void;
  previewImport: (text: string) => import("../services/backupService").ImportPreview;
  importData: (text: string) => void;
  resetData: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
