import { useMemo, useState } from "react";
import { Plus, Edit2, Copy, Trash2, Eye } from "lucide-react";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Dropdown from "../components/ui/Dropdown";
import Toggle from "../components/ui/Toggle";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import HabitFormModal from "../components/habits/HabitFormModal";
import HabitDetailModal from "../components/habits/HabitDetailModal";
import { ConfirmModal } from "../components/categories/CategoryFormModal";
import { useAppContext } from "../context/appContextValue";
import { useHabits } from "../hooks/useHabits";
import { useStreakMap } from "../hooks/useStreaks";
import CategoryIcon from "../components/ui/CategoryIcon";
import { DAYS_OF_WEEK } from "../constants/days";
import { formatMinutes } from "../utils/format";
import { pushToast } from "../components/ui/toastBus";
import type { DayOfWeek, Habit, HabitType } from "../types/habit";

type Filter = "all" | "active" | "inactive";
type TypeFilter = "all" | HabitType;

export default function HabitsPage() {
  const { createHabit, updateHabit, deleteHabit, toggleHabitActive, duplicateHabit } = useAppContext();
  const habits = useHabits();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Habit | null>(null);
  const [filter, setFilter] = useState<Filter>("active");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const detailHabit = useMemo(() => habits.find((h) => h.id === detailId) ?? null, [habits, detailId]);

  const streakMap = useStreakMap(habits);

  const filtered = useMemo(() => {
    return habits.filter((habit) => {
      if (filter === "active" && !habit.active) return false;
      if (filter === "inactive" && habit.active) return false;
      if (typeFilter !== "all" && habit.type !== typeFilter) return false;
      if (categoryFilter !== "all" && habit.categoryId !== categoryFilter) return false;
      return true;
    });
  }, [habits, filter, typeFilter, categoryFilter]);

  const categoryOptions = useMemo(() => {
    const seen = new Set<string>();
    const items: { value: string; label: string }[] = [];
    for (const h of habits) {
      if (!h.category) continue;
      if (seen.has(h.category.id)) continue;
      seen.add(h.category.id);
      items.push({ value: h.category.id, label: h.category.name });
    }
    return [{ value: "all", label: "Todas las categorías" }, ...items];
  }, [habits]);

  const submit = (input: Parameters<typeof createHabit>[0]) => {
    if (editing) {
      updateHabit(editing.id, input);
      pushToast("success", "Hábito actualizado");
    } else {
      createHabit(input);
      pushToast("success", "Hábito creado");
    }
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">Hábitos</p>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 sm:text-3xl">
            Gestiona tus hábitos
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Crea, edita, duplica y organiza los hábitos que quieres mantener.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          leftIcon={<Plus size={16} />}
        >
          Nuevo hábito
        </Button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Dropdown
            value={filter}
            onChange={(v) => setFilter((v as Filter) ?? "all")}
            options={[
              { value: "all", label: "Todos" },
              { value: "active", label: "Activos" },
              { value: "inactive", label: "Inactivos" },
            ]}
            size="sm"
            className="w-36"
          />
          <Dropdown
            value={typeFilter}
            onChange={(v) => setTypeFilter((v as TypeFilter) ?? "all")}
            options={[
              { value: "all", label: "Cualquier tipo" },
              { value: "check", label: "Completar" },
              { value: "time", label: "Tiempo" },
            ]}
            size="sm"
            className="w-40"
          />
          <Dropdown
            value={categoryFilter}
            onChange={(v) => setCategoryFilter(v ?? "all")}
            options={categoryOptions}
            size="sm"
            className="w-56"
          />
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">{filtered.length} resultados</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Plus size={20} />}
          title="No hay hábitos que mostrar"
          description="Cambia los filtros o crea un nuevo hábito para empezar."
          action={
            <Button onClick={() => setFormOpen(true)} leftIcon={<Plus size={16} />}>
              Nuevo hábito
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filtered.map((habit) => {
            const tone = habit.category?.color ?? "#6366f1";
            const streak = streakMap[habit.id] ?? { current: 0, best: 0 };
            return (
              <Card key={habit.id} padding="md" className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${tone}1a`, color: tone }}
                  >
                    <CategoryIcon name={habit.category?.icon ?? "star"} size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
                        {habit.name}
                      </h3>
                      <Badge color={tone}>{habit.type === "time" ? "Tiempo" : "Completar"}</Badge>
                      {!habit.active && <Badge color="#94a3b8">Inactivo</Badge>}
                    </div>
                    {habit.description && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {habit.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Info label="Días" value={summarizeDays(habit.days)} />
                  <Info
                    label={habit.type === "time" ? "Objetivo" : "Racha actual"}
                    value={habit.type === "time" ? formatMinutes(habit.goal) : `${streak.current}`}
                  />
                  <Info label="Mejor racha" value={`${streak.best} días`} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <Toggle
                    checked={habit.active}
                    onChange={() => toggleHabitActive(habit.id)}
                    label={habit.active ? "Activo" : "Inactivo"}
                    size="sm"
                  />
                  <div className="flex items-center gap-1">
                    <IconButton title="Ver detalle" onClick={() => setDetailId(habit.id)}>
                      <Eye size={16} />
                    </IconButton>
                    <IconButton
                      title="Editar"
                      onClick={() => {
                        setEditing(habit);
                        setFormOpen(true);
                      }}
                    >
                      <Edit2 size={16} />
                    </IconButton>
                    <IconButton
                      title="Duplicar"
                      onClick={() => {
                        duplicateHabit(habit.id);
                        pushToast("info", "Hábito duplicado");
                      }}
                    >
                      <Copy size={16} />
                    </IconButton>
                    <IconButton
                      title="Eliminar"
                      onClick={() => setConfirmDelete(habit)}
                      tone="danger"
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <HabitFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={submit}
        initial={editing}
        title={editing ? "Editar hábito" : "Nuevo hábito"}
      />
      <HabitDetailModal
        open={detailId !== null}
        onClose={() => setDetailId(null)}
        habit={detailHabit}
        category={detailHabit?.category ?? null}
      />
      <ConfirmModal
        open={confirmDelete !== null}
        title="Eliminar hábito"
        description={`Esta acción eliminará "${confirmDelete?.name ?? ""}" y todo su historial. No se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteHabit(confirmDelete.id);
            pushToast("success", "Hábito eliminado");
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
}

function summarizeDays(days: DayOfWeek[]): string {
  if (days.length === 7) return "Todos";
  if (days.length === 0) return "Ninguno";
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d as DayOfWeek))) {
    return "L-V";
  }
  if (days.length === 2 && days.includes(6) && days.includes(7)) {
    return "Fin de semana";
  }
  return days.map((d) => DAYS_OF_WEEK.find((day) => day.value === d)?.initial ?? "").join(" ");
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</span>
      <span className="mt-0.5 truncate text-slate-700 dark:text-slate-200">{value}</span>
    </div>
  );
}

function IconButton({
  children,
  onClick,
  title,
  tone = "neutral",
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  tone?: "neutral" | "danger";
}) {
  const color =
    tone === "danger"
      ? "text-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
      : "text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50";
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${color}`}
    >
      {children}
    </button>
  );
}
