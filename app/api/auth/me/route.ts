import { NextResponse } from "next/server";
import { getSessionUser, publicUser } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasDatabaseUrl()) {
    return NextResponse.json({ user: null, readBookIds: [] });
  }
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null, readBookIds: [] });

  const sql = getSql();
  const rows = await sql`SELECT book_id FROM user_read_books WHERE user_id = ${user.id}`;
  return NextResponse.json({
    user: publicUser(user),
    readBookIds: rows.map((row) => Number(row.book_id)),
  });
}
