import { useEffect, useState, type ReactNode } from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { subscribeToToasts, type ToastItem } from "./toastBus";

export default function ToastHost(): ReactNode {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    return subscribeToToasts((toast) => {
      setItems((prev) => [...prev, toast]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== toast.id));
      }, 3200);
    });
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-xs flex-col gap-2 sm:bottom-6 sm:right-6">
      {items.map((toast) => {
        const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "error" ? AlertTriangle : Info;
        const tone =
          toast.kind === "success"
            ? "border-emerald-200 bg-white text-emerald-700 dark:border-emerald-800/60 dark:bg-slate-900 dark:text-emerald-300"
            : toast.kind === "error"
            ? "border-rose-200 bg-white text-rose-700 dark:border-rose-800/60 dark:bg-slate-900 dark:text-rose-300"
            : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm shadow-lg shadow-slate-900/10 animate-slide-up ${tone}`}
            role="status"
          >
            <Icon size={16} className="mt-0.5 shrink-0" />
            <span className="flex-1">{toast.message}</span>
            <button
              onClick={() => setItems((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              aria-label="Cerrar notificación"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
