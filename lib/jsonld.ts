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

export function aboutJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ]),
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about#page`,
        url: absoluteUrl("/about"),
        name: "About BestCrimeReads.com",
        description:
          "BestCrimeReads.com is a personally curated catalog of crime, mystery, detective, and noir novels rated 4.5 stars or better. Every book has been read by the site's curator.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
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
