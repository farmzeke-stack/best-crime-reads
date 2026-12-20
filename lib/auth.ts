import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getSql, hasDatabaseUrl } from "./db";
import type { SessionUser } from "./types";

export const SESSION_COOKIE = "bcr_session";
const SESSION_DAYS = 30;

function hashToken(token: string) {
  const secret = process.env.SESSION_SECRET || "best-crime-reads-dev";
  return createHash("sha256").update(`${secret}:${token}`).digest("hex");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function adminEmails() {
  return (process.env.ADMIN_EMAIL || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

export function emailIsAdmin(email: string) {
  return adminEmails().includes(normalizeEmail(email));
}

export async function applyAdminFlag(userId: number, email: string, current: boolean) {
  if (!emailIsAdmin(email) || current) return current || emailIsAdmin(email);
  const sql = getSql();
  await sql`UPDATE users SET is_admin = TRUE WHERE id = ${userId}`;
  return true;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export async function createSession(userId: number) {
  const sql = getSql();
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  await sql`
    INSERT INTO sessions (token_hash, user_id, expires_at)
    VALUES (${tokenHash}, ${userId}, NOW() + INTERVAL '30 days')
  `;
  return token;
}

export async function destroySession(token: string | undefined) {
  if (!token || !hasDatabaseUrl()) return;
  const sql = getSql();
  await sql`DELETE FROM sessions WHERE token_hash = ${hashToken(token)}`;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!hasDatabaseUrl()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT u.id, u.email, u.name, u.is_admin, u.email_updates_opt_in
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ${hashToken(token)}
        AND s.expires_at > NOW()
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return null;
    const email = String(row.email);
    const isAdmin = await applyAdminFlag(Number(row.id), email, Boolean(row.is_admin));
    return {
      id: Number(row.id),
      email,
      name: row.name ? String(row.name) : null,
      isAdmin,
      emailUpdatesOptIn: Boolean(row.email_updates_opt_in),
    };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user?.isAdmin) return null;
  return user;
}

export function publicUser(user: SessionUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isAdmin: user.isAdmin,
  };
}
