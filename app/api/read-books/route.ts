import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasDatabaseUrl()) return dbUnavailable();
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return jsonError("Please sign in to view your read list.", 401);
  const sql = getSql();
  const rows = await sql`SELECT book_id FROM user_read_books WHERE user_id = ${user.id}`;
  return NextResponse.json({ bookIds: rows.map((row) => Number(row.book_id)) });
}

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return jsonError("Please sign in to mark books as read.", 401);

  const body = await request.json().catch(() => null);
  const bookId = Number(body?.bookId);
  if (!Number.isInteger(bookId) || bookId <= 0) return jsonError("A valid book is required.");

  const sql = getSql();
  const books = await sql`SELECT id FROM books WHERE id = ${bookId} LIMIT 1`;
  if (!books[0]) return jsonError("Book not found.", 404);

  await sql`
    INSERT INTO user_read_books (user_id, book_id)
    VALUES (${user.id}, ${bookId})
    ON CONFLICT (user_id, book_id) DO NOTHING
  `;
  return NextResponse.json({ ok: true, bookId, read: true });
}

export async function DELETE(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const user = await getSessionUser();
  if (!user) return jsonError("Please sign in to update your read list.", 401);

  const body = await request.json().catch(() => null);
  const bookId = Number(body?.bookId);
  if (!Number.isInteger(bookId) || bookId <= 0) return jsonError("A valid book is required.");

  const sql = getSql();
  await sql`DELETE FROM user_read_books WHERE user_id = ${user.id} AND book_id = ${bookId}`;
  return NextResponse.json({ ok: true, bookId, read: false });
}
