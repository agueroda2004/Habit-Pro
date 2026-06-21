import { X, Flame, TrendingUp, Calendar, Clock, Target } from "lucide-react";
import { useState } from "react";
import type { Habit } from "../../types/habit";
import type { Category } from "../../types/category";
import CategoryIcon from "../ui/CategoryIcon";
import Badge from "../ui/Badge";
import SegmentedControl from "../ui/SegmentedControl";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";
import Heatmap from "../stats/Heatmap";
import { useHabitHistory, useHabitHistorySummary, useHabitEntries } from "../../hooks/useHabitHistory";
import { useStreaks } from "../../hooks/useStreaks";
import { useAppContext } from "../../context/appContextValue";
import { formatMinutes, formatPercent } from "../../utils/format";
import { formatDayMonth, fromDateString } from "../../utils/date";
import { MAX_GOAL_MINUTES, TIME_INCREMENT_MINUTES } from "../../constants/defaults";
import { Input } from "../ui/Input";
import Button from "../ui/Button";
import { Plus, Minus, History as HistoryIcon } from "lucide-react";

interface HabitDetailModalProps {
  open: boolean;
  onClose: () => void;
  habit: Habit | null;
  category: Category | null;
}

type Range = "30" | "90" | "365";

export default function HabitDetailModal({ open, onClose, habit, category }: HabitDetailModalProps) {
  const [range, setRange] = useState<Range>("30");
  const days = Number(range);
  const summary = useHabitHistorySummary(habit, days);
  const streaks = useStreaks(habit);
  const history = useHabitHistory(habit, days);
  const entries = useHabitEntries(habit, days);
  const { logTime, removeTime, setTimeTotal } = useAppContext();
  const [manual, setManual] = useState<string>("");

  if (!habit) return null;

  const tone = category?.color ?? "#6366f1";
  const isTime = habit.type === "time";

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none hidden"}`} aria-hidden={!open}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed inset-0 flex items-end justify-center sm:items-center">
        <div className="relative z-10 m-0 flex h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl animate-scale-in sm:m-4 sm:h-[88vh] sm:rounded-2xl dark:bg-slate-900">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
            <div className="flex min-w-0 items-start gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${tone}1a`, color: tone }}
              >
                <CategoryIcon name={category?.icon ?? "star"} size={20} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-slate-50">{habit.name}</h2>
                  <Badge color={tone}>{isTime ? "Tiempo" : "Completar"}</Badge>
                </div>
                {habit.description && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{habit.description}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <SummaryStat
                icon={<Flame size={14} />}
                label="Racha actual"
                value={`${streaks.current} días`}
                tone="brand"
              />
              <SummaryStat
                icon={<TrendingUp size={14} />}
                label="Mejor racha"
                value={`${streaks.best} días`}
                tone="success"
              />
              <SummaryStat
                icon={<Target size={14} />}
                label="Cumplimiento"
                value={`${summary.compliance}%`}
                hint={`${summary.completedDays}/${summary.scheduledDays} días`}
                tone="warning"
              />
              <SummaryStat
                icon={isTime ? <Clock size={14} /> : <Calendar size={14} />}
                label={isTime ? "Tiempo total" : "Días hechos"}
                value={isTime ? formatMinutes(summary.totalMinutes) : `${summary.completedDays}`}
                tone="neutral"
              />
            </div>

            <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">Periodo</span>
                <SegmentedControl<Range>
                  value={range}
                  onChange={setRange}
                  options={[
                    { value: "30", label: "30 días" },
                    { value: "90", label: "90 días" },
                    { value: "365", label: "1 año" },
                  ]}
                />
              </div>
              {isTime && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Progreso medio</span>
                    <span className="font-medium tabular-nums text-slate-700 dark:text-slate-200">
                      {formatPercent(summary.compliance)}
                    </span>
                  </div>
                  <ProgressBar value={summary.compliance} color={tone} />
                </div>
              )}
            </div>

            <div className="mt-5">
              <Heatmap days={days} habitId={habit.id} />
            </div>

            {isTime && (
              <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Ajustar tiempo manualmente</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Define los minutos registrados en una fecha específica.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <Input
                    label="Fecha"
                    type="date"
                    id="manual-date"
                    className="sm:flex-1"
                    defaultValue={new Date().toISOString().slice(0, 10)}
                  />
                  <Input
                    label="Minutos"
                    type="number"
                    min={0}
                    max={MAX_GOAL_MINUTES}
                    value={manual}
                    onChange={(e) => setManual(e.target.value)}
                    placeholder="0"
                    className="sm:w-32"
                  />
                  <Button
                    onClick={() => {
                      const date = (document.getElementById("manual-date") as HTMLInputElement | null)?.value;
                      if (!date) return;
                      const total = Math.max(0, Math.min(MAX_GOAL_MINUTES, Number(manual) || 0));
                      setTimeTotal(habit.id, date, total);
                      setManual("");
                    }}
                  >
                    Aplicar
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    leftIcon={<Minus size={14} />}
                    onClick={() => {
                      const date = (document.getElementById("manual-date") as HTMLInputElement | null)?.value;
                      if (date) removeTime(habit.id, date, TIME_INCREMENT_MINUTES);
                    }}
                  >
                    {TIME_INCREMENT_MINUTES} min
                  </Button>
                  <Button
                    leftIcon={<Plus size={14} />}
                    onClick={() => {
                      const date = (document.getElementById("manual-date") as HTMLInputElement | null)?.value;
                      if (date) logTime(habit.id, date, TIME_INCREMENT_MINUTES);
                    }}
                  >
                    {TIME_INCREMENT_MINUTES} min
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Historial reciente</h3>
                <HistoryIcon size={14} className="text-slate-400" />
              </div>
              {history.length === 0 && <EmptyState title="Sin historial" description="Aún no hay días registrados." />}
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {history
                  .slice()
                  .reverse()
                  .slice(0, 14)
                  .map((d) => (
                    <li key={d.date} className="flex items-center justify-between py-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            d.completed
                              ? "bg-emerald-500"
                              : d.scheduled
                              ? "bg-rose-400"
                              : "bg-slate-300 dark:bg-slate-600"
                          }`}
                        />
                        <span className="text-slate-700 dark:text-slate-200">
                          {formatDayMonth(fromDateString(d.date))}
                        </span>
                        {!d.scheduled && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            No programado
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {isTime ? formatMinutes(d.total) : d.completed ? "Hecho" : d.scheduled ? "Pendiente" : "—"}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>

            {entries.length > 0 && (
              <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Registros</h3>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {entries.slice(0, 12).map((e) => (
                    <li key={e.id} className="flex items-center justify-between py-2 text-sm">
                      <span className="text-slate-700 dark:text-slate-200">{formatDayMonth(fromDateString(e.date))}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {isTime ? formatMinutes(e.value) : "Completado"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryStat({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
  tone: "brand" | "success" | "warning" | "neutral";
}) {
  const toneClass =
    tone === "brand"
      ? "bg-brand-100 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
      : tone === "success"
      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
      : tone === "warning"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-slate-200/70 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span className={`flex h-6 w-6 items-center justify-center rounded-md ${toneClass}`}>{icon}</span>
      </div>
      <div className="text-lg font-semibold text-slate-900 dark:text-slate-50">{value}</div>
      {hint && <span className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</span>}
    </div>
  );
}
