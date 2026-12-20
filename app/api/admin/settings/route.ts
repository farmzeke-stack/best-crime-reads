import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { getSettings } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const body = await request.json().catch(() => null);
  const amazonTag = String(body?.amazonTag ?? "").trim();
  const bookshopAffiliateId = String(body?.bookshopAffiliateId ?? "").trim();
  const sql = getSql();

  await sql`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('amazon_tag', ${amazonTag}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;
  await sql`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('bookshop_affiliate_id', ${bookshopAffiliateId}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;

  return NextResponse.json({ ok: true, amazonTag, bookshopAffiliateId });
}
