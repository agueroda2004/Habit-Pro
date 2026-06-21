import { useMemo } from "react";
import { useHeatmap } from "../../hooks/useStats";
import { useAppContext } from "../../context/appContextValue";
import { toDateString, fromDateString, rangeOfDays, isScheduledOn, today } from "../../utils/date";
import type { Habit } from "../../types/habit";

interface HeatmapProps {
  days?: number;
  habitId?: string;
}

export default function Heatmap({ days = 182, habitId }: HeatmapProps) {
  const globalHeatmap = useHeatmap(days);
  const { state } = useAppContext();

  const cells = useMemo(() => {
    if (!habitId) return globalHeatmap;
    const habit = state.habits.find((h) => h.id === habitId);
    if (!habit) return globalHeatmap;
    return buildHabitHeatmap(habit, state.entries, days);
  }, [globalHeatmap, habitId, state, days]);

  const layout = useMemo(() => layoutHeatmap(cells), [cells]);
  const monthLabels = useMemo(() => buildMonthLabels(layout), [layout]);

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto">
        <div className="inline-flex flex-col gap-1">
          <div className="flex" style={{ paddingLeft: 22 }}>
            {monthLabels.map((label, idx) => (
              <span
                key={`${label.label}-${idx}`}
                style={{ width: label.width * 12 + 2 }}
                className="text-[10px] font-medium uppercase tracking-wide text-slate-400"
              >
                {label.label}
              </span>
            ))}
          </div>
          <div className="flex gap-1">
            <div className="flex flex-col gap-0.5 pt-px text-[10px] font-medium text-slate-400">
              <span className="h-[10px]" />
              <span className="h-[10px]">Lun</span>
              <span className="h-[10px]" />
              <span className="h-[10px]">Mié</span>
              <span className="h-[10px]" />
              <span className="h-[10px]">Vie</span>
              <span className="h-[10px]" />
            </div>
            <div className="flex gap-0.5">
              {layout.map((column, ci) => (
                <div key={ci} className="flex flex-col gap-0.5">
                  {column.map((cell, ri) => {
                    if (!cell) return <span key={ri} className="h-[10px] w-[10px]" />;
                    const intensity = cell.intensity;
                    const bg =
                      intensity === 0
                        ? "bg-slate-200 dark:bg-slate-800"
                        : intensity < 0.34
                        ? "bg-brand-200 dark:bg-brand-500/20"
                        : intensity < 0.67
                        ? "bg-brand-300 dark:bg-brand-500/40"
                        : intensity < 1
                        ? "bg-brand-400 dark:bg-brand-500/60"
                        : "bg-brand-500";
                    return (
                      <span
                        key={ri}
                        title={`${cell.date}: ${cell.count} ${habitId ? "progreso" : "hábitos"}`}
                        className={`h-[10px] w-[10px] rounded-sm ${bg}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500 dark:text-slate-400">
        <span>Menos</span>
        <span className="h-[10px] w-[10px] rounded-sm bg-slate-200 dark:bg-slate-800" />
        <span className="h-[10px] w-[10px] rounded-sm bg-brand-200 dark:bg-brand-500/20" />
        <span className="h-[10px] w-[10px] rounded-sm bg-brand-300 dark:bg-brand-500/40" />
        <span className="h-[10px] w-[10px] rounded-sm bg-brand-400 dark:bg-brand-500/60" />
        <span className="h-[10px] w-[10px] rounded-sm bg-brand-500" />
        <span>Más</span>
      </div>
    </div>
  );
}

interface LayoutCell {
  date: string;
  count: number;
  intensity: number;
}

function layoutHeatmap(cells: { date: string; count: number; intensity: number }[]): (LayoutCell | null)[][] {
  if (cells.length === 0) return [];
  const sorted = cells.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const first = fromDateString(sorted[0].date);
  const dayOffset = (first.getDay() + 6) % 7;
  const padded: (LayoutCell | null)[] = [...Array(dayOffset).fill(null), ...sorted];
  const columns: (LayoutCell | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    columns.push(padded.slice(i, i + 7));
  }
  while (columns.length > 0 && columns[columns.length - 1].every((c) => c === null)) {
    columns.pop();
  }
  return columns;
}

function buildMonthLabels(columns: (LayoutCell | null)[][]): { label: string; width: number }[] {
  const monthsEs = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const labels: { label: string; width: number; month: number }[] = [];
  let current: { label: string; width: number; month: number } | null = null;
  columns.forEach((column, ci) => {
    const firstFilled = column.find((c) => c !== null) as LayoutCell | undefined;
    if (!firstFilled) {
      if (current) current.width += 1;
      return;
    }
    const date = fromDateString(firstFilled.date);
    const month = date.getMonth();
    if (!current || current.month !== month) {
      current = { label: monthsEs[month], width: 1, month };
      labels.push(current);
    } else {
      current.width += 1;
    }
    void ci;
  });
  return labels.map(({ label, width }) => ({ label, width }));
}

function buildHabitHeatmap(habit: Habit, entries: import("../../types/entry").Entry[], days: number) {
  const period = rangeOfDays(today(), days);
  const map = new Map<string, number>();
  for (const e of entries) {
    if (e.habitId !== habit.id) continue;
    map.set(e.date, (map.get(e.date) ?? 0) + e.value);
  }
  return period.map((date) => {
    const key = toDateString(date);
    const total = map.get(key) ?? 0;
    const scheduled = isScheduledOn(habit.days, date);
    let intensity = 0;
    let count = total;
    if (!scheduled) {
      count = 0;
    } else if (habit.type === "check") {
      intensity = total > 0 ? 1 : 0;
    } else if (habit.goal > 0) {
      intensity = Math.min(1, total / habit.goal);
    }
    return { date: key, count, intensity };
  });
}
