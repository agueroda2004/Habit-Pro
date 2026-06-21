import { NavLink } from "react-router-dom";
import { LayoutDashboard, ListChecks, BarChart3, Database, Settings, Sparkles } from "lucide-react";
import { APP_NAME } from "../../constants/defaults";

const items = [
  { to: "/", label: "Resumen", icon: LayoutDashboard, end: true },
  { to: "/habitos", label: "Hábitos", icon: ListChecks },
  { to: "/estadisticas", label: "Estadísticas", icon: BarChart3 },
  { to: "/respaldo", label: "Respaldo", icon: Database },
  { to: "/ajustes", label: "Ajustes", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-slate-200/70 bg-white px-4 py-6 dark:border-slate-800 dark:bg-slate-950 lg:flex lg:flex-col">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-500/30">
          <Sparkles size={18} />
        </div>
        <div>
          <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            {APP_NAME}
          </p>
          <p className="text-[11px] uppercase tracking-widest text-slate-400">hábitos</p>
        </div>
      </div>
      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="mt-auto rounded-2xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        <p className="font-semibold text-slate-700 dark:text-slate-200">Tus datos son privados</p>
        <p className="mt-1 leading-relaxed">
          Toda la información se guarda únicamente en este dispositivo.
        </p>
      </div>
    </aside>
  );
}
