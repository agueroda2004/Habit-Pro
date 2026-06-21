export const APP_NAME = "Habit Pro";

export const STORAGE_KEY = "habit-pro:state:v1";

export const SCHEMA_VERSION = 1;

export const DEFAULT_CATEGORIES: Array<{
  name: string;
  color: string;
  icon: string;
}> = [
  { name: "Inglés", color: "#3b82f6", icon: "languages" },
  { name: "Programación", color: "#6366f1", icon: "code" },
  { name: "Lectura", color: "#8b5cf6", icon: "book" },
  { name: "Salud", color: "#10b981", icon: "heart" },
  { name: "Ejercicio", color: "#f59e0b", icon: "dumbbell" },
  { name: "Espiritualidad", color: "#ec4899", icon: "star" },
];

export const TIME_INCREMENT_MINUTES = 5;

export const MAX_GOAL_MINUTES = 24 * 60;
