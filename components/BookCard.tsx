"use client";

import { amazonUrl, audibleUrl, bookshopUrl } from "@/lib/affiliates";
import type { Book, SiteSettings } from "@/lib/types";

export function BookCard({
  book,
  settings,
  read,
  isAdmin,
  authorHref,
  onToggleRead,
}: {
  book: Book;
  settings: SiteSettings;
  read: boolean;
  isAdmin: boolean;
  authorHref?: string | null;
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
          <div className="flex items-center justify-end gap-2 mb-1">
            <span className="text-xs font-bold text-gold whitespace-nowrap">★ {book.rating}</span>
          </div>
          <h3 className="font-serif font-bold text-lg text-espresso leading-snug">{book.title}</h3>
          <p className="text-xs text-espresso/60 mt-0.5">Published {book.year}</p>
          <p className="text-xs font-medium text-walnut mt-1">
            by{" "}
            {authorHref ? (
              <a href={authorHref} className="underline underline-offset-2 hover:text-gold">
                {book.author}
              </a>
            ) : (
              book.author
            )}
          </p>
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
