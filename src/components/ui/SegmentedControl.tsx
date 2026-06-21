interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  size?: "sm" | "md";
}

export default function SegmentedControl<T extends string>({ value, onChange, options, size = "md" }: SegmentedControlProps<T>) {
  const padding = size === "sm" ? "p-1 text-xs" : "p-1 text-sm";
  return (
    <div className={`inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 ${padding}`}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              active
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-50"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
