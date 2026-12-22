import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { authorSlug } from "@/lib/authors";
import { insertBook } from "@/lib/books";
import { isShelfCategory } from "@/lib/categories";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { bookChangeIndexNowPaths, pingIndexNow } from "@/lib/indexnow";
import { getBooksColumnFlags } from "@/lib/schema";
import { ensureSeeded, getBooks, slugify } from "@/lib/seed";
import { LATEST_ADDITIONS_LABEL } from "@/lib/site";

export const dynamic = "force-dynamic";

function revalidateCatalog() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/authors");
  revalidatePath("/authors/[slug]", "page");
  revalidatePath("/authors", "layout");
  revalidatePath("/sitemap.xml");
}

async function lookupAuthorSlug(id: number) {
  const sql = getSql();
  const rows = await sql`SELECT author FROM books WHERE id = ${id} LIMIT 1`;
  return rows[0]?.author ? authorSlug(String(rows[0].author)) : null;
}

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
  const zekesNote = String(body?.zekesNote || "").trim() || null;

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

  const id = await insertBook({
    slug,
    title,
    author,
    series,
    category,
    rating,
    year,
    hook,
    coverUrl,
    amazonQuery,
    bookshopQuery,
    batchLabel: markLatest || freshBatch ? LATEST_ADDITIONS_LABEL : null,
    isLatestBatch: markLatest || freshBatch,
    zekesNote,
  });

  revalidateCatalog();
  await pingIndexNow(bookChangeIndexNowPaths(authorSlug(author)));
  return NextResponse.json({ ok: true, id, slug });
}

export async function PATCH(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id)) return jsonError("Book id is required.");

  const sql = getSql();
  const authorPageSlug = await lookupAuthorSlug(id);
  if (typeof body?.isLatestBatch === "boolean") {
    const flags = await getBooksColumnFlags();
    try {
      if (flags.updatedAt) {
        await sql`
          UPDATE books
          SET is_latest_batch = ${body.isLatestBatch},
              batch_label = ${body.isLatestBatch ? LATEST_ADDITIONS_LABEL : null},
              updated_at = NOW()
          WHERE id = ${id}
        `;
      } else {
        await sql`
          UPDATE books
          SET is_latest_batch = ${body.isLatestBatch},
              batch_label = ${body.isLatestBatch ? LATEST_ADDITIONS_LABEL : null}
          WHERE id = ${id}
        `;
      }
    } catch {
      await sql`
        UPDATE books
        SET is_latest_batch = ${body.isLatestBatch},
            batch_label = ${body.isLatestBatch ? LATEST_ADDITIONS_LABEL : null}
        WHERE id = ${id}
      `;
    }
  }
  revalidateCatalog();
  await pingIndexNow(bookChangeIndexNowPaths(authorPageSlug));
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
  const authorPageSlug = await lookupAuthorSlug(id);
  await sql`DELETE FROM books WHERE id = ${id}`;
  revalidateCatalog();
  await pingIndexNow(bookChangeIndexNowPaths(authorPageSlug));
  return NextResponse.json({ ok: true });
}
