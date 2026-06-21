import type { DayOfWeek } from "../types/habit";

export interface DayInfo {
  value: DayOfWeek;
  short: string;
  long: string;
  initial: string;
}

export const DAYS_OF_WEEK: DayInfo[] = [
  { value: 1, short: "Lun", long: "Lunes", initial: "L" },
  { value: 2, short: "Mar", long: "Martes", initial: "M" },
  { value: 3, short: "Mié", long: "Miércoles", initial: "X" },
  { value: 4, short: "Jue", long: "Jueves", initial: "J" },
  { value: 5, short: "Vie", long: "Viernes", initial: "V" },
  { value: 6, short: "Sáb", long: "Sábado", initial: "S" },
  { value: 7, short: "Dom", long: "Domingo", initial: "D" },
];

export const ALL_DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6, 7];

export function dayFromDate(date: Date): DayOfWeek {
  const js = date.getDay();
  return ((js === 0 ? 7 : js)) as DayOfWeek;
}

export function dayInfo(value: DayOfWeek): DayInfo {
  return DAYS_OF_WEEK.find((d) => d.value === value) ?? DAYS_OF_WEEK[0];
}
