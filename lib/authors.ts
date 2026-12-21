import { slugify } from "./seed";
import type { Book } from "./types";

export const MIN_AUTHOR_PAGE_BOOKS = 2;

const AUTHOR_SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "v"]);

export function authorLastName(name: string) {
  const primary = name.split(/\s*(?:&| and )\s*/i)[0]?.trim() || name.trim();
  const parts = primary
    .replace(/,/g, " ")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  while (parts.length > 1 && AUTHOR_SUFFIXES.has(parts[parts.length - 1].replace(/\./g, "").toLowerCase())) {
    parts.pop();
  }

  return (parts[parts.length - 1] || primary).replace(/[^A-Za-z'-]/g, "") || primary;
}

export function compareAuthorsByLastName(a: string, b: string) {
  const lastCompare = authorLastName(a).localeCompare(authorLastName(b), "en", { sensitivity: "base" });
  if (lastCompare !== 0) return lastCompare;
  return a.localeCompare(b, "en", { sensitivity: "base" });
}

export type AuthorSummary = {
  name: string;
  slug: string;
  bookCount: number;
  books: Book[];
};

export type AuthorSeriesGroup = {
  series: string | null;
  books: Book[];
};

export function authorSlug(name: string) {
  return slugify(name);
}

export function groupBooksByAuthor(books: Book[]) {
  const grouped = new Map<string, Book[]>();
  for (const book of books) {
    const list = grouped.get(book.author);
    if (list) list.push(book);
    else grouped.set(book.author, [book]);
  }
  return grouped;
}

export function featuredAuthors(books: Book[]): AuthorSummary[] {
  const authors: AuthorSummary[] = [];
  for (const [name, authorBooks] of groupBooksByAuthor(books)) {
    if (authorBooks.length < MIN_AUTHOR_PAGE_BOOKS) continue;
    authors.push({
      name,
      slug: authorSlug(name),
      bookCount: authorBooks.length,
      books: authorBooks,
    });
  }
  return authors.sort((a, b) => compareAuthorsByLastName(a.name, b.name));
}

export function featuredAuthorHrefByName(books: Book[]) {
  const hrefs: Record<string, string> = {};
  for (const author of featuredAuthors(books)) {
    hrefs[author.name] = `/authors/${author.slug}`;
  }
  return hrefs;
}

export function getFeaturedAuthor(books: Book[], slug: string) {
  return featuredAuthors(books).find((author) => author.slug === slug) ?? null;
}

export function sortAuthorBooks(books: Book[]) {
  return [...books].sort((a, b) => {
    const seriesA = a.series?.trim() || "";
    const seriesB = b.series?.trim() || "";
    if (seriesA && !seriesB) return -1;
    if (!seriesA && seriesB) return 1;
    const seriesCompare = seriesA.localeCompare(seriesB);
    if (seriesCompare !== 0) return seriesCompare;
    if (a.year !== b.year) return a.year - b.year;
    return a.title.localeCompare(b.title);
  });
}

export function groupAuthorBooksBySeries(books: Book[]): AuthorSeriesGroup[] {
  const groups: AuthorSeriesGroup[] = [];
  for (const book of sortAuthorBooks(books)) {
    const series = book.series?.trim() || null;
    const last = groups[groups.length - 1];
    if (last && last.series === series) last.books.push(book);
    else groups.push({ series, books: [book] });
  }
  return groups;
}

export function relatedFeaturedAuthors(books: Book[], currentSlug: string, limit = 6) {
  return featuredAuthors(books)
    .filter((author) => author.slug !== currentSlug)
    .slice(0, limit);
}
