import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAboutContent, parseAboutSave, saveAboutContent } from "@/lib/about";
import { requireAdmin } from "@/lib/auth";
import { hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { pingIndexNow } from "@/lib/indexnow";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);
  const about = await getAboutContent();
  return NextResponse.json({
    about: {
      ...about,
      sameAsUrls: about.sameAsUrls.join("\n"),
    },
  });
}

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = parseAboutSave(body);
  if (!parsed.data) return jsonError(parsed.error || "Unable to save the About page.");

  const updatedAt = await saveAboutContent(parsed.data);
  revalidatePath("/about");
  revalidatePath("/admin");
  revalidatePath("/admin/about");
  revalidatePath("/sitemap.xml");
  await pingIndexNow(["/about", "/sitemap.xml"]);
  return NextResponse.json({ ok: true, updatedAt });
}
