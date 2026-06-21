import type { AppState } from "../types";
import type { Category } from "../types/category";
import { createId } from "../utils/id";
import { nowIso } from "../utils/date";

export function listCategories(state: AppState): Category[] {
  return state.categories.slice().sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function getCategory(state: AppState, id: string | null): Category | null {
  if (!id) return null;
  return state.categories.find((c) => c.id === id) ?? null;
}

export function createCategory(state: AppState, input: { name: string; color: string; icon: string }): AppState {
  const category: Category = {
    id: createId(),
    name: input.name.trim(),
    color: input.color,
    icon: input.icon,
    createdAt: nowIso(),
  };
  return { ...state, categories: [...state.categories, category] };
}

export function updateCategory(state: AppState, id: string, patch: Partial<Omit<Category, "id" | "createdAt">>): AppState {
  return {
    ...state,
    categories: state.categories.map((c) => (c.id === id ? { ...c, ...patch, name: patch.name?.trim() ?? c.name } : c)),
  };
}

export function deleteCategory(state: AppState, id: string): AppState {
  return {
    ...state,
    categories: state.categories.filter((c) => c.id !== id),
    habits: state.habits.map((h) => (h.categoryId === id ? { ...h, categoryId: null } : h)),
  };
}
