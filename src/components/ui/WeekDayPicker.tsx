import { DAYS_OF_WEEK } from "../../constants/days";
import type { DayOfWeek } from "../../types/habit";

interface WeekDayPickerProps {
  value: DayOfWeek[];
  onChange: (days: DayOfWeek[]) => void;
  size?: "sm" | "md";
}

export default function WeekDayPicker({ value, onChange, size = "md" }: WeekDayPickerProps) {
  const toggle = (day: DayOfWeek) => {
    if (value.includes(day)) {
      onChange(value.filter((d) => d !== day));
    } else {
      onChange([...value, day].sort((a, b) => a - b));
    }
  };

  const setWeekdays = () => onChange([1, 2, 3, 4, 5]);
  const setWeekend = () => onChange([6, 7]);
  const setAll = () => onChange([1, 2, 3, 4, 5, 6, 7]);
  const clear = () => onChange([]);

  const dims = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {DAYS_OF_WEEK.map((day) => {
            const active = value.includes(day.value);
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => toggle(day.value)}
                aria-pressed={active}
                title={day.long}
                className={`inline-flex items-center justify-center rounded-lg font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${dims} ${
                  active
                    ? "bg-brand-500 text-white shadow-sm shadow-brand-500/30"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {day.initial}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={setWeekdays}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            Lun-Vie
          </button>
          <button
            type="button"
            onClick={setWeekend}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            Fin de semana
          </button>
          <button
            type="button"
            onClick={setAll}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            Todos
          </button>
          <button
            type="button"
            onClick={clear}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            Ninguno
          </button>
        </div>
      </div>
    </div>
  );
}
