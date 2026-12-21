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
  "Browse featured crime, mystery, detective, and noir authors with three or more personally curated 4.5+ star books on BestCrimeReads.com.";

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
  const letters = [...new Set(authors.map((author) => author.name[0]?.toUpperCase() || "#"))].sort();
  const authorsByLetter = letters.map((letter) => ({
    letter,
    authors: authors
      .filter((author) => (author.name[0]?.toUpperCase() || "#") === letter)
      .sort((a, b) => a.name.localeCompare(b.name)),
  }));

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
            These authors have three or more personally curated 4.5+ star books on BestCrimeReads. Each page gathers
            that writer&apos;s titles, series names, and publication years so you can see reading order at a glance.
          </p>
          <p className="mt-3 text-sm text-espresso/80">
            Looking for every recommendation, including authors with one or two books?{" "}
            <a href="/" className="font-semibold text-walnut hover:text-gold underline-offset-2 hover:underline">
              Browse all {books.length} books
            </a>
            .
          </p>

          <nav aria-label="Author initials" className="mt-8 flex flex-wrap gap-2">
            {letters.map((letter) => (
              <a
                key={letter}
                href={`#letter-${letter}`}
                className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-cream px-2 text-xs font-semibold text-walnut border border-walnut/15 hover:bg-white"
              >
                {letter}
              </a>
            ))}
          </nav>

          <section className="mt-10">
            <h2 className="font-serif text-2xl font-bold text-walnut">By number of books</h2>
            <ol className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
            </ol>
          </section>

          <section className="mt-12 space-y-8">
            <h2 className="font-serif text-2xl font-bold text-walnut">A–Z</h2>
            {authorsByLetter.map(({ letter, authors: letterAuthors }) => (
              <div key={letter} id={`letter-${letter}`} className="scroll-mt-24">
                <h3 className="font-serif text-xl font-bold text-walnut mb-3">{letter}</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {letterAuthors.map((author) => (
                    <li key={author.slug}>
                      <a
                        href={`/authors/${author.slug}`}
                        className="flex items-center justify-between rounded-md border border-walnut/10 bg-cream px-4 py-3 text-sm font-semibold text-walnut hover:bg-white"
                      >
                        <span>{author.name}</span>
                        <span className="text-xs text-espresso/60">{author.bookCount}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
