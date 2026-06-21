import { useState } from "react";
import { Plus, Edit2, Trash2, Sun, Moon } from "lucide-react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import SegmentedControl from "../components/ui/SegmentedControl";
import CategoryFormModal, { ConfirmModal } from "../components/categories/CategoryFormModal";
import CategoryIcon from "../components/ui/CategoryIcon";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import { useAppContext } from "../context/appContextValue";
import { useCategories, useHabits } from "../hooks/useHabits";
import { useTheme } from "../hooks/useTheme";
import { pushToast } from "../components/ui/toastBus";
import type { Category } from "../types/category";

export default function SettingsPage() {
  const { createCategory, updateCategory, deleteCategory, state } = useAppContext();
  const categories = useCategories();
  const habits = useHabits();
  const { theme, setTheme } = useTheme();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);

  const handleSubmit = (input: { name: string; color: string; icon: string }) => {
    if (editing) {
      updateCategory(editing.id, input);
      pushToast("success", "Categoría actualizada");
    } else {
      createCategory(input);
      pushToast("success", "Categoría creada");
    }
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">Ajustes</p>
        <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 sm:text-3xl">
          Personaliza la aplicación
        </h1>
      </header>

      <Card padding="md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Apariencia</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Cambia entre modo claro y oscuro según tu preferencia.
            </p>
          </div>
          <SegmentedControl<"light" | "dark">
            value={theme}
            onChange={setTheme}
            options={[
              { value: "light", label: "Claro" },
              { value: "dark", label: "Oscuro" },
            ]}
          />
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
          {theme === "dark" ? <Moon size={12} /> : <Sun size={12} />}
          Modo activo: {theme === "dark" ? "oscuro" : "claro"}
        </div>
      </Card>

      <Card padding="md">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Categorías</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Organiza tus hábitos con categorías personalizadas.
              </p>
            </div>
            <Button
              leftIcon={<Plus size={16} />}
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              Nueva categoría
            </Button>
          </div>
          {categories.length === 0 ? (
            <EmptyState
              icon={<Plus size={20} />}
              title="Aún no tienes categorías"
              description="Crea categorías para agrupar tus hábitos."
              action={
                <Button onClick={() => setFormOpen(true)} leftIcon={<Plus size={16} />}>
                  Crear categoría
                </Button>
              }
            />
          ) : (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {categories.map((cat) => {
                const usage = habits.filter((h) => h.categoryId === cat.id).length;
                return (
                  <li
                    key={cat.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: cat.color }}
                      >
                        <CategoryIcon name={cat.icon} size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {cat.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2">
                          <Badge color={cat.color}>{usage} hábitos</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Editar"
                        onClick={() => {
                          setEditing(cat);
                          setFormOpen(true);
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        aria-label="Editar categoría"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        onClick={() => setConfirmDelete(cat)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
                        aria-label="Eliminar categoría"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>

      <Card padding="md">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Información</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Aplicación personal para el seguimiento de hábitos. Todos los datos se almacenan únicamente en este dispositivo.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Hábitos</p>
              <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{state.habits.length}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Categorías</p>
              <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{state.categories.length}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Registros</p>
              <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{state.entries.length}</p>
            </div>
          </div>
        </div>
      </Card>

      <CategoryFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
        initial={editing}
        title={editing ? "Editar categoría" : "Nueva categoría"}
      />
      <ConfirmModal
        open={confirmDelete !== null}
        title="Eliminar categoría"
        description={`Los hábitos asignados a "${confirmDelete?.name ?? ""}" quedarán sin categoría.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteCategory(confirmDelete.id);
            pushToast("success", "Categoría eliminada");
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
}
