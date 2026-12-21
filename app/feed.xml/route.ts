import { buildRssXml, getLatestFeedBooks } from "@/lib/feed";

export const dynamic = "force-dynamic";

export async function GET() {
  const books = await getLatestFeedBooks();
  const xml = buildRssXml(books);

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
