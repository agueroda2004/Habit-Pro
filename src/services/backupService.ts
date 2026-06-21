import type { AppState } from "../types";
import { buildAppState, validateAppState } from "../utils/validation";
import { exportToJson, importFromJson } from "../storage/localStorage";

export interface ExportPayload {
  filename: string;
  content: string;
}

export function buildExport(state: AppState): ExportPayload {
  const date = new Date().toISOString().slice(0, 10);
  return {
    filename: `habit-pro-${date}.json`,
    content: exportToJson(state),
  };
}

export function downloadExport(state: AppState): void {
  if (typeof window === "undefined") return;
  const { filename, content } = buildExport(state);
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface ImportPreview {
  habitCount: number;
  categoryCount: number;
  entryCount: number;
  theme: "light" | "dark";
  raw: AppState;
}

export function parseImport(text: string): ImportPreview {
  const parsed = JSON.parse(text);
  const validation = validateAppState(parsed);
  if (!validation.valid) {
    throw new Error(validation.error ?? "Archivo inválido");
  }
  const state = buildAppState(parsed);
  return {
    habitCount: state.habits.length,
    categoryCount: state.categories.length,
    entryCount: state.entries.length,
    theme: state.theme,
    raw: state,
  };
}

export function buildImportedState(text: string): AppState {
  return importFromJson(text);
}
