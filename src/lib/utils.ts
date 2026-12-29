import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Core's formatDateTime default (care_fe Utils/utils.ts): "hh:mm A; DD/MM/YYYY",
 * date only when the time is exactly midnight. */
export function formatDateTime(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return "-";
  const p = (n: number) => String(n).padStart(2, "0");
  const d = `${p(date.getDate())}/${p(date.getMonth() + 1)}/${date.getFullYear()}`;
  if (
    !date.getHours() &&
    !date.getMinutes() &&
    !date.getSeconds() &&
    !date.getMilliseconds()
  )
    return d;
  return `${p(date.getHours() % 12 || 12)}:${p(date.getMinutes())} ${date.getHours() < 12 ? "AM" : "PM"}; ${d}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
