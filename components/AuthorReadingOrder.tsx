import { sortAuthorBooks } from "@/lib/authors";
import { formatDisplayDate } from "@/lib/dates";
import type { Book } from "@/lib/types";

export function AuthorReadingOrder({
  authorName,
  summary,
  books,
  lastUpdated,
}: {
  authorName: string;
  summary: string;
  books: Book[];
  lastUpdated: Date;
}) {
  const ordered = sortAuthorBooks(books);

  return (
    <div className="mb-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
        <a href="/authors" className="hover:text-walnut">
          Authors
        </a>
        <span className="text-walnut/40"> / </span>
        {authorName}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-bold text-walnut">Best {authorName} Books</h1>
      <p className="mt-4 text-sm sm:text-base text-espresso/90 max-w-3xl leading-relaxed">{summary}</p>
      <p className="mt-2 text-xs font-medium text-espresso/60">Last updated {formatDisplayDate(lastUpdated)}</p>

      <div className="mt-8 overflow-x-auto rounded-lg border border-walnut/15 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">
            {authorName} reading order by series and publication year
          </caption>
          <thead className="bg-parchment text-walnut">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Title
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Series
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Year
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Rating
              </th>
            </tr>
          </thead>
          <tbody>
            {ordered.map((book) => (
              <tr key={book.id} className="border-t border-walnut/10">
                <td className="px-4 py-2.5 font-medium text-espresso">{book.title}</td>
                <td className="px-4 py-2.5 text-espresso/75">{book.series || "Standalone"}</td>
                <td className="px-4 py-2.5 text-espresso/75">{book.year}</td>
                <td className="px-4 py-2.5 text-walnut font-semibold">★ {book.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
