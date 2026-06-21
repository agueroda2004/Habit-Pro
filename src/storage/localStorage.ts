import type { AppState } from "../types";
import { DEFAULT_CATEGORIES, SCHEMA_VERSION, STORAGE_KEY } from "../constants/defaults";
import { nowIso, toDateString } from "../utils/date";
import { createId } from "../utils/id";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const raw = window.localStorage.getItem(`${STORAGE_KEY}:theme`);
  if (raw === "light" || raw === "dark") return raw;
  return getSystemTheme();
}

function buildInitialCategories(): AppState["categories"] {
  const now = nowIso();
  return DEFAULT_CATEGORIES.map((c) => ({
    id: createId(),
    name: c.name,
    color: c.color,
    icon: c.icon,
    createdAt: now,
  }));
}

export function buildInitialState(): AppState {
  const now = nowIso();
  return {
    version: SCHEMA_VERSION,
    habits: [],
    categories: buildInitialCategories(),
    entries: [],
    theme: getStoredTheme(),
    meta: { createdAt: now, updatedAt: now },
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") return buildInitialState();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = buildInitialState();
    saveState(initial);
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as AppState;
    if (parsed.version !== SCHEMA_VERSION) {
      const initial = buildInitialState();
      saveState(initial);
      return initial;
    }
    if (!parsed.categories || parsed.categories.length === 0) {
      parsed.categories = buildInitialCategories();
    }
    parsed.theme = getStoredTheme();
    return parsed;
  } catch {
    const initial = buildInitialState();
    saveState(initial);
    return initial;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  const next: AppState = { ...state, meta: { ...state.meta, updatedAt: nowIso() } };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.localStorage.setItem(`${STORAGE_KEY}:theme`, next.theme);
}

export function clearState(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(`${STORAGE_KEY}:theme`);
}

export function exportToJson(state: AppState): string {
  const exportState: AppState = {
    ...state,
    meta: { ...state.meta, updatedAt: nowIso() },
  };
  return JSON.stringify(exportState, null, 2);
}

export function importFromJson(text: string): AppState {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Archivo inválido");
  }
  const now = nowIso();
  return {
    ...(parsed as AppState),
    meta: { createdAt: now, updatedAt: now },
  };
}

export { toDateString };
