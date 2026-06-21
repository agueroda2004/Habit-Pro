import { useState } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import type { Category } from "../../types/category";
import { Input } from "../ui/Input";
import Button from "../ui/Button";
import ColorPicker from "../ui/ColorPicker";
import IconPicker from "../ui/IconPicker";
import CategoryIcon from "../ui/CategoryIcon";
import { CATEGORY_COLORS } from "../../constants/colors";

interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: { name: string; color: string; icon: string }) => void;
  initial?: Category | null;
  title: string;
}

const defaultState = { name: "", color: CATEGORY_COLORS[0].value, icon: "star" };

function buildInitialState(initial: Category | null | undefined) {
  if (!initial) return defaultState;
  return { name: initial.name, color: initial.color, icon: initial.icon };
}

export default function CategoryFormModal({ open, onClose, onSubmit, initial, title }: CategoryFormModalProps) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none hidden"}`} aria-hidden={!open}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed inset-0 flex items-end justify-center sm:items-center">
        <div className="relative z-10 m-0 w-full max-w-lg overflow-hidden rounded-t-2xl bg-white shadow-2xl animate-scale-in sm:m-4 sm:rounded-2xl dark:bg-slate-900">
          {open && (
            <CategoryFormContent
              key={initial?.id ?? "new"}
              initialState={buildInitialState(initial)}
              onClose={onClose}
              onSubmit={onSubmit}
              title={title}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function CategoryFormContent({
  initialState,
  onClose,
  onSubmit,
  title,
}: {
  initialState: ReturnType<typeof buildInitialState>;
  onClose: () => void;
  onSubmit: (input: { name: string; color: string; icon: string }) => void;
  title: string;
}) {
  const [state, setState] = useState(initialState);
  const [error, setError] = useState<string | undefined>(undefined);

  const submit = () => {
    if (!state.name.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    onSubmit({ name: state.name.trim(), color: state.color, icon: state.icon });
    onClose();
  };

  return (
    <>
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Cerrar"
        >
          ✕
        </button>
      </div>
      <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
        <Input
          label="Nombre"
          value={state.name}
          onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))}
          error={error}
          placeholder="Ej. Inglés"
          autoFocus
        />
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/50">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: state.color }}
          >
            <CategoryIcon name={state.icon} size={18} />
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-300">Vista previa</span>
        </div>
        <ColorPicker value={state.color} onChange={(color) => setState((s) => ({ ...s, color }))} label="Color" />
        <IconPicker value={state.icon} onChange={(icon) => setState((s) => ({ ...s, icon }))} color={state.color} label="Icono" />
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/40">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={submit} leftIcon={<Save size={16} />}>
          Guardar
        </Button>
      </div>
    </>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  danger,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none hidden"}`} aria-hidden={!open}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={onCancel} />
      <div className="fixed inset-0 flex items-end justify-center sm:items-center">
        <div className="relative z-10 m-0 w-full max-w-sm overflow-hidden rounded-t-2xl bg-white shadow-2xl animate-scale-in sm:m-4 sm:rounded-2xl dark:bg-slate-900">
          <div className="px-6 py-5">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">{title}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/40">
            <Button variant="ghost" onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} leftIcon={danger ? <Trash2 size={16} /> : <Plus size={16} />}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
