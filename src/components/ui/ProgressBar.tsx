interface ProgressBarProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  color?: string;
  showLabel?: boolean;
  label?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  size = "md",
  color,
  showLabel,
  label,
}: ProgressBarProps) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  const height = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2";
  return (
    <div className="flex flex-col gap-1">
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{label}</span>
          <span className="font-medium tabular-nums text-slate-700 dark:text-slate-200">{Math.round(pct)}%</span>
        </div>
      )}
      <div className={`relative w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${height}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            backgroundColor: color ?? undefined,
            backgroundImage: color ? undefined : "linear-gradient(90deg, #6b7eff 0%, #4a5cf2 100%)",
          }}
        />
      </div>
    </div>
  );
}
