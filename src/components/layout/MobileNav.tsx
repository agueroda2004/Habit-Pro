import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, ListChecks, BarChart3, Database, Settings, Menu, X, Sparkles } from "lucide-react";
import { APP_NAME } from "../../constants/defaults";

const items = [
  { to: "/", label: "Resumen", icon: LayoutDashboard, end: true },
  { to: "/habitos", label: "Hábitos", icon: ListChecks },
  { to: "/estadisticas", label: "Estadísticas", icon: BarChart3 },
  { to: "/respaldo", label: "Respaldo", icon: Database },
  { to: "/ajustes", label: "Ajustes", icon: Settings },
];

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="lg:hidden">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-500/30">
            <Sparkles size={16} />
          </div>
          <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">{APP_NAME}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Abrir menú"
        >
          <Menu size={20} />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-slate-900/50 animate-fade-in" onClick={() => setOpen(false)} />
          <nav className="relative ml-0 flex w-72 flex-col gap-1 border-r border-slate-200 bg-white p-4 shadow-2xl animate-slide-up dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                  <Sparkles size={16} />
                </div>
                <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">{APP_NAME}</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Cerrar menú"
              >
                <X size={18} />
              </button>
            </div>
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
            <p className="mt-auto pt-4 text-[11px] uppercase tracking-widest text-slate-400">
              {location.pathname}
            </p>
          </nav>
        </div>
      )}
    </div>
  );
}
