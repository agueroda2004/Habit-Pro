import type { ReactNode } from "react";

interface StatChipProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "neutral" | "brand" | "success" | "warning" | "danger";
}

const toneMap = {
  neutral: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  brand: "bg-brand-100 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300",
  success: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  danger: "bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
};

export default function StatChip({ label, value, hint, icon, tone = "neutral" }: StatChipProps) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.02] dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {icon && (
          <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${toneMap[tone]}`}>{icon}</span>
        )}
      </div>
      <div className="text-2xl font-semibold text-slate-900 dark:text-slate-50">{value}</div>
      {hint && <span className="text-xs text-slate-500 dark:text-slate-400">{hint}</span>}
    </div>
  );
}
