import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { isValidEmail, normalizeEmail } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const body = await request.json().catch(() => null);
  const email = normalizeEmail(String(body?.email || ""));
  if (!isValidEmail(email)) return jsonError("Please enter a valid email address.");

  const sql = getSql();
  const token = randomBytes(24).toString("hex");
  await sql`
    INSERT INTO newsletter_subscribers (email, unsubscribe_token, active)
    VALUES (${email}, ${token}, TRUE)
    ON CONFLICT (email) DO UPDATE
      SET active = TRUE
  `;

  return NextResponse.json({
    ok: true,
    message: "You're on the list! Watch your inbox next month.",
  });
}
