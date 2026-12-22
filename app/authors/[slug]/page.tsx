import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorCatalog } from "@/components/AuthorCatalog";
import { AuthorReadingOrder } from "@/components/AuthorReadingOrder";
import {
  authorAnswerFirstSummary,
  featuredAuthors,
  getFeaturedAuthor,
  groupAuthorBooksBySeries,
  relatedFeaturedAuthors,
  sortAuthorBooks,
} from "@/lib/authors";
import { getCatalogContext } from "@/lib/catalog";
import { getAuthorLastModified } from "@/lib/freshness";
import { authorPageJsonLd } from "@/lib/jsonld";
import { getBooks } from "@/lib/seed";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

type AuthorPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const books = await getBooks();
  return featuredAuthors(books).map((author) => ({ slug: author.slug }));
}

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const books = await getBooks();
  const author = getFeaturedAuthor(books, slug);
  if (!author) {
    return { title: "Author not found | BestCrimeReads.com" };
  }

  const title = `Best ${author.name} Books — 4.5+ Star Crime Reads | BestCrimeReads.com`;
  const description = `Personally curated ${author.name} novels rated 4.5 stars or better, with series names and publication years for reading order.`;

  return {
    title,
    description,
    alternates: { canonical: `/authors/${author.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/authors/${author.slug}`,
      siteName: SITE_NAME,
      locale: "en_US",
    },
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const { books, settings, user, readBookIds } = await getCatalogContext();
  const author = getFeaturedAuthor(books, slug);
  if (!author) notFound();

  const orderedBooks = sortAuthorBooks(author.books);
  const groups = groupAuthorBooksBySeries(author.books);
  const summary = authorAnswerFirstSummary(author.name, author.books);
  const lastUpdated = await getAuthorLastModified(author.name, author.books);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(authorPageJsonLd(author.name, author.slug, orderedBooks)),
        }}
      />
      <AuthorCatalog
        authorName={author.name}
        authorHref={`/authors/${author.slug}`}
        groups={groups}
        settings={settings}
        initialUser={user}
        initialReadBookIds={readBookIds}
        relatedAuthors={relatedFeaturedAuthors(books, author.slug).map(({ name, slug: relatedSlug, bookCount }) => ({
          name,
          slug: relatedSlug,
          bookCount,
        }))}
        totalBooks={books.length}
        intro={
          <AuthorReadingOrder
            authorName={author.name}
            summary={summary}
            books={author.books}
            lastUpdated={lastUpdated}
          />
        }
      />
    </>
  );
}
