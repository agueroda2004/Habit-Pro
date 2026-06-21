import { useMemo, useState } from "react";
import { Save } from "lucide-react";
import type { DayOfWeek, Habit, HabitType } from "../../types/habit";
import { useCategories } from "../../hooks/useHabits";
import { ALL_DAYS, DAYS_OF_WEEK } from "../../constants/days";
import { MAX_GOAL_MINUTES } from "../../constants/defaults";
import { Textarea, Input } from "../ui/Input";
import Dropdown from "../ui/Dropdown";
import WeekDayPicker from "../ui/WeekDayPicker";
import Button from "../ui/Button";
import CategoryIcon from "../ui/CategoryIcon";
import Checkbox from "../ui/Checkbox";
import { CATEGORY_COLORS } from "../../constants/colors";

interface HabitFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: {
    name: string;
    description: string;
    type: HabitType;
    categoryId: string | null;
    days: DayOfWeek[];
    goal: number;
    active: boolean;
  }) => void;
  initial?: Habit | null;
  title: string;
}

interface FormState {
  name: string;
  description: string;
  type: HabitType;
  categoryId: string | null;
  days: DayOfWeek[];
  goal: number;
  active: boolean;
}

const defaultState: FormState = {
  name: "",
  description: "",
  type: "check",
  categoryId: null,
  days: [...ALL_DAYS],
  goal: 30,
  active: true,
};

function buildInitialState(initial: Habit | null | undefined): FormState {
  if (!initial) return defaultState;
  return {
    name: initial.name,
    description: initial.description,
    type: initial.type,
    categoryId: initial.categoryId,
    days: initial.days,
    goal: initial.goal || 30,
    active: initial.active,
  };
}

export default function HabitFormModal({ open, onClose, onSubmit, initial, title }: HabitFormModalProps) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none hidden"}`} aria-hidden={!open}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed inset-0 flex items-end justify-center sm:items-center">
        <div className="relative z-10 m-0 w-full max-w-lg overflow-hidden rounded-t-2xl bg-white shadow-2xl animate-scale-in sm:m-4 sm:rounded-2xl dark:bg-slate-900">
          {open && (
            <HabitFormContent
              key={initial?.id ?? "new"}
              initialState={buildInitialState(initial)}
              onClose={onClose}
              onSubmit={onSubmit}
              title={title}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function HabitFormContent({
  initialState,
  onClose,
  onSubmit,
  title,
}: {
  initialState: FormState;
  onClose: () => void;
  onSubmit: HabitFormModalProps["onSubmit"];
  title: string;
}) {
  const categories = useCategories();
  const [state, setState] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<{ name?: string; goal?: string; days?: string }>({});

  const categoryOptions = useMemo(
    () => [
      { value: "", label: "Sin categoría", description: "Sin categoría asignada" },
      ...categories.map((c) => {
        const color = CATEGORY_COLORS.find((opt) => opt.value === c.color) ?? CATEGORY_COLORS[0];
        return {
          value: c.id,
          label: c.name,
          description: color.name,
          icon: (
            <span
              className="flex h-5 w-5 items-center justify-center rounded-md text-white"
              style={{ backgroundColor: c.color }}
            >
              <CategoryIcon name={c.icon} size={12} />
            </span>
          ),
        };
      }),
    ],
    [categories],
  );

  const daySummary = useMemo(() => {
    if (state.days.length === 7) return "Todos los días";
    if (state.days.length === 0) return "Ningún día";
    if (state.days.length === 5 && [1, 2, 3, 4, 5].every((d) => state.days.includes(d as DayOfWeek))) {
      return "Lunes a viernes";
    }
    if (state.days.length === 2 && state.days.includes(6) && state.days.includes(7)) {
      return "Fin de semana";
    }
    return state.days
      .map((d) => DAYS_OF_WEEK.find((day) => day.value === d)?.short ?? "")
      .join(" · ");
  }, [state.days]);

  const submit = () => {
    const next: typeof errors = {};
    if (!state.name.trim()) next.name = "El nombre es obligatorio";
    if (state.type === "time" && (!state.goal || state.goal <= 0)) next.goal = "Define un objetivo mayor a 0";
    if (state.days.length === 0) next.days = "Selecciona al menos un día";
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    onSubmit({
      name: state.name.trim(),
      description: state.description.trim(),
      type: state.type,
      categoryId: state.categoryId || null,
      days: state.days,
      goal: state.type === "time" ? Math.min(MAX_GOAL_MINUTES, Math.max(1, Math.floor(state.goal))) : 0,
      active: state.active,
    });
    onClose();
  };

  return (
    <>
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Cerrar"
        >
          ✕
        </button>
      </div>
      <div className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5">
        <Input
          label="Nombre"
          value={state.name}
          onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))}
          placeholder="Ej. Estudiar inglés"
          error={errors.name}
          autoFocus
        />
        <Textarea
          label="Descripción"
          value={state.description}
          onChange={(e) => setState((s) => ({ ...s, description: e.target.value }))}
          placeholder="Opcional. Detalles que te ayuden a mantener el hábito"
        />
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tipo de hábito
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(["check", "time"] as const).map((value) => {
              const active = state.type === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setState((s) => ({ ...s, type: value }))}
                  className={`flex flex-col items-start gap-1 rounded-xl border px-3 py-3 text-left transition ${
                    active
                      ? "border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-400/40 dark:bg-brand-500/10 dark:text-brand-200"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  <span className="text-sm font-semibold">
                    {value === "check" ? "Completar" : "Tiempo"}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {value === "check" ? "Marca cuando lo hagas" : "Registra minutos"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        {state.type === "time" && (
          <Input
            label="Objetivo diario (minutos)"
            type="number"
            min={1}
            max={MAX_GOAL_MINUTES}
            value={state.goal}
            onChange={(e) => setState((s) => ({ ...s, goal: Number(e.target.value) }))}
            error={errors.goal}
          />
        )}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Categoría
          </span>
          <Dropdown
            value={state.categoryId}
            onChange={(v) => setState((s) => ({ ...s, categoryId: v || null }))}
            options={categoryOptions}
            placeholder="Sin categoría"
            searchable={categories.length > 6}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Días programados
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{daySummary}</span>
          </div>
          <WeekDayPicker value={state.days} onChange={(days) => setState((s) => ({ ...s, days }))} />
          {errors.days && <span className="text-xs text-rose-500">{errors.days}</span>}
        </div>
        <Checkbox
          checked={state.active}
          onChange={(v) => setState((s) => ({ ...s, active: v }))}
          label="Hábito activo"
          description="Si lo desactivas, no aparecerá en el resumen diario"
        />
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/40">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={submit} leftIcon={<Save size={16} />}>
          Guardar
        </Button>
      </div>
    </>
  );
}
