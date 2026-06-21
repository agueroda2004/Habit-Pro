import { Check } from "lucide-react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { box: "h-4 w-4", icon: 10 },
  md: { box: "h-5 w-5", icon: 14 },
  lg: { box: "h-6 w-6", icon: 16 },
};

export default function Checkbox({
  checked,
  onChange,
  label,
  description,
  size = "md",
  disabled,
  className = "",
}: CheckboxProps) {
  const dims = sizeMap[size];
  return (
    <label
      className={`group flex cursor-pointer items-start gap-3 select-none ${
        disabled ? "cursor-not-allowed opacity-60" : ""
      } ${className}`}
    >
      <span
        role="checkbox"
        aria-checked={checked}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onChange(!checked);
          }
        }}
        onClick={() => {
          if (!disabled) onChange(!checked);
        }}
        className={`relative inline-flex shrink-0 items-center justify-center rounded-md border-2 transition-all duration-150 ${dims.box} ${
          checked
            ? "border-brand-500 bg-brand-500 text-white shadow-sm shadow-brand-500/30"
            : "border-slate-300 bg-white group-hover:border-brand-400 dark:border-slate-600 dark:bg-slate-900"
        }`}
      >
        {checked && <Check size={dims.icon} strokeWidth={3} />}
      </span>
      {(label || description) && (
        <span className="flex flex-col">
          {label && <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{label}</span>}
          {description && (
            <span className="text-xs text-slate-500 dark:text-slate-400">{description}</span>
          )}
        </span>
      )}
    </label>
  );
}
