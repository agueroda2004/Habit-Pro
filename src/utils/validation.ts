import type { AppState } from "../types";
import type { Category } from "../types/category";
import type { Entry } from "../types/entry";
import type { Habit } from "../types/habit";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateCategory(raw: unknown, index: number): Category | null {
  if (!isObject(raw)) throw new Error(`Categoría #${index + 1} inválida`);
  if (!isString(raw.id) || raw.id.length === 0) throw new Error(`Categoría #${index + 1} sin id`);
  if (!isString(raw.name) || raw.name.length === 0) throw new Error(`Categoría #${index + 1} sin nombre`);
  if (!isString(raw.color)) throw new Error(`Categoría #${index + 1} sin color`);
  if (!isString(raw.icon)) throw new Error(`Categoría #${index + 1} sin icono`);
  if (!isString(raw.createdAt)) throw new Error(`Categoría #${index + 1} sin fecha de creación`);
  return {
    id: raw.id,
    name: raw.name,
    color: raw.color,
    icon: raw.icon,
    createdAt: raw.createdAt,
  };
}

function validateHabit(raw: unknown, index: number): Habit | null {
  if (!isObject(raw)) throw new Error(`Hábito #${index + 1} inválido`);
  if (!isString(raw.id) || raw.id.length === 0) throw new Error(`Hábito #${index + 1} sin id`);
  if (!isString(raw.name) || raw.name.length === 0) throw new Error(`Hábito #${index + 1} sin nombre`);
  if (!isString(raw.description)) throw new Error(`Hábito #${index + 1} sin descripción`);
  if (raw.type !== "time" && raw.type !== "check") throw new Error(`Hábito #${index + 1} con tipo inválido`);
  if (raw.categoryId !== null && !isString(raw.categoryId)) throw new Error(`Hábito #${index + 1} con categoría inválida`);
  if (!Array.isArray(raw.days)) throw new Error(`Hábito #${index + 1} sin días`);
  const days: number[] = [];
  for (const d of raw.days) {
    if (!isNumber(d) || d < 1 || d > 7) throw new Error(`Hábito #${index + 1} con días inválidos`);
    days.push(d);
  }
  if (!isNumber(raw.goal) || raw.goal < 0) throw new Error(`Hábito #${index + 1} con objetivo inválido`);
  if (!isBoolean(raw.active)) throw new Error(`Hábito #${index + 1} con active inválido`);
  if (!isString(raw.createdAt)) throw new Error(`Hábito #${index + 1} sin createdAt`);
  if (!isString(raw.updatedAt)) throw new Error(`Hábito #${index + 1} sin updatedAt`);
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    type: raw.type,
    categoryId: raw.categoryId,
    days: days as Habit["days"],
    goal: raw.goal,
    active: raw.active,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function validateEntry(raw: unknown, index: number): Entry | null {
  if (!isObject(raw)) throw new Error(`Registro #${index + 1} inválido`);
  if (!isString(raw.id) || raw.id.length === 0) throw new Error(`Registro #${index + 1} sin id`);
  if (!isString(raw.habitId) || raw.habitId.length === 0) throw new Error(`Registro #${index + 1} sin habitId`);
  if (!isString(raw.date) || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) throw new Error(`Registro #${index + 1} con fecha inválida`);
  if (!isNumber(raw.value)) throw new Error(`Registro #${index + 1} con valor inválido`);
  if (!isString(raw.createdAt)) throw new Error(`Registro #${index + 1} sin createdAt`);
  return {
    id: raw.id,
    habitId: raw.habitId,
    date: raw.date,
    value: raw.value,
    createdAt: raw.createdAt,
  };
}

export function validateAppState(raw: unknown): ValidationResult {
  if (!isObject(raw)) return { valid: false, error: "El archivo no contiene un objeto válido" };
  if (!isNumber(raw.version)) return { valid: false, error: "Falta la versión del esquema" };
  if (!Array.isArray(raw.habits)) return { valid: false, error: "Falta la lista de hábitos" };
  if (!Array.isArray(raw.categories)) return { valid: false, error: "Falta la lista de categorías" };
  if (!Array.isArray(raw.entries)) return { valid: false, error: "Falta la lista de registros" };
  if (raw.theme !== "light" && raw.theme !== "dark") return { valid: false, error: "Tema inválido" };

  try {
    raw.habits.map((h, i) => validateHabit(h, i));
    raw.categories.map((c, i) => validateCategory(c, i));
    raw.entries.map((e, i) => validateEntry(e, i));
    return { valid: true, error: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Estructura inválida";
    return { valid: false, error: message };
  }
}

export function buildAppState(raw: unknown): AppState {
  if (!isObject(raw)) throw new Error("Estado inválido");
  const result = validateAppState(raw);
  if (!result.valid) throw new Error(result.error ?? "Estado inválido");

  const meta = isObject(raw.meta) && isString(raw.meta.createdAt) && isString(raw.meta.updatedAt)
    ? { createdAt: raw.meta.createdAt, updatedAt: raw.meta.updatedAt }
    : { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };

  return {
    version: raw.version as number,
    habits: (raw.habits as unknown[]).map((h, i) => validateHabit(h, i)).filter((x): x is Habit => x !== null),
    categories: (raw.categories as unknown[]).map((c, i) => validateCategory(c, i)).filter((x): x is Category => x !== null),
    entries: (raw.entries as unknown[]).map((e, i) => validateEntry(e, i)).filter((x): x is Entry => x !== null),
    theme: raw.theme as "light" | "dark",
    meta,
  };
}
