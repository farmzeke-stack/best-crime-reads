import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

type SitemapEntry = {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
};

// Add future public routes here, for example:
// { path: "/about", changeFrequency: "monthly", priority: 0.6 }
const staticPages: SitemapEntry[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/privacy.html", changeFrequency: "yearly", priority: 0.3 },
];

// Future author pages can be appended from a slug list:
// const authorPages: SitemapEntry[] = authorSlugs.map((slug) => ({
//   path: `/authors/${slug}`,
//   changeFrequency: "weekly",
//   priority: 0.5,
// }));
const authorPages: SitemapEntry[] = [];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [...staticPages, ...authorPages].map((page) => ({
    url: absoluteUrl(page.path),
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
