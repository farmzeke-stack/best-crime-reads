import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { isShelfCategory } from "@/lib/categories";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { ensureSeeded, getBooks, slugify } from "@/lib/seed";
import { LATEST_ADDITIONS_LABEL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);
  await ensureSeeded();
  const books = await getBooks();
  return NextResponse.json({ books });
}

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);
  await ensureSeeded();

  const body = await request.json().catch(() => null);
  const title = String(body?.title || "").trim();
  const author = String(body?.author || "").trim();
  const series = String(body?.series || "").trim() || null;
  const category = String(body?.category || "").trim();
  const rating = Number(body?.rating);
  const year = Number(body?.year);
  const hook = String(body?.hook || "").trim();
  const coverUrl = String(body?.coverUrl || "").trim();
  const amazonQuery = String(body?.amazonQuery || `${title} ${author}`).trim();
  const bookshopQuery = String(body?.bookshopQuery || `${title} ${author}`).trim();
  const markLatest = Boolean(body?.isLatestBatch);
  const freshBatch = Boolean(body?.freshBatch);

  if (!title || !author || !hook || !coverUrl) {
    return jsonError("Title, author, hook, and cover URL are required.");
  }
  if (category && !isShelfCategory(category)) {
    return jsonError("Please choose a valid shelf category.");
  }
  if (!Number.isFinite(rating) || rating < 4.5) {
    return jsonError("Rating must be 4.5 or higher.");
  }
  if (!Number.isInteger(year) || year < 1800) {
    return jsonError("Please enter a valid publication year.");
  }

  const sql = getSql();
  if (freshBatch) {
    await sql`UPDATE books SET is_latest_batch = FALSE`;
  }

  let slug = slugify(`${title}-${author}`);
  const existing = await sql`SELECT id FROM books WHERE slug = ${slug} LIMIT 1`;
  if (existing[0]) slug = `${slug}-${Date.now()}`;

  const rows = await sql`
    INSERT INTO books (
      slug, title, author, series, category, rating, year, hook,
      cover_url, amazon_query, bookshop_query, batch_label, is_latest_batch, sort_position
    ) VALUES (
      ${slug}, ${title}, ${author}, ${series}, ${category}, ${rating}, ${year}, ${hook},
      ${coverUrl}, ${amazonQuery}, ${bookshopQuery},
      ${markLatest || freshBatch ? LATEST_ADDITIONS_LABEL : null},
      ${markLatest || freshBatch},
      ${0}
    )
    RETURNING id
  `;

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/authors");
  revalidatePath("/authors/[slug]", "page");
  revalidatePath("/authors", "layout");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true, id: Number(rows[0].id), slug });
}

export async function PATCH(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id)) return jsonError("Book id is required.");

  const sql = getSql();
  if (typeof body?.isLatestBatch === "boolean") {
    await sql`
      UPDATE books
      SET is_latest_batch = ${body.isLatestBatch},
          batch_label = ${body.isLatestBatch ? LATEST_ADDITIONS_LABEL : null}
      WHERE id = ${id}
    `;
  }
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/authors");
  revalidatePath("/authors/[slug]", "page");
  revalidatePath("/authors", "layout");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id)) return jsonError("Book id is required.");

  const sql = getSql();
  await sql`DELETE FROM books WHERE id = ${id}`;
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/authors");
  revalidatePath("/authors/[slug]", "page");
  revalidatePath("/authors", "layout");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}
