import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { featuredAuthors } from "@/lib/authors";
import { authorsIndexJsonLd } from "@/lib/jsonld";
import { getBooks } from "@/lib/seed";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

const AUTHORS_TITLE = "Crime Fiction Authors — 4.5+ Star Reads | BestCrimeReads.com";
const AUTHORS_DESCRIPTION =
  "Browse featured crime, mystery, detective, and noir authors with two or more personally curated 4.5+ star books on BestCrimeReads.com.";

export const metadata: Metadata = {
  title: AUTHORS_TITLE,
  description: AUTHORS_DESCRIPTION,
  alternates: { canonical: "/authors" },
  openGraph: {
    title: AUTHORS_TITLE,
    description: AUTHORS_DESCRIPTION,
    type: "website",
    url: "/authors",
    siteName: SITE_NAME,
    locale: "en_US",
  },
};

export default async function AuthorsPage() {
  const books = await getBooks();
  const authors = featuredAuthors(books);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(authorsIndexJsonLd(authors)) }}
      />
      <SiteHeader />
      <main className="shelf-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <p className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">{SITE_NAME}</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-walnut">Featured Authors</h1>
          <p className="mt-4 text-sm sm:text-base text-espresso/80 max-w-3xl leading-relaxed">
            These authors have two or more personally curated 4.5+ star books on BestCrimeReads. Each page gathers
            that writer&apos;s titles, series names, and publication years so you can see reading order at a glance.
          </p>

          <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {authors.map((author) => (
              <li key={author.slug}>
                <a
                  href={`/authors/${author.slug}`}
                  className="flex items-center justify-between rounded-lg border border-walnut/10 bg-white px-4 py-3 shadow-sm hover:shadow-md"
                >
                  <span className="font-semibold text-walnut">{author.name}</span>
                  <span className="text-xs font-semibold text-espresso/60">
                    {author.bookCount} {author.bookCount === 1 ? "book" : "books"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
