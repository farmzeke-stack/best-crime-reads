"use client";

import { AuthModal } from "@/components/AuthModal";
import { BookCard } from "@/components/BookCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader, type PublicUser } from "@/components/SiteHeader";
import { useCatalogSession } from "@/components/useCatalogSession";
import type { AuthorSeriesGroup } from "@/lib/authors";
import type { SiteSettings } from "@/lib/types";

export function AuthorCatalog({
  authorName,
  authorHref,
  groups,
  settings,
  initialUser,
  initialReadBookIds,
  relatedAuthors,
  totalBooks,
}: {
  authorName: string;
  authorHref: string;
  groups: AuthorSeriesGroup[];
  settings: SiteSettings;
  initialUser: PublicUser | null;
  initialReadBookIds: number[];
  relatedAuthors: { name: string; slug: string; bookCount: number }[];
  totalBooks: number;
}) {
  const session = useCatalogSession(initialUser, initialReadBookIds);
  const bookCount = groups.reduce((sum, group) => sum + group.books.length, 0);

  return (
    <>
      <SiteHeader user={session.user} onSignIn={session.openSignIn} onSignOut={session.logout} />
      <main className="shelf-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
            <a href="/authors" className="hover:text-walnut">
              Authors
            </a>
            <span className="text-walnut/40"> / </span>
            {authorName}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-walnut">Best {authorName} Books</h1>
          <p className="mt-3 text-sm sm:text-base text-espresso/80 max-w-3xl leading-relaxed">
            {bookCount} personally curated {authorName} novels rated 4.5 stars or better. Series titles are grouped so
            you can follow reading order by publication year.
          </p>
          <p className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <a href="/authors" className="text-walnut hover:text-gold">
              ← All featured authors
            </a>
            <a href="/" className="text-walnut hover:text-gold">
              Browse all {totalBooks} books
            </a>
          </p>

          <div className="mt-10 space-y-12">
            {groups.map((group) => (
              <section key={group.series || "standalone"}>
                <div className="flex items-end justify-between gap-3 border-b border-walnut/20 pb-3 mb-6">
                  <h2 className="font-serif text-2xl font-bold text-walnut">
                    {group.series || "Standalone novels"}
                  </h2>
                  <p className="text-xs font-semibold text-walnut/70">
                    {group.books.length} {group.books.length === 1 ? "book" : "books"}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {group.books.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      settings={settings}
                      read={session.readIds.has(book.id)}
                      isAdmin={Boolean(session.user?.isAdmin)}
                      authorHref={authorHref}
                      onToggleRead={() => session.toggleRead(book.id)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>

          {relatedAuthors.length > 0 && (
            <section className="mt-14 bg-white/70 rounded-lg border border-walnut/10 p-6">
              <h2 className="font-serif text-2xl font-bold text-walnut">More authors on the shelves</h2>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {relatedAuthors.map((author) => (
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
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
      {session.authOpen && (
        <AuthModal
          mode={session.authMode}
          pendingRead={session.pendingReadId !== null}
          onMode={session.setAuthMode}
          onClose={session.closeAuth}
          onSuccess={session.afterAuth}
        />
      )}
    </>
  );
}
