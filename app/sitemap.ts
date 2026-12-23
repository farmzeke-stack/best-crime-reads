import type { MetadataRoute } from "next";
import { featuredAuthors } from "@/lib/authors";
import {
  CATALOG_FALLBACK_DATE,
  PRIVACY_LAST_MODIFIED,
  getAboutLastModified,
  getAuthorLastModified,
  getCatalogLastModified,
} from "@/lib/freshness";
import { RECOMMENDED_SITES_LAST_MODIFIED, RECOMMENDED_SITES_PATH } from "@/lib/recommended-sites";
import { getBooks } from "@/lib/seed";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

type SitemapEntry = {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
  lastModified: Date;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = await getBooks();
  const catalogLastModified = (await getCatalogLastModified()) || CATALOG_FALLBACK_DATE;
  const aboutLastModified = await getAboutLastModified();
  const authors = featuredAuthors(books);

  const staticPages: SitemapEntry[] = [
    { path: "/", changeFrequency: "daily", priority: 1, lastModified: catalogLastModified },
    { path: "/about", changeFrequency: "monthly", priority: 0.6, lastModified: aboutLastModified },
    { path: "/authors", changeFrequency: "weekly", priority: 0.7, lastModified: catalogLastModified },
    {
      path: RECOMMENDED_SITES_PATH,
      changeFrequency: "monthly",
      priority: 0.6,
      lastModified: RECOMMENDED_SITES_LAST_MODIFIED,
    },
    { path: "/privacy.html", changeFrequency: "yearly", priority: 0.3, lastModified: PRIVACY_LAST_MODIFIED },
  ];

  const authorPages: SitemapEntry[] = await Promise.all(
    authors.map(async (author) => ({
      path: `/authors/${author.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
      lastModified: await getAuthorLastModified(author.name, author.books),
    })),
  );

  return [...staticPages, ...authorPages].map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: page.lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
