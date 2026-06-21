import { useState } from "react";
import { Plus, Minus, Pencil, Clock } from "lucide-react";
import type { Habit } from "../../types/habit";
import type { Category } from "../../types/category";
import CategoryIcon from "../ui/CategoryIcon";
import ProgressBar from "../ui/ProgressBar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { Input } from "../ui/Input";
import { formatMinutes } from "../../utils/format";
import { MAX_GOAL_MINUTES, TIME_INCREMENT_MINUTES } from "../../constants/defaults";

interface TimeLogModalProps {
  open: boolean;
  onClose: () => void;
  habit: Habit | null;
  category: Category | null;
  date: string;
  total: number;
  onAddTime: (habitId: string, date: string, minutes: number) => void;
  onRemoveTime: (habitId: string, date: string, minutes: number) => void;
  onSetTotal: (habitId: string, date: string, total: number) => void;
}

const QUICK_ADD = [5, 15, 30, 60] as const;
const QUICK_SUB = [5, 15, 30, 60] as const;

export default function TimeLogModal({
  open,
  onClose,
  habit,
  category,
  date,
  total,
  onAddTime,
  onRemoveTime,
  onSetTotal,
}: TimeLogModalProps) {
  if (!habit) return null;

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none hidden"}`} aria-hidden={!open}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed inset-0 flex items-end justify-center sm:items-center">
        <div className="relative z-10 m-0 flex w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl animate-scale-in sm:m-4 sm:rounded-2xl dark:bg-slate-900">
          {open && (
            <TimeLogContent
              key={`${habit.id}-${date}`}
              habit={habit}
              category={category}
              date={date}
              total={total}
              onAddTime={onAddTime}
              onRemoveTime={onRemoveTime}
              onSetTotal={onSetTotal}
              onClose={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface TimeLogContentProps {
  habit: Habit;
  category: Category | null;
  date: string;
  total: number;
  onAddTime: (habitId: string, date: string, minutes: number) => void;
  onRemoveTime: (habitId: string, date: string, minutes: number) => void;
  onSetTotal: (habitId: string, date: string, total: number) => void;
  onClose: () => void;
}

function TimeLogContent({
  habit,
  category,
  date,
  total,
  onAddTime,
  onRemoveTime,
  onSetTotal,
  onClose,
}: TimeLogContentProps) {
  const [custom, setCustom] = useState<string>("");
  const tone = category?.color ?? "#6366f1";
  const remaining = Math.max(0, habit.goal - total);
  const percent = habit.goal > 0 ? Math.min(100, Math.round((total / habit.goal) * 100)) : 0;

  const applyAdd = (minutes: number) => {
    if (minutes <= 0) return;
    onAddTime(habit.id, date, minutes);
  };

  const applySub = (minutes: number) => {
    if (minutes <= 0) return;
    onRemoveTime(habit.id, date, minutes);
  };

  const applyCustom = () => {
    const value = Number(custom);
    if (!Number.isFinite(value) || value < 0) return;
    const clamped = Math.min(MAX_GOAL_MINUTES * 4, Math.floor(value));
    onSetTotal(habit.id, date, clamped);
    setCustom("");
  };

  const addFromCustom = () => {
    const value = Number(custom);
    if (!Number.isFinite(value) || value <= 0) return;
    applyAdd(Math.min(MAX_GOAL_MINUTES * 4, Math.floor(value)));
    setCustom("");
  };

  return (
    <>
      <div className="flex items-start gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${tone}1a`, color: tone }}
        >
          <CategoryIcon name={category?.icon ?? "star"} size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-slate-900 dark:text-slate-50">{habit.name}</h2>
            <Badge color={tone}>Tiempo</Badge>
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Clock size={12} />
            {formatMinutes(habit.goal)} al día
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Cerrar"
        >
          ✕
        </button>
      </div>

      <div className="space-y-5 overflow-y-auto px-6 py-5">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Registrado</p>
              <p className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {formatMinutes(total)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Restante</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {formatMinutes(remaining)}
              </p>
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar value={percent} color={tone} showLabel />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Sumar rápido
          </span>
          <div className="grid grid-cols-4 gap-2">
            {QUICK_ADD.map((m) => (
              <Button
                key={m}
                variant="secondary"
                onClick={() => applyAdd(m)}
                leftIcon={<Plus size={14} />}
              >
                {m} min
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Restar rápido
          </span>
          <div className="grid grid-cols-4 gap-2">
            {QUICK_SUB.map((m) => (
              <Button
                key={m}
                variant="secondary"
                onClick={() => applySub(m)}
                leftIcon={<Minus size={14} />}
                disabled={total <= 0}
              >
                {m} min
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Cantidad personalizada
          </span>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <Input
              type="number"
              min={0}
              max={MAX_GOAL_MINUTES * 4}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Minutos"
              className="sm:flex-1"
              rightIcon={<Pencil size={14} />}
            />
            <div className="flex gap-2">
              <Button variant="secondary" onClick={addFromCustom} leftIcon={<Plus size={14} />}>
                Sumar
              </Button>
              <Button onClick={applyCustom}>Establecer total</Button>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Puedes sumar al total actual o reemplazarlo por una cantidad específica.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Restablecer a 0</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Borra el tiempo registrado para esta fecha.</p>
          </div>
          <Button
            variant="ghost"
            onClick={() => onSetTotal(habit.id, date, 0)}
            disabled={total <= 0}
          >
            Restablecer
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/40">
        <span className="mr-auto text-xs text-slate-400">
          Incremento sugerido: {TIME_INCREMENT_MINUTES} min
        </span>
        <Button variant="ghost" onClick={onClose}>
          Listo
        </Button>
      </div>
    </>
  );
}
