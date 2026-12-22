import { isShelfCategory } from "./categories";
import { getSql } from "./db";
import { getBooksColumnFlags, isUndefinedColumnError, resetBooksColumnCache } from "./schema";
import { mapBookRow } from "./seed";
import { LATEST_ADDITIONS_LABEL } from "./site";
import type { Book } from "./types";

export type BookUpdateInput = {
  title: string;
  author: string;
  series: string | null;
  category: string;
  rating: number;
  year: number;
  hook: string;
  coverUrl: string;
  amazonQuery: string;
  bookshopQuery: string;
  isLatestBatch: boolean;
  batchLabel: string | null;
  sortPosition: number;
  zekesNote: string | null;
};

export function parseBookUpdate(body: Record<string, unknown> | null): { data?: BookUpdateInput; error?: string } {
  if (!body) return { error: "Book details are required." };

  const title = String(body.title || "").trim();
  const author = String(body.author || "").trim();
  const series = String(body.series || "").trim() || null;
  const category = String(body.category || "").trim();
  const rating = Number(body.rating);
  const year = Number(body.year);
  const hook = String(body.hook || "").trim();
  const coverUrl = String(body.coverUrl || "").trim();
  const amazonQuery = String(body.amazonQuery || `${title} ${author}`).trim();
  const bookshopQuery = String(body.bookshopQuery || `${title} ${author}`).trim();
  const isLatestBatch = Boolean(body.isLatestBatch);
  const batchLabelRaw = String(body.batchLabel || "").trim();
  const sortPosition = Number(body.sortPosition ?? 0);
  const zekesNote = String(body.zekesNote || "").trim() || null;

  if (!title || !author || !hook || !coverUrl) {
    return { error: "Title, author, hook, and cover URL are required." };
  }
  if (category && !isShelfCategory(category)) {
    return { error: "Please choose a valid shelf category." };
  }
  if (!Number.isFinite(rating) || rating < 4.5 || rating > 5) {
    return { error: "Rating must be between 4.5 and 5." };
  }
  if (!Number.isInteger(year) || year < 1800) {
    return { error: "Please enter a valid publication year." };
  }
  if (!Number.isInteger(sortPosition) || sortPosition < 0) {
    return { error: "Sort position must be a whole number of 0 or higher." };
  }

  return {
    data: {
      title,
      author,
      series,
      category,
      rating,
      year,
      hook,
      coverUrl,
      amazonQuery,
      bookshopQuery,
      isLatestBatch,
      batchLabel: isLatestBatch ? batchLabelRaw || LATEST_ADDITIONS_LABEL : batchLabelRaw || null,
      sortPosition,
      zekesNote,
    },
  };
}

async function selectBookById(id: number) {
  const sql = getSql();
  const flags = await getBooksColumnFlags();
  try {
    if (flags.zekesNote && flags.createdAt && flags.updatedAt) {
      return await sql`
        SELECT id, slug, title, author, series, category, rating, year, hook,
               cover_url, amazon_query, bookshop_query, batch_label,
               is_latest_batch, sort_position, zekes_note, created_at, updated_at
        FROM books
        WHERE id = ${id}
        LIMIT 1
      `;
    }
    if (flags.zekesNote) {
      return await sql`
        SELECT id, slug, title, author, series, category, rating, year, hook,
               cover_url, amazon_query, bookshop_query, batch_label,
               is_latest_batch, sort_position, zekes_note
        FROM books
        WHERE id = ${id}
        LIMIT 1
      `;
    }
    return await sql`
      SELECT id, slug, title, author, series, category, rating, year, hook,
             cover_url, amazon_query, bookshop_query, batch_label,
             is_latest_batch, sort_position
      FROM books
      WHERE id = ${id}
      LIMIT 1
    `;
  } catch (error) {
    if (!isUndefinedColumnError(error)) throw error;
    resetBooksColumnCache();
    return await sql`
      SELECT id, slug, title, author, series, category, rating, year, hook,
             cover_url, amazon_query, bookshop_query, batch_label,
             is_latest_batch, sort_position
      FROM books
      WHERE id = ${id}
      LIMIT 1
    `;
  }
}

export async function insertBook(input: {
  slug: string;
  title: string;
  author: string;
  series: string | null;
  category: string;
  rating: number;
  year: number;
  hook: string;
  coverUrl: string;
  amazonQuery: string;
  bookshopQuery: string;
  batchLabel: string | null;
  isLatestBatch: boolean;
  zekesNote: string | null;
}) {
  const sql = getSql();
  const flags = await getBooksColumnFlags();
  try {
    if (flags.zekesNote) {
      const rows = await sql`
        INSERT INTO books (
          slug, title, author, series, category, rating, year, hook,
          cover_url, amazon_query, bookshop_query, batch_label, is_latest_batch, sort_position, zekes_note
        ) VALUES (
          ${input.slug}, ${input.title}, ${input.author}, ${input.series}, ${input.category}, ${input.rating}, ${input.year}, ${input.hook},
          ${input.coverUrl}, ${input.amazonQuery}, ${input.bookshopQuery},
          ${input.batchLabel}, ${input.isLatestBatch}, ${0}, ${input.zekesNote}
        )
        RETURNING id
      `;
      return Number(rows[0].id);
    }
  } catch (error) {
    if (!isUndefinedColumnError(error)) throw error;
    resetBooksColumnCache();
  }

  const rows = await sql`
    INSERT INTO books (
      slug, title, author, series, category, rating, year, hook,
      cover_url, amazon_query, bookshop_query, batch_label, is_latest_batch, sort_position
    ) VALUES (
      ${input.slug}, ${input.title}, ${input.author}, ${input.series}, ${input.category}, ${input.rating}, ${input.year}, ${input.hook},
      ${input.coverUrl}, ${input.amazonQuery}, ${input.bookshopQuery},
      ${input.batchLabel}, ${input.isLatestBatch}, ${0}
    )
    RETURNING id
  `;
  return Number(rows[0].id);
}

export async function getBookById(id: number): Promise<Book | null> {
  const rows = await selectBookById(id);
  if (!rows[0]) return null;
  return mapBookRow(rows[0] as Record<string, unknown>);
}

export async function updateBookById(id: number, input: BookUpdateInput): Promise<Book | null> {
  const sql = getSql();
  const flags = await getBooksColumnFlags();

  try {
    if (flags.zekesNote && flags.updatedAt) {
      await sql`
        UPDATE books
        SET title = ${input.title},
            author = ${input.author},
            series = ${input.series},
            category = ${input.category},
            rating = ${input.rating},
            year = ${input.year},
            hook = ${input.hook},
            cover_url = ${input.coverUrl},
            amazon_query = ${input.amazonQuery},
            bookshop_query = ${input.bookshopQuery},
            batch_label = ${input.batchLabel},
            is_latest_batch = ${input.isLatestBatch},
            sort_position = ${input.sortPosition},
            zekes_note = ${input.zekesNote},
            updated_at = NOW()
        WHERE id = ${id}
      `;
    } else if (flags.zekesNote) {
      await sql`
        UPDATE books
        SET title = ${input.title},
            author = ${input.author},
            series = ${input.series},
            category = ${input.category},
            rating = ${input.rating},
            year = ${input.year},
            hook = ${input.hook},
            cover_url = ${input.coverUrl},
            amazon_query = ${input.amazonQuery},
            bookshop_query = ${input.bookshopQuery},
            batch_label = ${input.batchLabel},
            is_latest_batch = ${input.isLatestBatch},
            sort_position = ${input.sortPosition},
            zekes_note = ${input.zekesNote}
        WHERE id = ${id}
      `;
    } else if (flags.updatedAt) {
      await sql`
        UPDATE books
        SET title = ${input.title},
            author = ${input.author},
            series = ${input.series},
            category = ${input.category},
            rating = ${input.rating},
            year = ${input.year},
            hook = ${input.hook},
            cover_url = ${input.coverUrl},
            amazon_query = ${input.amazonQuery},
            bookshop_query = ${input.bookshopQuery},
            batch_label = ${input.batchLabel},
            is_latest_batch = ${input.isLatestBatch},
            sort_position = ${input.sortPosition},
            updated_at = NOW()
        WHERE id = ${id}
      `;
    } else {
      await sql`
        UPDATE books
        SET title = ${input.title},
            author = ${input.author},
            series = ${input.series},
            category = ${input.category},
            rating = ${input.rating},
            year = ${input.year},
            hook = ${input.hook},
            cover_url = ${input.coverUrl},
            amazon_query = ${input.amazonQuery},
            bookshop_query = ${input.bookshopQuery},
            batch_label = ${input.batchLabel},
            is_latest_batch = ${input.isLatestBatch},
            sort_position = ${input.sortPosition}
        WHERE id = ${id}
      `;
    }
  } catch (error) {
    if (!isUndefinedColumnError(error)) throw error;
    resetBooksColumnCache();
    await sql`
      UPDATE books
      SET title = ${input.title},
          author = ${input.author},
          series = ${input.series},
          category = ${input.category},
          rating = ${input.rating},
          year = ${input.year},
          hook = ${input.hook},
          cover_url = ${input.coverUrl},
          amazon_query = ${input.amazonQuery},
          bookshop_query = ${input.bookshopQuery},
          batch_label = ${input.batchLabel},
          is_latest_batch = ${input.isLatestBatch},
          sort_position = ${input.sortPosition}
      WHERE id = ${id}
    `;
  }

  return getBookById(id);
}
