import { format, type Locale } from "date-fns";
import { es } from "date-fns/locale";

export function formatMinutes(value: number): string {
  if (value <= 0) return "0 min";
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}

export function formatPercent(value: number, fractionDigits: number = 0): string {
  if (!Number.isFinite(value)) return "0%";
  return `${value.toFixed(fractionDigits)}%`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("es-ES");
}

export function formatHumanDate(date: Date, locale: Locale = es): string {
  return format(date, "EEEE d 'de' MMMM, yyyy", { locale });
}

