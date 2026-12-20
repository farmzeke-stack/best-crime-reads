import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  createSession,
  emailIsAdmin,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  publicUser,
  sessionCookieOptions,
} from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  await ensureSeeded();

  const body = await request.json().catch(() => null);
  const email = normalizeEmail(String(body?.email || ""));
  const password = String(body?.password || "");
  const name = String(body?.name || "").trim() || null;

  if (!isValidEmail(email)) return jsonError("Please enter a valid email address.");
  if (password.length < 8) return jsonError("Password must be at least 8 characters.");

  const sql = getSql();
  const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
  if (existing[0]) return jsonError("An account with that email already exists. Please sign in.", 409);

  const passwordHash = hashPassword(password);
  const isAdmin = emailIsAdmin(email);
  const rows = await sql`
    INSERT INTO users (email, name, password_hash, is_admin)
    VALUES (${email}, ${name}, ${passwordHash}, ${isAdmin})
    RETURNING id, email, name, is_admin, email_updates_opt_in
  `;
  const row = rows[0];
  const token = await createSession(Number(row.id));
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());

  return NextResponse.json({
    user: publicUser({
      id: Number(row.id),
      email: String(row.email),
      name: row.name ? String(row.name) : null,
      isAdmin: Boolean(row.is_admin),
      emailUpdatesOptIn: Boolean(row.email_updates_opt_in),
    }),
  });
}
