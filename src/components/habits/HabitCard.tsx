import { useState, useEffect } from "react";
import { Plus, Minus, Clock, CheckCircle2, Flame, PencilLine } from "lucide-react";
import type { Habit } from "../../types/habit";
import type { Category } from "../../types/category";
import CategoryIcon from "../ui/CategoryIcon";
import ProgressBar from "../ui/ProgressBar";
import Badge from "../ui/Badge";
import { formatMinutes, formatPercent } from "../../utils/format";
import { useStreaks } from "../../hooks/useStreaks";
import { TIME_INCREMENT_MINUTES } from "../../constants/defaults";

interface HabitCardProps {
  habit: Habit;
  category: Category | null;
  total: number;
  percent: number;
  completed: boolean;
  date: string;
  onToggleCheck: (habitId: string, date: string) => void;
  onAddTime: (habitId: string, date: string, minutes: number) => void;
  onRemoveTime: (habitId: string, date: string, minutes: number) => void;
  onOpenDetail: (habitId: string) => void;
  onOpenTimeLog?: (habitId: string) => void;
}

export default function HabitCard({
  habit,
  category,
  total,
  percent,
  completed,
  date,
  onToggleCheck,
  onAddTime,
  onRemoveTime,
  onOpenDetail,
  onOpenTimeLog,
}: HabitCardProps) {
  const streaks = useStreaks(habit);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (pulse) {
      const t = setTimeout(() => setPulse(false), 400);
      return () => clearTimeout(t);
    }
  }, [pulse]);

  const isTime = habit.type === "time";
  const tone = category?.color ?? "#6366f1";
  const soft = `${tone}1a`;

  return (
    <div
      className={`group flex flex-col gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.02] transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 ${
        completed ? "ring-1 ring-emerald-300/60 dark:ring-emerald-400/20" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: soft, color: tone }}
        >
          <CategoryIcon name={category?.icon ?? "star"} size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">{habit.name}</h3>
            <Badge color={tone}>{isTime ? "Tiempo" : "Completar"}</Badge>
          </div>
          {habit.description && (
            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{habit.description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onOpenDetail(habit.id)}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Ver detalle"
          title="Ver detalle"
        >
          <Flame size={16} />
        </button>
      </div>

      {isTime ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => onOpenTimeLog?.(habit.id)}
              className="-mx-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-left font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-slate-50"
              aria-label="Registrar tiempo"
              title="Registrar tiempo"
            >
              {formatMinutes(total)} / {formatMinutes(habit.goal)}
              <PencilLine size={12} className="text-slate-400" />
            </button>
            <span className="font-medium tabular-nums text-slate-700 dark:text-slate-200">{formatPercent(percent)}</span>
          </div>
          <ProgressBar value={percent} color={tone} />
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onRemoveTime(habit.id, date, TIME_INCREMENT_MINUTES)}
                disabled={total <= 0}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
                aria-label="Restar tiempo"
              >
                <Minus size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddTime(habit.id, date, TIME_INCREMENT_MINUTES);
                  setPulse(true);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white shadow-sm transition hover:opacity-90"
                style={{ backgroundColor: tone }}
                aria-label="Sumar tiempo"
              >
                <Plus size={16} />
              </button>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Clock size={12} />
              {streaks.current} {streaks.current === 1 ? "día" : "días"}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onToggleCheck(habit.id, date);
              setPulse(true);
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
              completed
                ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-slate-50"
            } ${pulse && completed ? "animate-scale-in" : ""}`}
            aria-pressed={completed}
          >
            <CheckCircle2 size={16} className={completed ? "" : "text-slate-400"} />
            {completed ? "Completado" : "Marcar como hecho"}
          </button>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-2 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Flame size={12} />
            {streaks.current}
          </div>
        </div>
      )}

      {streaks.best > streaks.current && (
        <p className="-mt-1 text-[11px] text-slate-400">Mejor racha: {streaks.best} días</p>
      )}
    </div>
  );
}
