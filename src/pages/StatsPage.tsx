import { useState } from "react";
import { TrendingUp, Calendar, Clock, Flame } from "lucide-react";
import StatChip from "../components/ui/StatChip";
import Card from "../components/ui/Card";
import ProgressBar from "../components/ui/ProgressBar";
import SegmentedControl from "../components/ui/SegmentedControl";
import Heatmap from "../components/stats/Heatmap";
import EmptyState from "../components/ui/EmptyState";
import { useMonthlySummary, useMostConsistent, useWeeklySummary } from "../hooks/useStats";
import { useHabits } from "../hooks/useHabits";
import { useStreakMap } from "../hooks/useStreaks";
import { formatMinutes, formatPercent } from "../utils/format";

type HeatmapRange = "90" | "180" | "365";

export default function StatsPage() {
  const weekly = useWeeklySummary();
  const monthly = useMonthlySummary();
  const mostConsistent = useMostConsistent(5);
  const habits = useHabits();
  const [range, setRange] = useState<HeatmapRange>("180");
  const streakMap = useStreakMap(habits);

  const topTime = monthly.byHabit
    .filter((h) => h.habit.type === "time" && h.totalMinutes > 0)
    .sort((a, b) => b.totalMinutes - a.totalMinutes)
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">Estadísticas</p>
        <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 sm:text-3xl">
          Tu progreso
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Visualiza tu constancia y el tiempo invertido.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatChip
          label="Cumplimiento semanal"
          value={formatPercent(weekly.compliance)}
          hint={`${weekly.completed}/${weekly.scheduled} hábitos`}
          icon={<TrendingUp size={14} />}
          tone={weekly.compliance >= 70 ? "success" : "brand"}
        />
        <StatChip
          label="Cumplimiento mensual"
          value={formatPercent(monthly.compliance)}
          hint={`${monthly.completed}/${monthly.scheduled} hábitos`}
          icon={<Calendar size={14} />}
          tone={monthly.compliance >= 70 ? "success" : "brand"}
        />
        <StatChip
          label="Tiempo invertido (30d)"
          value={formatMinutes(monthly.totalMinutes)}
          hint="en hábitos de tiempo"
          icon={<Clock size={14} />}
          tone="neutral"
        />
        <StatChip
          label="Racha más larga"
          value={`${Object.values(streakMap).reduce((max, s) => Math.max(max, s.best), 0)} días`}
          hint="en tu mejor hábito"
          icon={<Flame size={14} />}
          tone="warning"
        />
      </section>

      <Card padding="md">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Calendario de actividad</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cada celda representa un día. La intensidad refleja el cumplimiento.
              </p>
            </div>
            <SegmentedControl<HeatmapRange>
              value={range}
              onChange={setRange}
              options={[
                { value: "90", label: "90 días" },
                { value: "180", label: "6 meses" },
                { value: "365", label: "1 año" },
              ]}
            />
          </div>
          <Heatmap days={Number(range)} />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padding="md">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Hábitos más consistentes</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Ranking por cumplimiento en los últimos 30 días.</p>
          {mostConsistent.length === 0 ? (
            <EmptyState title="Sin datos" description="Necesitas hábitos activos y registros para mostrar estadísticas." />
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {mostConsistent.map((stat) => (
                <li key={stat.habit.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800 dark:text-slate-100">{stat.habit.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {stat.completed}/{stat.scheduled} · {formatPercent(stat.compliance)}
                    </span>
                  </div>
                  <ProgressBar value={stat.compliance} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card padding="md">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Tiempo invertido por hábito</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Suma de minutos registrados en los últimos 30 días.</p>
          {topTime.length === 0 ? (
            <EmptyState title="Sin tiempo registrado" description="Registra tiempo en tus hábitos para ver esta sección." />
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {topTime.map((stat) => {
                const max = topTime[0]?.totalMinutes ?? 1;
                const pct = max > 0 ? Math.round((stat.totalMinutes / max) * 100) : 0;
                return (
                  <li key={stat.habit.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800 dark:text-slate-100">{stat.habit.name}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {formatMinutes(stat.totalMinutes)} · {formatPercent(pct)}
                      </span>
                    </div>
                    <ProgressBar value={pct} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
