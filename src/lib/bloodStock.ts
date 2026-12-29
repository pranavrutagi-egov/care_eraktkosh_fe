// Pure parsing of the eRaktKosh stock strings ("A+Ve : 3, A-Ve : 2"); kept
// import-free so it can be checked with plain node. See the backend design
// doc "Known upstream quirks" for why each defensive step exists.

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "O+",
  "O-",
  "AB+",
  "AB-",
  "Oh+",
  "Oh-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export type StockCount = {
  /** Displayed quantity: never negative; null when the count is unreadable. */
  qty: number | null;
  /** The upstream text, kept for a tooltip when it differs from `qty`. */
  raw: string;
};

/** 'A+Ve', 'A +ve', 'Oh+VE', 'AB -ve' -> 'A+', 'A+', 'Oh+', 'AB-'. */
export function normalizeBloodGroup(name: string): BloodGroup | null {
  const match = /^(ab|a|b|o|oh)([+-])ve$/i.exec(name.replace(/\s+/g, ""));
  if (!match) return null;
  const letters = match[1].toLowerCase();
  const label = letters === "oh" ? "Oh" : letters.toUpperCase();
  return `${label}${match[2]}` as BloodGroup;
}

/** Collapses the double and trailing spaces the portal leaves in names. */
export const cleanText = (value: string | null | undefined): string =>
  (value ?? "").replace(/\s+/g, " ").trim();

export function parseStock(
  value: string | null | undefined,
): Partial<Record<BloodGroup, StockCount>> {
  const result: Partial<Record<BloodGroup, StockCount>> = {};
  for (const part of (value ?? "").split(",")) {
    const at = part.lastIndexOf(":");
    if (at < 0) continue;
    const group = normalizeBloodGroup(part.slice(0, at));
    if (!group) continue;
    const raw = part.slice(at + 1).trim();
    const n = /^-?\d+$/.test(raw) ? Number(raw) : NaN;
    result[group] = { qty: Number.isNaN(n) ? null : Math.max(0, n), raw };
  }
  return result;
}

/** Merges both strings; a positive count in `available` wins over a 0. */
export function parseComponentStock(entry?: {
  available_WithQty?: string | null;
  not_available_WithQty?: string | null;
}): Partial<Record<BloodGroup, StockCount>> {
  return {
    ...parseStock(entry?.not_available_WithQty),
    ...parseStock(entry?.available_WithQty),
  };
}

/**
 * The stock entry of one component, matched as the backend does (case and
 * whitespace ignored). Undefined when the bank does not report it.
 */
export function findComponent<T>(
  components: Record<string, T> | null | undefined,
  name: string,
): T | undefined {
  const norm = (value: string) => cleanText(value).toLowerCase();
  return Object.entries(components ?? {}).find(
    ([key]) => norm(key) === norm(name),
  )?.[1];
}

/** True only when every reported count is a known 0 (negatives read as 0). */
export function isOutOfStock(
  stock: Partial<Record<BloodGroup, StockCount>>,
): boolean {
  return Object.values(stock).every((count) => count.qty === 0);
}

/**
 * The portal joins several numbers with , ; or /; "080-46688719/20" leaves
 * a "20" shorthand tail, so tokens with under 5 digits are dropped.
 */
export const splitPhones = (phone: string): string[] =>
  phone
    .split(/[,;/]/)
    .map((n) => n.trim())
    .filter((n) => n.replace(/\D/g, "").length >= 5);

/** 'Phone: 1, 2 ,Fax: -, Email: x@y' -> { phone, email }; '-' gives nothing. */
export function parseContact(value: string | null | undefined): {
  phone: string;
  email: string;
} {
  const text = cleanText(value);
  const phone = /phone:\s*(.*?)\s*(?:,\s*fax:|,\s*email:|$)/i.exec(text)?.[1];
  const email = /email:\s*(.*)$/i.exec(text)?.[1];
  const clean = (v?: string) => (v && v !== "-" ? v.trim() : "");
  return { phone: clean(phone), email: clean(email) };
}

/** 'YYYY-MM-DD HH:mm:ss' (no timezone upstream) -> Date, or null. */
export function parseEntryDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? null : date;
}
