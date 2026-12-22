import { ABOUT_FALLBACK_DATE, getAboutContent } from "./about";
import { getSql, hasDatabaseUrl } from "./db";
import { getBooksColumnFlags, latestTimestamp, parseTimestamp } from "./schema";
import { getBooks } from "./seed";
import type { Book } from "./types";

export const CATALOG_FALLBACK_DATE = new Date(`${ABOUT_FALLBACK_DATE}T00:00:00.000Z`);
export const PRIVACY_LAST_MODIFIED = new Date("2026-12-20T00:00:00.000Z");

export function bookFreshnessDate(book: Pick<Book, "updatedAt" | "createdAt">) {
  return latestTimestamp([book.updatedAt, book.createdAt]);
}

export function latestBooksDate(books: Array<Pick<Book, "updatedAt" | "createdAt">>) {
  return latestTimestamp(books.flatMap((book) => [book.updatedAt, book.createdAt])) || CATALOG_FALLBACK_DATE;
}

export async function getCatalogLastModified() {
  if (!hasDatabaseUrl()) return CATALOG_FALLBACK_DATE;
  try {
    const flags = await getBooksColumnFlags();
    if (!flags.updatedAt && !flags.createdAt) return CATALOG_FALLBACK_DATE;
    const sql = getSql();
    const rows = flags.updatedAt && flags.createdAt
      ? await sql`SELECT MAX(COALESCE(updated_at, created_at)) AS latest FROM books`
      : flags.updatedAt
        ? await sql`SELECT MAX(updated_at) AS latest FROM books`
        : await sql`SELECT MAX(created_at) AS latest FROM books`;
    return latestTimestamp([parseTimestamp(rows[0]?.latest)]) || CATALOG_FALLBACK_DATE;
  } catch {
    const books = await getBooks();
    return latestBooksDate(books);
  }
}

export async function getAuthorLastModified(authorName: string, books: Book[]) {
  const fromBooks = latestTimestamp(books.flatMap((book) => [book.updatedAt, book.createdAt]));
  if (fromBooks) return fromBooks;
  if (!hasDatabaseUrl()) return CATALOG_FALLBACK_DATE;
  try {
    const flags = await getBooksColumnFlags();
    if (!flags.updatedAt && !flags.createdAt) return CATALOG_FALLBACK_DATE;
    const sql = getSql();
    const rows = flags.updatedAt && flags.createdAt
      ? await sql`SELECT MAX(COALESCE(updated_at, created_at)) AS latest FROM books WHERE author = ${authorName}`
      : flags.updatedAt
        ? await sql`SELECT MAX(updated_at) AS latest FROM books WHERE author = ${authorName}`
        : await sql`SELECT MAX(created_at) AS latest FROM books WHERE author = ${authorName}`;
    return latestTimestamp([parseTimestamp(rows[0]?.latest)]) || CATALOG_FALLBACK_DATE;
  } catch {
    return CATALOG_FALLBACK_DATE;
  }
}

export async function getAboutLastModified() {
  const about = await getAboutContent();
  return latestTimestamp([about.updatedAt]) || CATALOG_FALLBACK_DATE;
}
