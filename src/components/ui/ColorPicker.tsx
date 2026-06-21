import { CATEGORY_COLORS } from "../../constants/colors";
import { Check } from "lucide-react";

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export default function ColorPicker({ value, onChange, label }: ColorPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </span>
      )}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_COLORS.map((color) => {
          const active = color.value === value;
          return (
            <button
              key={color.value}
              type="button"
              onClick={() => onChange(color.value)}
              title={color.name}
              aria-label={color.name}
              aria-pressed={active}
              className={`relative flex h-9 w-9 items-center justify-center rounded-xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${
                active ? "ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900" : ""
              }`}
              style={{
                backgroundColor: color.soft,
                ["--tw-ring-color" as string]: color.value,
              }}
            >
              <span
                className="h-5 w-5 rounded-full"
                style={{ backgroundColor: color.value }}
              />
              {active && (
                <Check
                  size={12}
                  strokeWidth={3}
                  className="absolute text-white drop-shadow"
                  style={{ filter: "drop-shadow(0 0 1px rgba(0,0,0,0.4))" }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
