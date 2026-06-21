import { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import type { AppState } from "../types";
import { loadState, saveState, clearState } from "../storage/localStorage";
import {
  createHabit as svcCreateHabit,
  updateHabit as svcUpdateHabit,
  deleteHabit as svcDeleteHabit,
  toggleHabitActive as svcToggleActive,
  duplicateHabit as svcDuplicateHabit,
  toggleCheckOn as svcToggleCheckOn,
  logTime as svcLogTime,
  setTimeTotal as svcSetTimeTotal,
  removeTime as svcRemoveTime,
} from "../services/habitService";
import {
  createCategory as svcCreateCategory,
  updateCategory as svcUpdateCategory,
  deleteCategory as svcDeleteCategory,
} from "../services/categoryService";
import { downloadExport, parseImport } from "../services/backupService";
import { AppContext, type AppContextValue, type HabitInput, type CategoryInput } from "./appContextValue";

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    saveState(state);
  }, [state]);

  const setTheme = useCallback((theme: "light" | "dark") => setState((s) => ({ ...s, theme })), []);

  const createHabit = useCallback((input: HabitInput) => setState((s) => svcCreateHabit(s, input)), []);
  const updateHabit = useCallback((id: string, patch: Partial<HabitInput>) => setState((s) => svcUpdateHabit(s, id, patch)), []);
  const deleteHabit = useCallback((id: string) => setState((s) => svcDeleteHabit(s, id)), []);
  const toggleHabitActive = useCallback((id: string) => setState((s) => svcToggleActive(s, id)), []);
  const duplicateHabit = useCallback((id: string) => setState((s) => svcDuplicateHabit(s, id)), []);
  const toggleCheck = useCallback(
    (habitId: string, date: string) =>
      setState((s) => {
        const habit = s.habits.find((h) => h.id === habitId);
        if (!habit) return s;
        return svcToggleCheckOn(s, habit, date).state;
      }),
    [],
  );
  const logTime = useCallback(
    (habitId: string, date: string, minutes: number) =>
      setState((s) => {
        const habit = s.habits.find((h) => h.id === habitId);
        if (!habit) return s;
        return svcLogTime(s, habit, date, minutes).state;
      }),
    [],
  );
  const setTimeTotal = useCallback(
    (habitId: string, date: string, total: number) =>
      setState((s) => {
        const habit = s.habits.find((h) => h.id === habitId);
        if (!habit) return s;
        return svcSetTimeTotal(s, habit, date, total);
      }),
    [],
  );
  const removeTime = useCallback(
    (habitId: string, date: string, minutes: number) =>
      setState((s) => {
        const habit = s.habits.find((h) => h.id === habitId);
        if (!habit) return s;
        return svcRemoveTime(s, habit, date, minutes);
      }),
    [],
  );

  const createCategory = useCallback((input: CategoryInput) => setState((s) => svcCreateCategory(s, input)), []);
  const updateCategory = useCallback(
    (id: string, patch: CategoryInput) => setState((s) => svcUpdateCategory(s, id, patch)),
    [],
  );
  const deleteCategory = useCallback((id: string) => setState((s) => svcDeleteCategory(s, id)), []);

  const exportData = useCallback(() => downloadExport(state), [state]);
  const previewImport = useCallback((text: string) => parseImport(text), []);
  const importData = useCallback((text: string) => {
    const preview = parseImport(text);
    setState(preview.raw);
  }, []);
  const resetData = useCallback(() => {
    clearState();
    setState(loadState());
  }, []);

  const value: AppContextValue = {
    state,
    habits: state.habits,
    categories: state.categories,
    entries: state.entries,
    setTheme,
    createHabit,
    updateHabit,
    deleteHabit,
    toggleHabitActive,
    duplicateHabit,
    toggleCheck,
    logTime,
    setTimeTotal,
    removeTime,
    createCategory,
    updateCategory,
    deleteCategory,
    exportData,
    previewImport,
    importData,
    resetData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
