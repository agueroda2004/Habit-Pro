import { useRef, useState } from "react";
import { Download, Upload, FileJson, Trash2, AlertTriangle } from "lucide-react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAppContext } from "../context/appContextValue";
import { pushToast } from "../components/ui/toastBus";
import { ConfirmModal } from "../components/categories/CategoryFormModal";

export default function BackupPage() {
  const { exportData, importData, previewImport, resetData, state } = useAppContext();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<{
    habitCount: number;
    categoryCount: number;
    entryCount: number;
  } | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingText, setPendingText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setPreview(null);
    try {
      const text = await file.text();
      const result = previewImport(text);
      setPreview({
        habitCount: result.habitCount,
        categoryCount: result.categoryCount,
        entryCount: result.entryCount,
      });
      setPendingFile(file);
      setPendingText(text);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Archivo inválido";
      setError(message);
    }
  };

  const applyImport = () => {
    if (!pendingText) return;
    try {
      importData(pendingText);
      pushToast("success", "Datos restaurados");
      setPendingFile(null);
      setPendingText(null);
      setPreview(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "No se pudo importar";
      pushToast("error", message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">Respaldo</p>
        <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 sm:text-3xl">
          Importar y exportar
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Toda tu información se almacena localmente. Genera copias de seguridad para mantenerla a salvo.
        </p>
      </header>

      <Card padding="md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileJson size={18} className="text-brand-500" />
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Exportar datos</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Descarga un archivo JSON con todos tus hábitos, categorías, registros y ajustes.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Actual: {state.habits.length} hábitos, {state.categories.length} categorías, {state.entries.length} registros.
            </p>
          </div>
          <Button leftIcon={<Download size={16} />} onClick={() => { exportData(); pushToast("success", "Archivo descargado"); }}>
            Exportar JSON
          </Button>
        </div>
      </Card>

      <Card padding="md">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Upload size={18} className="text-brand-500" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Importar datos</h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Selecciona un archivo JSON previamente exportado. Validaremos la estructura antes de aplicar los cambios.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" leftIcon={<Upload size={16} />} onClick={() => fileRef.current?.click()}>
              Seleccionar archivo
            </Button>
            {pendingFile && (
              <span className="text-xs text-slate-500 dark:text-slate-400">{pendingFile.name}</span>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          {preview && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-800/50">
              <p className="font-medium text-slate-800 dark:text-slate-100">Archivo válido</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {preview.habitCount} hábitos · {preview.categoryCount} categorías · {preview.entryCount} registros
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button onClick={applyImport}>Restaurar datos</Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPreview(null);
                    setPendingFile(null);
                    setPendingText(null);
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      <Card padding="md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Trash2 size={18} className="text-rose-500" />
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Restablecer aplicación</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Elimina todos los hábitos, categorías y registros almacenados en este dispositivo. Esta acción no se puede deshacer.
            </p>
          </div>
          <Button variant="danger" leftIcon={<Trash2 size={16} />} onClick={() => setConfirmReset(true)}>
            Restablecer
          </Button>
        </div>
      </Card>

      <ConfirmModal
        open={confirmReset}
        title="Restablecer todos los datos"
        description="Se eliminarán hábitos, categorías y registros. La acción no se puede deshacer."
        confirmLabel="Sí, restablecer"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetData();
          setConfirmReset(false);
          pushToast("success", "Aplicación restablecida");
        }}
      />
    </div>
  );
}
