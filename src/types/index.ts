export type ThemeMode = "light" | "dark";

export interface AppState {
  version: number;
  habits: import("./habit").Habit[];
  categories: import("./category").Category[];
  entries: import("./entry").Entry[];
  theme: ThemeMode;
  meta: {
    createdAt: string;
    updatedAt: string;
  };
}
