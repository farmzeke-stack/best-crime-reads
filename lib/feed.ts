import { getSql, hasDatabaseUrl } from "./db";
import { seedBooks } from "./seed";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from "./site";

export type FeedBook = {
  slug: string;
  title: string;
  author: string;
  hook: string;
  year: number;
  rating: number;
  publishedAt: Date;
};

const FEED_LIMIT = 50;

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function fallbackFeedBooks(): FeedBook[] {
  return seedBooks
    .filter((book) => book.isLatestBatch)
    .sort((a, b) => b.year - a.year || a.sortPosition - b.sortPosition || a.title.localeCompare(b.title))
    .slice(0, FEED_LIMIT)
    .map((book) => ({
      slug: book.slug,
      title: book.title,
      author: book.author,
      hook: book.hook,
      year: book.year,
      rating: book.rating,
      publishedAt: new Date(`${book.year}-01-01T00:00:00.000Z`),
    }));
}

export async function getLatestFeedBooks(): Promise<FeedBook[]> {
  if (!hasDatabaseUrl()) return fallbackFeedBooks();

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT slug, title, author, hook, year, rating
      FROM books
      ORDER BY is_latest_batch DESC, year DESC, sort_position ASC, title ASC
      LIMIT 50
    `;

    if (!rows.length) return fallbackFeedBooks();

    return rows.map((row) => {
      const year = Number(row.year);
      return {
        slug: String(row.slug),
        title: String(row.title),
        author: String(row.author),
        hook: String(row.hook),
        year,
        rating: Number(row.rating),
        publishedAt: new Date(`${year}-01-01T00:00:00.000Z`),
      };
    });
  } catch {
    return fallbackFeedBooks();
  }
}

export function buildRssXml(books: FeedBook[]) {
  const items = books
    .map((book) => {
      const title = `${book.title} by ${book.author}`;
      const description = `${book.hook} Rated ${book.rating} stars. Published ${book.year}.`;
      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(absoluteUrl("/"))}</link>
      <guid isPermaLink="false">${escapeXml(book.slug)}</guid>
      <description>${escapeXml(description)}</description>
      <pubDate>${book.publishedAt.toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(absoluteUrl("/"))}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}
