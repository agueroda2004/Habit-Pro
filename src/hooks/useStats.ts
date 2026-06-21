import { useMemo } from "react";
import { useAppContext } from "../context/appContextValue";
import { buildHeatmap, monthlySummary, weeklySummary, mostConsistent, type HeatmapCell, type PeriodSummary } from "../services/statsService";

export function useWeeklySummary(): PeriodSummary {
  const { state } = useAppContext();
  return useMemo(() => weeklySummary(state), [state]);
}

export function useMonthlySummary(): PeriodSummary {
  const { state } = useAppContext();
  return useMemo(() => monthlySummary(state), [state]);
}

export function useHeatmap(days: number): HeatmapCell[] {
  const { state } = useAppContext();
  return useMemo(() => buildHeatmap(state, days), [state, days]);
}

export function useMostConsistent(limit: number = 5) {
  const { state } = useAppContext();
  return useMemo(() => mostConsistent(state, limit), [state, limit]);
}
