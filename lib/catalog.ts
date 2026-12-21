import { getSessionUser } from "./auth";
import { getSql, hasDatabaseUrl } from "./db";
import { getBooks, getSettings } from "./seed";

export async function getReadBookIds(userId: number) {
  if (!hasDatabaseUrl()) return [] as number[];
  try {
    const sql = getSql();
    const rows = await sql`SELECT book_id FROM user_read_books WHERE user_id = ${userId}`;
    return rows.map((row) => Number(row.book_id));
  } catch {
    return [] as number[];
  }
}

export async function getCatalogContext() {
  const [books, settings, user] = await Promise.all([getBooks(), getSettings(), getSessionUser()]);
  const readBookIds = user ? await getReadBookIds(user.id) : [];
  return {
    books,
    settings,
    user: user ? { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin } : null,
    readBookIds,
  };
}
