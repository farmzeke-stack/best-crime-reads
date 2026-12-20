import { NextResponse } from "next/server";
import { getSessionUser, isValidEmail, normalizeEmail } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const body = await request.json().catch(() => null);
  const authorName = String(body?.authorName || "").trim();
  const bookTitle = String(body?.bookTitle || "").trim() || null;
  const note = String(body?.note || "").trim() || null;
  const rawEmail = String(body?.email || "").trim();
  const email = rawEmail ? normalizeEmail(rawEmail) : null;

  if (!authorName) return jsonError("Author name is required.");
  if (email && !isValidEmail(email)) return jsonError("Please enter a valid email address.");

  const user = await getSessionUser();
  const sql = getSql();
  await sql`
    INSERT INTO author_suggestions (author_name, book_title, note, suggester_email, user_id)
    VALUES (${authorName}, ${bookTitle}, ${note}, ${email || user?.email || null}, ${user?.id ?? null})
  `;

  return NextResponse.json({
    ok: true,
    message: "Thank you! Your author suggestion is in. We read every note.",
  });
}
