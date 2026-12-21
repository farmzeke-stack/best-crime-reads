"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import { amazonUrl, audibleUrl, bookshopUrl } from "@/lib/affiliates";
import { SHELF_CATEGORIES } from "@/lib/categories";
import type { Book, SiteSettings } from "@/lib/types";

type PublicUser = {
  id: number;
  email: string;
  name: string | null;
  isAdmin: boolean;
};

const FILTERS = [
  { id: "All", label: "All Picks" },
  { id: "Latest", label: "Latest New Books" },
  ...SHELF_CATEGORIES,
];

export function HomeApp({
  initialBooks,
  settings,
  initialUser,
  initialReadBookIds,
}: {
  initialBooks: Book[];
  settings: SiteSettings;
  initialUser: PublicUser | null;
  initialReadBookIds: number[];
}) {
  const [books] = useState(initialBooks);
  const [user, setUser] = useState<PublicUser | null>(initialUser);
  const [readIds, setReadIds] = useState<Set<number>>(new Set(initialReadBookIds));
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [hideRead, setHideRead] = useState(false);
  const [infoModal, setInfoModal] = useState<"about" | "affiliate" | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"join" | "signin">("join");
  const [pendingReadId, setPendingReadId] = useState<number | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (filter === "Latest" && !book.isLatestBatch) return false;
      if (filter !== "All" && filter !== "Latest") {
        if (book.category !== filter && book.secondaryCategory !== filter) return false;
      }
      if (hideRead && readIds.has(book.id)) return false;
      if (!q) return true;
      const hay = [book.title, book.author, book.series, book.category, book.secondaryCategory, book.hook]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [books, filter, query, hideRead, readIds]);

  function scrollToShelves() {
    document.getElementById("shelves")?.scrollIntoView({ behavior: "smooth" });
  }

  function showLatest() {
    setFilter("Latest");
    scrollToShelves();
  }

  async function toggleRead(bookId: number) {
    if (!user) {
      setPendingReadId(bookId);
      setAuthMode("join");
      setAuthOpen(true);
      return;
    }
    const currentlyRead = readIds.has(bookId);
    setReadIds((prev) => {
      const next = new Set(prev);
      if (currentlyRead) next.delete(bookId);
      else next.add(bookId);
      return next;
    });
    const response = await fetch("/api/read-books", {
      method: currentlyRead ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId }),
    });
    if (!response.ok) {
      setReadIds((prev) => {
        const next = new Set(prev);
        if (currentlyRead) next.add(bookId);
        else next.delete(bookId);
        return next;
      });
    }
  }

  async function afterAuth(nextUser: PublicUser) {
    setUser(nextUser);
    setAuthOpen(false);
    const me = await fetch("/api/auth/me").then((res) => res.json());
    const ids = new Set<number>((me.readBookIds || []).map(Number));
    if (pendingReadId) {
      await fetch("/api/read-books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: pendingReadId }),
      });
      ids.add(pendingReadId);
      setPendingReadId(null);
    }
    setReadIds(ids);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setReadIds(new Set());
    setHideRead(false);
    setMenuOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-walnut/10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-16 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2">
          <a href="/" className="flex items-center gap-2 group shrink-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-walnut text-gold font-serif font-bold text-lg">
              B
            </span>
            <span className="font-serif font-bold text-base sm:text-xl tracking-tight text-walnut group-hover:text-gold transition-colors">
              BestCrimeReads.com
            </span>
          </a>
          <nav className="hidden xl:flex flex-1 justify-center items-center gap-4 text-xs font-medium text-espresso/80 whitespace-nowrap">
            <button onClick={showLatest} className="hover:text-walnut transition-colors">
              Latest New Books
            </button>
            <a href="#shelves" className="hover:text-walnut transition-colors">
              Browse Shelves
            </a>
            <button onClick={() => setSuggestOpen(true)} className="hover:text-walnut transition-colors">
              Suggest an Author
            </button>
            <a href="#dispatch" className="hover:text-walnut transition-colors">
              Monthly Dispatch
            </a>
            <button onClick={() => setInfoModal("about")} className="hover:text-walnut transition-colors">
              Rating Criteria
            </button>
            <button onClick={() => setInfoModal("affiliate")} className="hover:text-walnut transition-colors">
              Disclosure
            </button>
          </nav>
          <div className="flex items-center gap-2 ml-auto xl:ml-0">
            <button
              onClick={showLatest}
              className="xl:hidden px-2.5 py-1.5 rounded-md bg-gold text-espresso text-[11px] font-semibold whitespace-nowrap"
            >
              Latest New Books
            </button>
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((open) => !open)}
                  className="px-3 py-1.5 rounded-md border border-walnut/20 text-xs font-semibold text-walnut"
                >
                  {user.name || "Member"}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-44 rounded-md border border-walnut/15 bg-white shadow-lg p-2 text-sm">
                    {user.isAdmin && (
                      <a href="/admin" className="block px-2 py-1.5 rounded hover:bg-parchment text-walnut">
                        Admin
                      </a>
                    )}
                    <button onClick={logout} className="w-full text-left px-2 py-1.5 rounded hover:bg-parchment">
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode("signin");
                  setAuthOpen(true);
                }}
                className="px-2.5 sm:px-3 py-1.5 rounded-md bg-walnut text-cream text-[11px] sm:text-xs font-semibold whitespace-nowrap"
              >
                Sign In / Join Free
              </button>
            )}
          </div>
        </div>
      </header>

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
              <button
                onClick={() => setInfoModal("about")}
                className="px-6 py-3 rounded-md bg-espresso/45 hover:bg-espresso/60 border border-cream/40 text-cream font-medium text-sm transition-colors"
              >
                How We Rate 4.5+
              </button>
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
              <button
                onClick={() => setSuggestOpen(true)}
                className="self-start md:self-auto px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cream text-walnut border border-walnut/15 hover:bg-white"
              >
                Suggest an Author
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search author, title, series, or description"
                className="flex-1 px-4 py-2.5 rounded-md border border-walnut/20 bg-white text-sm text-espresso placeholder:text-espresso/55 focus:outline-none focus:ring-2 focus:ring-gold"
              />
              {user && (
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-walnut whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={hideRead}
                    onChange={(event) => setHideRead(event.target.checked)}
                  />
                  Hide books I've read
                  <span className="px-2 py-0.5 rounded-full bg-cream text-[10px] border border-walnut/10">{readIds.size} read</span>
                </label>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTERS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? "bg-walnut text-cream"
                      : "bg-cream text-walnut border border-walnut/15 hover:bg-white"
                  }`}
                >
                  {tab.id === "Latest" ? settings.latestBatchLabel || tab.label : tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-10">
            {filtered.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                settings={settings}
                read={readIds.has(book.id)}
                isAdmin={Boolean(user?.isAdmin)}
                onToggleRead={() => toggleRead(book.id)}
              />
            ))}
          </div>
        </div>
      </main>

      <NewsletterForm />

      <footer className="bg-espresso text-cream/70 py-10 px-4 sm:px-6 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p className="font-serif text-cream font-semibold text-base">BestCrimeReads.com</p>
            <p className="text-xs text-cream/50 mt-1">All Books 4.5 Stars Or Better. &copy; 2026 BestCrimeReads.com</p>
          </div>
          <div className="flex flex-wrap justify-center gap-5 text-xs">
            <button onClick={() => setInfoModal("about")} className="hover:text-gold transition-colors">
              About &amp; Rating Criteria
            </button>
            <button onClick={() => setInfoModal("affiliate")} className="hover:text-gold transition-colors">
              Affiliate Disclosure
            </button>
            <a href="/privacy.html" className="hover:text-gold transition-colors">
              Privacy Policy
            </a>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-6 pt-5 border-t border-cream/10 text-center md:text-left">
          <p className="text-xs text-cream/85 leading-relaxed">As an Amazon Associate I earn from qualifying purchases.</p>
          <p className="text-xs text-cream/60 mt-1 leading-relaxed">
            BestCrimeReads also participates in the Bookshop.org affiliate program.
          </p>
        </div>
      </footer>

      {infoModal && <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />}
      {authOpen && (
        <AuthModal
          mode={authMode}
          pendingRead={pendingReadId !== null}
          onMode={setAuthMode}
          onClose={() => {
            setAuthOpen(false);
            setPendingReadId(null);
          }}
          onSuccess={afterAuth}
        />
      )}
      {suggestOpen && <SuggestModal userEmail={user?.email || ""} onClose={() => setSuggestOpen(false)} />}
    </>
  );
}

function BookCard({
  book,
  settings,
  read,
  isAdmin,
  onToggleRead,
}: {
  book: Book;
  settings: SiteSettings;
  read: boolean;
  isAdmin: boolean;
  onToggleRead: () => void;
}) {
  return (
    <article className="bg-white rounded-lg border border-walnut/10 shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div className="p-5 flex gap-4 flex-1 relative">
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-semibold text-walnut/70 leading-none mb-1">Read</span>
            <input
              type="checkbox"
              checked={read}
              onChange={onToggleRead}
              aria-label={`Mark ${book.title} as read`}
              className="h-4 w-4 accent-walnut"
            />
          </div>
          {isAdmin && (
            <a
              href={`/admin?edit=${book.id}`}
              className="text-[10px] font-semibold text-walnut/55 hover:text-walnut underline-offset-2 hover:underline"
            >
              Edit
            </a>
          )}
        </div>
        <div className="w-24 h-36 flex-shrink-0 rounded overflow-hidden shadow-sm cover-fallback relative flex items-center justify-center text-center p-2">
          <img
            src={book.coverUrl}
            alt={`${book.title} cover`}
            width={96}
            height={144}
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
            decoding="async"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
          <div className="text-cream/90 leading-tight">
            <p className="font-serif text-[11px] font-bold">{book.title}</p>
            <p className="text-[9px] text-gold mt-1">{book.author}</p>
          </div>
        </div>
        <div className="flex flex-col flex-1 min-w-0 pr-10">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-parchment text-walnut">
              {book.category}
            </span>
            <span className="text-xs font-bold text-gold whitespace-nowrap">★ {book.rating}</span>
          </div>
          <h3 className="font-serif font-bold text-lg text-espresso leading-snug">{book.title}</h3>
          <p className="text-xs text-espresso/60 mt-0.5">Published {book.year}</p>
          <p className="text-xs font-medium text-walnut mt-1">by {book.author}</p>
          {book.series && <p className="text-[11px] text-espresso/50 mt-0.5">{book.series}</p>}
          <p className="text-xs text-espresso/80 leading-relaxed mt-3 flex-1">{book.hook}</p>
        </div>
      </div>
      <div className="px-4 sm:px-5 py-3.5 bg-parchment/50 border-t border-walnut/10 grid grid-cols-3 gap-1.5 sm:gap-2">
        <a
          href={amazonUrl(book.amazonQuery, settings.amazonTag)}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="text-center py-2 px-1.5 sm:px-2 rounded bg-walnut hover:bg-espresso text-cream text-[11px] sm:text-xs font-semibold transition-colors"
        >
          Amazon
        </a>
        <a
          href={audibleUrl(book.amazonQuery, settings.amazonTag)}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="text-center py-2 px-1.5 sm:px-2 rounded border border-walnut/30 hover:bg-walnut/10 text-walnut text-[11px] sm:text-xs font-semibold transition-colors"
        >
          Audible
        </a>
        <a
          href={bookshopUrl(book.bookshopQuery, settings.bookshopAffiliateId, `${book.title} ${book.author}`)}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="text-center py-2 px-1.5 sm:px-2 rounded border border-walnut/30 hover:bg-walnut/10 text-walnut text-[11px] sm:text-xs font-semibold transition-colors"
        >
          Bookshop.org
        </a>
      </div>
    </article>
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

function InfoModal({ type, onClose }: { type: "about" | "affiliate"; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/75 p-4" onClick={onClose}>
      <div
        className="bg-cream text-espresso max-w-lg w-full rounded-lg shadow-2xl border border-walnut/15 p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-espresso/50 hover:text-espresso text-xl font-bold leading-none">
          &times;
        </button>
        {type === "about" ? (
          <>
            <h3 className="font-serif text-2xl font-bold text-walnut mb-3">About & Rating Criteria</h3>
            <div className="text-sm text-espresso/85 leading-relaxed space-y-3">
              <p>
                <strong>BestCrimeReads.com</strong> exists for one simple reason: there are too many mediocre mysteries
                competing for your reading time.
              </p>
              <p>
                Every book featured on this site meets our <strong>4.5 Stars Or Better</strong> standard based on reader
                consensus across major book platforms, prioritizing pacing, atmosphere, plotting, and lasting impact.
              </p>
              <p>
                We update our shelves throughout the year with both newly released standouts (2025–2026) and timeless
                crime, detective, and noir classics.
              </p>
            </div>
          </>
        ) : (
          <>
            <h3 className="font-serif text-2xl font-bold text-walnut mb-3">Affiliate Disclosure</h3>
            <div className="text-sm text-espresso/85 leading-relaxed space-y-3">
              <p>As an Amazon Associate I earn from qualifying purchases.</p>
              <p>
                BestCrimeReads.com is a reader-supported curation site. When you click links to retailers such as Amazon,
                Audible, or Bookshop.org and make a purchase, we may earn a small affiliate commission at no extra cost to
                you.
              </p>
              <p>BestCrimeReads also participates in the Bookshop.org affiliate program.</p>
              <p>
                Because book prices fluctuate frequently, we do not display static prices on our site—please check the
                retailer page for current pricing and availability.
              </p>
            </div>
          </>
        )}
        <button onClick={onClose} className="mt-6 px-5 py-2 rounded bg-walnut text-cream text-xs font-semibold hover:bg-espresso transition-colors">
          Close
        </button>
      </div>
    </div>
  );
}

function AuthModal({
  mode,
  pendingRead,
  onMode,
  onClose,
  onSuccess,
}: {
  mode: "join" | "signin";
  pendingRead: boolean;
  onMode: (mode: "join" | "signin") => void;
  onClose: () => void;
  onSuccess: (user: PublicUser) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      email: String(form.get("email") || ""),
      password: String(form.get("password") || ""),
      name: String(form.get("name") || ""),
    };
    const response = await fetch(mode === "join" ? "/api/auth/signup" : "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Unable to continue.");
      return;
    }
    await onSuccess(data.user);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/75 p-4" onClick={onClose}>
      <div
        className="bg-cream text-espresso max-w-md w-full rounded-lg shadow-2xl border border-walnut/15 p-6 sm:p-8 relative"
        onClick={(event) => event.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-espresso/50 hover:text-espresso text-xl font-bold leading-none">
          &times;
        </button>
        <h3 className="font-serif text-2xl font-bold text-walnut mb-3">
          {mode === "join" ? "Join Free" : "Sign In"}
        </h3>
        {pendingRead && (
          <p className="text-sm text-espresso/85 leading-relaxed mb-4">
            Join BestCrimeReads at no cost to check off all the books you've read and track your crime fiction list.
          </p>
        )}
        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "join" && (
            <input
              name="name"
              placeholder="Display name (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
          )}
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
          />
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Password"
            className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
          />
          {error && <p className="text-xs text-red-700">{error}</p>}
          <button
            disabled={busy}
            className="w-full px-4 py-2.5 rounded bg-walnut text-cream text-sm font-semibold disabled:opacity-60"
          >
            {mode === "join" ? "Join Free" : "Sign In"}
          </button>
        </form>
        <button
          onClick={() => onMode(mode === "join" ? "signin" : "join")}
          className="mt-4 text-xs font-semibold text-walnut hover:text-gold"
        >
          {mode === "join" ? "Already a member? Sign in" : "Need an account? Join free"}
        </button>
      </div>
    </div>
  );
}

function SuggestModal({ userEmail, onClose }: { userEmail: string; onClose: () => void }) {
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: form.get("authorName"),
        bookTitle: form.get("bookTitle"),
        note: form.get("note"),
        email: form.get("email"),
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(data.error || "Unable to send your suggestion.");
      return;
    }
    setDone(data.message);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/75 p-4" onClick={onClose}>
      <div
        className="bg-cream text-espresso max-w-md w-full rounded-lg shadow-2xl border border-walnut/15 p-6 sm:p-8 relative"
        onClick={(event) => event.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-espresso/50 hover:text-espresso text-xl font-bold leading-none">
          &times;
        </button>
        <h3 className="font-serif text-2xl font-bold text-walnut mb-3">Suggest an Author</h3>
        {done ? (
          <p className="text-sm text-espresso/85">{done}</p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <input
              name="authorName"
              required
              placeholder="Author name"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
            <input
              name="bookTitle"
              placeholder="Book title (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
            <textarea
              name="note"
              placeholder="Note (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm min-h-24"
            />
            <input
              name="email"
              type="email"
              defaultValue={userEmail}
              placeholder="Email (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
            {error && <p className="text-xs text-red-700">{error}</p>}
            <button className="w-full px-4 py-2.5 rounded bg-walnut text-cream text-sm font-semibold">
              Send Suggestion
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
