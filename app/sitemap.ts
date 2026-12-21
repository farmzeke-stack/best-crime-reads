import type { MetadataRoute } from "next";
import { featuredAuthors } from "@/lib/authors";
import { getBooks } from "@/lib/seed";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

type SitemapEntry = {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
};

const staticPages: SitemapEntry[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/authors", changeFrequency: "weekly", priority: 0.7 },
  { path: "/privacy.html", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = await getBooks();
  const lastModified = new Date();
  const authorPages: SitemapEntry[] = featuredAuthors(books).map((author) => ({
    path: `/authors/${author.slug}`,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [...staticPages, ...authorPages].map((page) => ({
    url: absoluteUrl(page.path),
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
