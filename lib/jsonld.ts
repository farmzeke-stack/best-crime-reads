import type { Book } from "./types";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from "./site";

export function homepageJsonLd(books: Book[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: absoluteUrl("/"),
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-US",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/apple-touch-icon.png"),
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#catalog`,
        name: "Curated 4.5+ star crime, mystery, and noir books",
        numberOfItems: books.length,
        itemListElement: books.map((book, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Book",
            name: book.title,
            author: {
              "@type": "Person",
              name: book.author,
            },
          },
        })),
      },
    ],
  };
}

function breadcrumbNode(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    ...breadcrumbNode(items),
  };
}

export function aboutJsonLd(about?: {
  curatorName: string;
  curatorBio: string;
  sameAsUrls: string[];
  updatedAt: string;
}) {
  const curatorName = about?.curatorName || 'Mark "Zeke" Newhall';
  const curatorBio =
    about?.curatorBio ||
    'BestCrimeReads.com is curated by Mark "Zeke" Newhall, a longtime editor who has personally read every book on the site.';
  const sameAs = about?.sameAsUrls?.filter(Boolean) ?? [];
  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${SITE_URL}/about#curator`,
    name: curatorName,
    jobTitle: "Curator",
    description: curatorBio.replace(/\s+/g, " ").trim(),
    url: absoluteUrl("/about"),
    worksFor: { "@id": `${SITE_URL}/#organization` },
  };
  if (sameAs.length > 0) person.sameAs = sameAs;

  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ]),
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: absoluteUrl("/"),
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: absoluteUrl("/"),
        founder: { "@id": `${SITE_URL}/about#curator` },
        employee: { "@id": `${SITE_URL}/about#curator` },
      },
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about#page`,
        url: absoluteUrl("/about"),
        name: "About BestCrimeReads.com",
        description:
          "BestCrimeReads.com is a personally curated catalog of crime, mystery, detective, and noir novels rated 4.5 stars or better. Every book has been read by the site's curator.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/about#curator` },
        author: { "@id": `${SITE_URL}/about#curator` },
        dateModified: about?.updatedAt || "2026-12-22",
      },
      person,
    ],
  };
}

export function recommendedSitesJsonLd(sites: { name: string; url: string; description: string }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Recommended Crime Sites", path: "/recommended-sites" },
      ]),
      {
        "@type": "ItemList",
        name: "Recommended crime, mystery, and detective websites",
        numberOfItems: sites.length,
        itemListElement: sites.map((site, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: site.url,
          name: site.name,
          description: site.description,
        })),
      },
    ],
  };
}

export function authorsIndexJsonLd(authors: { name: string; slug: string; bookCount: number }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Authors", path: "/authors" },
      ]),
      {
        "@type": "ItemList",
        name: "Featured crime fiction authors on BestCrimeReads.com",
        numberOfItems: authors.length,
        itemListElement: authors.map((author, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`/authors/${author.slug}`),
          name: author.name,
          description: `${author.bookCount} curated 4.5+ star books`,
        })),
      },
    ],
  };
}

export function authorPageJsonLd(author: string, slug: string, books: Book[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Authors", path: "/authors" },
        { name: author, path: `/authors/${slug}` },
      ]),
      {
        "@type": "ItemList",
        name: `Best ${author} books — 4.5+ star crime reads`,
        numberOfItems: books.length,
        itemListElement: books.map((book, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Book",
            name: book.title,
            author: {
              "@type": "Person",
              name: book.author,
            },
            datePublished: String(book.year),
          },
        })),
      },
    ],
  };
}
