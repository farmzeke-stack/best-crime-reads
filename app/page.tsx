import { HomeApp } from "@/components/HomeApp";
import { getSessionUser } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { homepageJsonLd } from "@/lib/jsonld";
import { getBooks, getSettings } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [books, settings, user] = await Promise.all([
    getBooks(),
    getSettings(),
    getSessionUser(),
  ]);

  let readBookIds: number[] = [];
  if (user && hasDatabaseUrl()) {
    try {
      const sql = getSql();
      const rows = await sql`SELECT book_id FROM user_read_books WHERE user_id = ${user.id}`;
      readBookIds = rows.map((row) => Number(row.book_id));
    } catch {
      readBookIds = [];
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd(books)) }}
      />
      <HomeApp
        initialBooks={books}
        settings={settings}
        initialUser={user ? { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin } : null}
        initialReadBookIds={readBookIds}
      />
    </>
  );
}
