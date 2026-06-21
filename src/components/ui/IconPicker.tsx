import { ICON_OPTIONS } from "../../constants/icons";
import CategoryIcon from "./CategoryIcon";

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
  color?: string;
  label?: string;
}

export default function IconPicker({ value, onChange, color = "#6366f1", label }: IconPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </span>
      )}
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {ICON_OPTIONS.map((icon) => {
          const active = icon.value === value;
          return (
            <button
              key={icon.value}
              type="button"
              onClick={() => onChange(icon.value)}
              title={icon.name}
              aria-label={icon.name}
              aria-pressed={active}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${
                active
                  ? "border-transparent text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
              style={active ? { backgroundColor: color } : undefined}
            >
              <CategoryIcon name={icon.value} size={18} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
