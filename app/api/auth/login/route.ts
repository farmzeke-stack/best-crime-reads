import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  applyAdminFlag,
  createSession,
  isValidEmail,
  normalizeEmail,
  publicUser,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();

  const body = await request.json().catch(() => null);
  const email = normalizeEmail(String(body?.email || ""));
  const password = String(body?.password || "");

  if (!isValidEmail(email) || !password) {
    return jsonError("Please enter your email and password.");
  }

  const sql = getSql();
  const rows = await sql`
    SELECT id, email, name, password_hash, is_admin, email_updates_opt_in
    FROM users
    WHERE email = ${email}
    LIMIT 1
  `;
  const row = rows[0];
  if (!row || !verifyPassword(password, String(row.password_hash))) {
    return jsonError("Email or password is incorrect.", 401);
  }

  const isAdmin = await applyAdminFlag(Number(row.id), String(row.email), Boolean(row.is_admin));
  const token = await createSession(Number(row.id));
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());

  return NextResponse.json({
    user: publicUser({
      id: Number(row.id),
      email: String(row.email),
      name: row.name ? String(row.name) : null,
      isAdmin,
      emailUpdatesOptIn: Boolean(row.email_updates_opt_in),
    }),
  });
}
