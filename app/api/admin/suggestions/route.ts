import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["new", "reviewed", "added"]);

export async function GET() {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const sql = getSql();
  const rows = await sql`
    SELECT id, author_name, book_title, note, suggester_email, status, created_at
    FROM author_suggestions
    ORDER BY created_at DESC
  `;
  return NextResponse.json({
    suggestions: rows.map((row) => ({
      id: Number(row.id),
      authorName: String(row.author_name),
      bookTitle: row.book_title ? String(row.book_title) : null,
      note: row.note ? String(row.note) : null,
      suggesterEmail: row.suggester_email ? String(row.suggester_email) : null,
      status: String(row.status),
      createdAt: String(row.created_at),
    })),
  });
}

export async function PATCH(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = String(body?.status || "");
  if (!Number.isInteger(id) || !STATUSES.has(status)) {
    return jsonError("A valid suggestion and status are required.");
  }

  const sql = getSql();
  await sql`UPDATE author_suggestions SET status = ${status} WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
