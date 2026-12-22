import seedBooksJson from "./seed-books.json";
import type { Book, SeedBook, SiteSettings } from "./types";
import { getSql, hasDatabaseUrl } from "./db";
import { getBooksColumnFlags, isUndefinedColumnError, parseTimestamp, resetBooksColumnCache } from "./schema";
import { seededShuffle } from "./shuffle";
import { LATEST_ADDITIONS_LABEL } from "./site";

export const seedBooks = seedBooksJson as SeedBook[];

const seedBySlug = new Map(seedBooks.map((book) => [book.slug, book]));

export const defaultSettings: SiteSettings = {
  shuffleSeed: "1",
  latestBatchLabel: LATEST_ADDITIONS_LABEL,
  amazonTag: "",
  bookshopAffiliateId: "",
};

function fallbackBooks(): Book[] {
  return seedBooks.map((book, index) => ({
    id: index + 1,
    slug: book.slug,
    title: book.title,
    author: book.author,
    series: book.series,
    category: book.category,
    secondaryCategory: book.secondaryCategory,
    rating: book.rating,
    year: book.year,
    hook: book.hook,
    coverUrl: book.coverUrl,
    amazonQuery: book.amazonQuery,
    bookshopQuery: book.bookshopQuery,
    hasAudible: book.hasAudible,
    isLatestBatch: book.isLatestBatch,
    sortPosition: book.sortPosition,
    batchLabel: book.batchLabel,
    zekesNote: null,
    createdAt: null,
    updatedAt: null,
  }));
}

export function mapBookRow(row: Record<string, unknown>): Book {
  const slug = String(row.slug);
  const seed = seedBySlug.get(slug);
  const category = row.category ? String(row.category) : "";
  return {
    id: Number(row.id),
    slug,
    title: String(row.title),
    author: String(row.author),
    series: row.series ? String(row.series) : null,
    category,
    secondaryCategory: seed && seed.category === category ? seed.secondaryCategory ?? null : null,
    rating: Number(row.rating),
    year: Number(row.year),
    hook: String(row.hook),
    coverUrl: String(row.cover_url),
    amazonQuery: String(row.amazon_query),
    bookshopQuery: String(row.bookshop_query),
    hasAudible: seed?.hasAudible ?? true,
    isLatestBatch: Boolean(row.is_latest_batch),
    sortPosition: Number(row.sort_position ?? 0),
    batchLabel: row.batch_label ? String(row.batch_label) : null,
    zekesNote: row.zekes_note ? String(row.zekes_note).trim() || null : null,
    createdAt: parseTimestamp(row.created_at),
    updatedAt: parseTimestamp(row.updated_at),
  };
}

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded() {
  if (!hasDatabaseUrl()) return;
  if (!seedPromise) {
    seedPromise = seedIfEmpty().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  await seedPromise;
}

async function seedIfEmpty() {
  const sql = getSql();
  const countRows = await sql`SELECT COUNT(*)::int AS n FROM books`;
  const count = Number(countRows[0]?.n ?? 0);
  if (count > 0) return;

  for (const book of seedBooks) {
    await sql`
      INSERT INTO books (
        slug, title, author, series, category, rating, year, hook,
        cover_url, amazon_query, bookshop_query, batch_label,
        is_latest_batch, sort_position
      ) VALUES (
        ${book.slug}, ${book.title}, ${book.author}, ${book.series}, ${book.category},
        ${book.rating}, ${book.year}, ${book.hook}, ${book.coverUrl},
        ${book.amazonQuery}, ${book.bookshopQuery}, ${book.batchLabel},
        ${book.isLatestBatch}, ${book.sortPosition}
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }
}

export async function getSettings(): Promise<SiteSettings> {
  if (!hasDatabaseUrl()) return defaultSettings;
  try {
    await ensureSeeded();
    const sql = getSql();
    const rows = await sql`SELECT key, value FROM site_settings`;
    const map = Object.fromEntries(rows.map((row) => [String(row.key), String(row.value ?? "")]));
    return {
      shuffleSeed: map.shuffle_seed || "1",
      latestBatchLabel: map.latest_batch_label || LATEST_ADDITIONS_LABEL,
      amazonTag: map.amazon_tag || "",
      bookshopAffiliateId: map.bookshop_affiliate_id || "",
    };
  } catch {
    return defaultSettings;
  }
}

export async function getBooks(): Promise<Book[]> {
  if (!hasDatabaseUrl()) {
    return seededShuffle(fallbackBooks(), defaultSettings.shuffleSeed);
  }
  try {
    await ensureSeeded();
    const settings = await getSettings();
    const rows = await selectBookRows();
    const books = rows.map((row) => mapBookRow(row as Record<string, unknown>));
    return seededShuffle(books, settings.shuffleSeed);
  } catch {
    return seededShuffle(fallbackBooks(), defaultSettings.shuffleSeed);
  }
}

async function selectBookRows() {
  const sql = getSql();
  const flags = await getBooksColumnFlags();
  try {
    if (flags.zekesNote && flags.createdAt && flags.updatedAt) {
      return await sql`
        SELECT id, slug, title, author, series, category, rating, year, hook,
               cover_url, amazon_query, bookshop_query, batch_label,
               is_latest_batch, sort_position, zekes_note, created_at, updated_at
        FROM books
      `;
    }
    if (flags.zekesNote) {
      return await sql`
        SELECT id, slug, title, author, series, category, rating, year, hook,
               cover_url, amazon_query, bookshop_query, batch_label,
               is_latest_batch, sort_position, zekes_note
        FROM books
      `;
    }
    if (flags.createdAt && flags.updatedAt) {
      return await sql`
        SELECT id, slug, title, author, series, category, rating, year, hook,
               cover_url, amazon_query, bookshop_query, batch_label,
               is_latest_batch, sort_position, created_at, updated_at
        FROM books
      `;
    }
    return await sql`
      SELECT id, slug, title, author, series, category, rating, year, hook,
             cover_url, amazon_query, bookshop_query, batch_label,
             is_latest_batch, sort_position
      FROM books
    `;
  } catch (error) {
    if (!isUndefinedColumnError(error)) throw error;
    resetBooksColumnCache();
    return await sql`
      SELECT id, slug, title, author, series, category, rating, year, hook,
             cover_url, amazon_query, bookshop_query, batch_label,
             is_latest_batch, sort_position
      FROM books
    `;
  }
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
