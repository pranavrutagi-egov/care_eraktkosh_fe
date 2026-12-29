import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "DD/MM/YY, hh:mm A", as in the date column of core's Invoices table
 * (care_fe InvoicesData.tsx). */
export function formatDateTime(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return "-";
  const p = (n: number) => String(n).padStart(2, "0");
  const day = `${p(date.getDate())}/${p(date.getMonth() + 1)}/${p(date.getFullYear() % 100)}`;
  const time = `${p(date.getHours() % 12 || 12)}:${p(date.getMinutes())} ${date.getHours() < 12 ? "AM" : "PM"}`;
  return `${day}, ${time}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
