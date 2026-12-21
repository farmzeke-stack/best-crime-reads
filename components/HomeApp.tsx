"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AuthModal } from "@/components/AuthModal";
import { BookCard } from "@/components/BookCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SuggestModal } from "@/components/SuggestModal";
import { useCatalogSession } from "@/components/useCatalogSession";
import type { PublicUser } from "@/components/SiteHeader";
import type { Book, SiteSettings } from "@/lib/types";

export function HomeApp({
  initialBooks,
  settings,
  initialUser,
  initialReadBookIds,
  authorHrefs,
  initialLatest = false,
  initialSuggest = false,
  initialSignIn = false,
}: {
  initialBooks: Book[];
  settings: SiteSettings;
  initialUser: PublicUser | null;
  initialReadBookIds: number[];
  authorHrefs: Record<string, string>;
  initialLatest?: boolean;
  initialSuggest?: boolean;
  initialSignIn?: boolean;
}) {
  const [books] = useState(initialBooks);
  const [filter, setFilter] = useState(initialLatest ? "Latest" : "All");
  const [query, setQuery] = useState("");
  const [hideRead, setHideRead] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(initialSuggest);
  const session = useCatalogSession(initialUser, initialReadBookIds);

  useEffect(() => {
    if (initialSignIn && !session.user) session.openSignIn();
    if (initialLatest) {
      document.getElementById("shelves")?.scrollIntoView({ behavior: "smooth" });
    }
    // Open the requested homepage state once on first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (filter === "Latest" && !book.isLatestBatch) return false;
      if (hideRead && session.readIds.has(book.id)) return false;
      if (!q) return true;
      const hay = [book.title, book.author, book.series, book.hook].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [books, filter, query, hideRead, session.readIds]);

  function scrollToShelves() {
    document.getElementById("shelves")?.scrollIntoView({ behavior: "smooth" });
  }

  function showLatest() {
    setFilter("Latest");
    scrollToShelves();
  }

  function showAll() {
    setFilter("All");
    scrollToShelves();
  }

  async function handleLogout() {
    await session.logout();
    setHideRead(false);
  }

  return (
    <>
      <SiteHeader
        user={session.user}
        onLatest={showLatest}
        onSuggest={() => setSuggestOpen(true)}
        onSignIn={session.openSignIn}
        onSignOut={handleLogout}
      />

      <section className="relative overflow-hidden bookshelf-fallback">
        <Image
          src="/images/bookshelf-header.jpg"
          alt="Curated crime, detective, and noir hardcover bookshelf"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/40 via-espresso/30 to-espresso/60"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <div className="mx-auto max-w-3xl rounded-2xl bg-espresso/60 backdrop-blur-[2px] border border-cream/15 shadow-xl px-5 py-8 sm:px-10 sm:py-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 rounded-full bg-espresso/70 border border-gold/60 text-gold text-[10px] sm:text-xs font-semibold uppercase tracking-widest mb-5 hero-copy-shadow whitespace-nowrap">
              <span>★★★★★</span>
              <span>Best of the Best Crime Books</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-cream leading-tight tracking-tight drop-shadow-md hero-copy-shadow">
              Curated 4.5+ Star Crime, Mystery &amp; Noir
            </h1>
            <p className="mt-5 text-base sm:text-lg text-cream max-w-2xl mx-auto leading-relaxed hero-copy-shadow text-center">
              No filler. No paid placements. Just the highest-rated mystery,{" "}
              <br className="hidden md:inline" />
              crime, detective, and noir novels—curated for readers who refuse to{" "}
              <br className="hidden md:inline" />
              waste a night on a <span className="whitespace-nowrap">3-star thriller.</span>
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                onClick={showLatest}
                className="px-6 py-3 rounded-md bg-gold hover:bg-amber-600 text-espresso font-semibold text-sm shadow-lg transition-colors"
              >
                Latest New Books
              </button>
              <a
                href="#shelves"
                className="px-6 py-3 rounded-md bg-espresso/45 hover:bg-espresso/60 border border-cream/40 text-cream font-medium text-sm transition-colors"
              >
                Explore the Top Picks
              </a>
              <a
                href="/about"
                className="px-6 py-3 rounded-md bg-espresso/45 hover:bg-espresso/60 border border-cream/40 text-cream font-medium text-sm transition-colors"
              >
                How We Rate 4.5+
              </a>
            </div>
          </div>
        </div>
      </section>

      <main id="shelves" className="shelf-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex flex-col gap-6 border-b border-walnut/20 pb-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-bold text-walnut">Curated Crime Shelves</h2>
                <p className="text-sm text-espresso mt-1">
                  Showing <span className="font-semibold text-walnut">{filtered.length}</span> books rated 4.5 stars or
                  higher.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/authors"
                  className="self-start px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cream text-walnut border border-walnut/15 hover:bg-white"
                >
                  Authors
                </a>
                <button
                  onClick={() => setSuggestOpen(true)}
                  className="self-start px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cream text-walnut border border-walnut/15 hover:bg-white"
                >
                  Suggest an Author
                </button>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search author, title, series, or hook"
                className="flex-1 px-4 py-2.5 rounded-md border border-walnut/20 bg-white text-sm text-espresso placeholder:text-espresso/55 focus:outline-none focus:ring-2 focus:ring-gold"
              />
              {session.user && (
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-walnut whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={hideRead}
                    onChange={(event) => setHideRead(event.target.checked)}
                  />
                  Hide books I've read
                  <span className="px-2 py-0.5 rounded-full bg-cream text-[10px] border border-walnut/10">
                    {session.readIds.size} read
                  </span>
                </label>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={showAll}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  filter === "All" ? "bg-walnut text-cream" : "bg-cream text-walnut border border-walnut/15 hover:bg-white"
                }`}
              >
                All Books
              </button>
              <button
                onClick={showLatest}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  filter === "Latest"
                    ? "bg-walnut text-cream"
                    : "bg-cream text-walnut border border-walnut/15 hover:bg-white"
                }`}
              >
                {settings.latestBatchLabel || "Latest New Books"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-10">
            {filtered.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                settings={settings}
                read={session.readIds.has(book.id)}
                isAdmin={Boolean(session.user?.isAdmin)}
                authorHref={authorHrefs[book.author] || null}
                onToggleRead={() => session.toggleRead(book.id)}
              />
            ))}
          </div>
        </div>
      </main>

      <NewsletterForm />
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
      {suggestOpen && <SuggestModal userEmail={session.user?.email || ""} onClose={() => setSuggestOpen(false)} />}
    </>
  );
}

function NewsletterForm() {
  const [message, setMessage] = useState("");
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") || "");
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json().catch(() => ({}));
    setMessage(data.message || data.error || "Unable to subscribe right now.");
    if (response.ok) form.reset();
  }

  return (
    <section id="dispatch" className="bg-walnut text-cream py-16 px-4 sm:px-6 mt-8">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">The Monthly Dispatch</p>
        <h2 className="font-serif text-3xl font-bold">Never Miss a 4.5-Star Release</h2>
        <p className="mt-3 text-cream/80 text-sm sm:text-base">
          Once a month, we send our shortlist of newly verified crime, detective, and noir standouts. Zero spam,
          unsubscribe anytime.
        </p>
        <form onSubmit={onSubmit} className="mt-7 flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            className="flex-1 px-4 py-3 rounded-md bg-cream text-espresso placeholder:text-espresso/50 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-md bg-gold hover:bg-amber-600 text-espresso font-semibold text-sm transition-colors whitespace-nowrap"
          >
            Subscribe Free
          </button>
        </form>
        {message && <p className="mt-3 text-xs text-gold">{message}</p>}
      </div>
    </section>
  );
}
