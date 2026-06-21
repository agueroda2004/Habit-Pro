interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: "sm" | "md";
}

export default function Toggle({ checked, onChange, label, description, disabled, size = "md" }: ToggleProps) {
  const dims = size === "sm" ? { track: "h-5 w-9", thumb: "h-4 w-4", translate: "translate-x-4" } : { track: "h-6 w-11", thumb: "h-5 w-5", translate: "translate-x-5" };
  return (
    <label className={`flex items-center justify-between gap-3 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
      {(label || description) && (
        <span className="flex flex-col">
          {label && <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{label}</span>}
          {description && <span className="text-xs text-slate-500 dark:text-slate-400">{description}</span>}
        </span>
      )}
      <span
        role="switch"
        aria-checked={checked}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onChange(!checked);
          }
        }}
        onClick={(e) => {
          e.preventDefault();
          if (!disabled) onChange(!checked);
        }}
        className={`relative inline-flex shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${dims.track} ${
          checked ? "bg-brand-500" : "bg-slate-300 dark:bg-slate-700"
        }`}
      >
        <span
          className={`inline-block transform rounded-full bg-white shadow-sm transition-transform duration-200 ${dims.thumb} ${
            checked ? dims.translate : "translate-x-0.5"
          }`}
        />
      </span>
    </label>
  );
}
