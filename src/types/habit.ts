export type HabitType = "time" | "check";

export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Habit {
  id: string;
  name: string;
  description: string;
  type: HabitType;
  categoryId: string | null;
  days: DayOfWeek[];
  goal: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
