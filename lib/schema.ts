import { getSql, hasDatabaseUrl } from "./db";

export type BooksColumnFlags = {
  zekesNote: boolean;
  createdAt: boolean;
  updatedAt: boolean;
};

const EMPTY_FLAGS: BooksColumnFlags = {
  zekesNote: false,
  createdAt: false,
  updatedAt: false,
};

let cachedFlags: BooksColumnFlags | null = null;
let flagsPromise: Promise<BooksColumnFlags> | null = null;

export function isUndefinedColumnError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? String((error as { code?: unknown }).code || "") : "";
  const message = "message" in error ? String((error as { message?: unknown }).message || "") : String(error);
  return code === "42703" || /column .* does not exist/i.test(message);
}

export function resetBooksColumnCache() {
  cachedFlags = null;
  flagsPromise = null;
}

export async function getBooksColumnFlags(): Promise<BooksColumnFlags> {
  if (!hasDatabaseUrl()) return EMPTY_FLAGS;
  if (cachedFlags) return cachedFlags;
  if (!flagsPromise) {
    flagsPromise = loadBooksColumnFlags()
      .then((flags) => {
        cachedFlags = flags;
        return flags;
      })
      .catch(() => {
        flagsPromise = null;
        return EMPTY_FLAGS;
      });
  }
  return flagsPromise;
}

async function loadBooksColumnFlags(): Promise<BooksColumnFlags> {
  const sql = getSql();
  const rows = await sql`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'books'
      AND column_name IN ('zekes_note', 'created_at', 'updated_at')
  `;
  const names = new Set(rows.map((row) => String(row.column_name)));
  return {
    zekesNote: names.has("zekes_note"),
    createdAt: names.has("created_at"),
    updatedAt: names.has("updated_at"),
  };
}

export function parseTimestamp(value: unknown): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function latestTimestamp(values: Array<string | null | undefined>): Date | null {
  let latest: Date | null = null;
  for (const value of values) {
    if (!value) continue;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) continue;
    if (!latest || date > latest) latest = date;
  }
  return latest;
}

