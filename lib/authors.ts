import { slugify } from "./seed";
import type { Book } from "./types";

export const MIN_AUTHOR_PAGE_BOOKS = 3;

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
  return authors.sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name));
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
