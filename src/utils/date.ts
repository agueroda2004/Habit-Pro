import { format, parseISO, addDays, subDays, startOfDay, isAfter, isBefore, differenceInCalendarDays, eachDayOfInterval } from "date-fns";
import { es } from "date-fns/locale";
import { dayFromDate } from "../constants/days";
import type { DayOfWeek } from "../types/habit";

export function today(): Date {
  return startOfDay(new Date());
}

export function toDateString(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function fromDateString(value: string): Date {
  return parseISO(value);
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function formatHumanDate(date: Date): string {
  return format(date, "EEEE d 'de' MMMM, yyyy", { locale: es });
}

export function formatShortDate(date: Date): string {
  return format(date, "d MMM yyyy", { locale: es });
}

export function formatDayMonth(date: Date): string {
  return format(date, "d MMM", { locale: es });
}

export function dateAddDays(date: Date, days: number): Date {
  return addDays(date, days);
}

export function dateSubDays(date: Date, days: number): Date {
  return subDays(date, days);
}

export function daysBetween(start: Date, end: Date): Date[] {
  return eachDayOfInterval({ start, end });
}

export function daysCount(start: Date, end: Date): number {
  return differenceInCalendarDays(end, start);
}

export function isFutureDate(date: Date, reference: Date = new Date()): boolean {
  return isAfter(startOfDay(date), startOfDay(reference));
}

export function isPastDate(date: Date, reference: Date = new Date()): boolean {
  return isBefore(startOfDay(date), startOfDay(reference));
}

export function isScheduledOn(days: DayOfWeek[], date: Date): boolean {
  return days.includes(dayFromDate(date));
}

export function rangeOfDays(end: Date, count: number): Date[] {
  const start = subDays(end, count - 1);
  return eachDayOfInterval({ start, end });
}
