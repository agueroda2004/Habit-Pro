import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, CheckCircle2, Clock, Flame, TrendingUp, CalendarDays, ListChecks } from "lucide-react";
import Button from "../components/ui/Button";
import StatChip from "../components/ui/StatChip";
import EmptyState from "../components/ui/EmptyState";
import HabitCard from "../components/habits/HabitCard";
import HabitFormModal from "../components/habits/HabitFormModal";
import HabitDetailModal from "../components/habits/HabitDetailModal";
import TimeLogModal from "../components/habits/TimeLogModal";
import { useAppContext } from "../context/appContextValue";
import { useDashboard, useToday, useTodayString, useTodayDayInfo } from "../hooks/useDashboard";
import { useCategories, useHabit } from "../hooks/useHabits";
import { formatHumanDate, formatPercent } from "../utils/format";
import { pushToast } from "../components/ui/toastBus";
import type { DayOfWeek, HabitType } from "../types/habit";

export default function DashboardPage() {
  const { createHabit, toggleCheck, logTime, removeTime, setTimeTotal } = useAppContext();
  const navigate = useNavigate();
  const summary = useDashboard();
  const today = useToday();
  const todayString = useTodayString();
  const todayDay = useTodayDayInfo();
  const categories = useCategories();
  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [timeLogId, setTimeLogId] = useState<string | null>(null);
  const detailHabit = useHabit(detailId);
  const timeLogHabit = useHabit(timeLogId);
  const timeLogItem = useMemo(
    () => summary.habits.find((h) => h.habit.id === timeLogId) ?? null,
    [summary.habits, timeLogId],
  );

  const hasHabits = summary.habits.length > 0;

  const handleCreate = (input: {
    name: string;
    description: string;
    type: HabitType;
    categoryId: string | null;
    days: DayOfWeek[];
    goal: number;
    active: boolean;
  }) => {
    createHabit(input);
    pushToast("success", "Hábito creado");
  };

  const onToggleCheck = (habitId: string, date: string) => {
    toggleCheck(habitId, date);
  };

  const greeting = useMemo(() => {
    const hour = today.getHours();
    if (hour < 6) return "Buenas noches";
    if (hour < 12) return "Buenos días";
    if (hour < 19) return "Buenas tardes";
    return "Buenas noches";
  }, [today]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">
            {greeting} · {todayDay.long}
          </p>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 sm:text-3xl">
            {formatHumanDate(today)}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => navigate("/estadisticas")}
            leftIcon={<TrendingUp size={16} />}
          >
            Ver progreso
          </Button>
          <Button onClick={() => setFormOpen(true)} leftIcon={<Plus size={16} />}>
            Nuevo hábito
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatChip
          label="Programados"
          value={summary.scheduled}
          hint="Hábitos para hoy"
          icon={<CalendarDays size={14} />}
          tone="brand"
        />
        <StatChip
          label="Completados"
          value={summary.completed}
          hint={`${summary.pending} pendientes`}
          icon={<CheckCircle2 size={14} />}
          tone="success"
        />
        <StatChip
          label="Cumplimiento"
          value={formatPercent(summary.compliance)}
          hint="del día"
          icon={<TrendingUp size={14} />}
          tone={summary.compliance >= 80 ? "success" : summary.compliance >= 50 ? "warning" : "neutral"}
        />
        <StatChip
          label="Tiempo total"
          value={`${summary.totalMinutes} min`}
          hint="de hábitos de tiempo"
          icon={<Clock size={14} />}
          tone="neutral"
        />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Hábitos de hoy
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {summary.completed}/{summary.scheduled}
          </span>
        </div>

        {hasHabits ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {summary.habits.map((item) => (
              <HabitCard
                key={item.habit.id}
                habit={item.habit}
                category={item.category}
                total={item.total}
                percent={item.percent}
                completed={item.completed}
                date={todayString}
                onToggleCheck={onToggleCheck}
                onAddTime={(id, date, min) => logTime(id, date, min)}
                onRemoveTime={(id, date, min) => removeTime(id, date, min)}
                onOpenDetail={(id) => setDetailId(id)}
                onOpenTimeLog={(id) => setTimeLogId(id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Flame size={20} />}
            title="Aún no tienes hábitos para hoy"
            description="Crea tu primer hábito y empieza a construir constancia."
            action={
              <Button onClick={() => setFormOpen(true)} leftIcon={<Plus size={16} />}>
                Crear hábito
              </Button>
            }
          />
        )}
      </section>

      {summary.habits.length > 0 && summary.scheduled === 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Hoy {todayDay.long.toLowerCase()} no tienes hábitos programados. Crea uno nuevo o revisa los ajustes.
        </p>
      )}

      {categories.length === 0 && (
        <EmptyState
          icon={<ListChecks size={20} />}
          title="Crea categorías para organizar tus hábitos"
          description="Asigna categorías como Inglés, Programación, Salud para filtrar y visualizar mejor tu progreso."
          action={
            <Button variant="secondary" onClick={() => navigate("/ajustes")}>
              Ir a Ajustes
            </Button>
          }
        />
      )}

      <HabitFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        title="Nuevo hábito"
      />
      <HabitDetailModal
        open={detailId !== null}
        onClose={() => setDetailId(null)}
        habit={detailHabit}
        category={detailHabit?.category ?? null}
      />
      <TimeLogModal
        open={timeLogId !== null && timeLogHabit?.type === "time"}
        onClose={() => setTimeLogId(null)}
        habit={timeLogHabit?.type === "time" ? timeLogHabit : null}
        category={timeLogHabit?.category ?? null}
        date={todayString}
        total={timeLogItem?.total ?? 0}
        onAddTime={(id, date, min) => logTime(id, date, min)}
        onRemoveTime={(id, date, min) => removeTime(id, date, min)}
        onSetTotal={(id, date, total) => setTimeTotal(id, date, total)}
      />
    </div>
  );
}
