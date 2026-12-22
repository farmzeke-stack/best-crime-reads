import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { authorSlug } from "@/lib/authors";
import { getBookById, parseBookUpdate, updateBookById } from "@/lib/books";
import { hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { bookChangeIndexNowPaths, pingIndexNow } from "@/lib/indexnow";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const id = parseId((await params).id);
  if (!id) return jsonError("Book id is required.");

  await ensureSeeded();
  const book = await getBookById(id);
  if (!book) return jsonError("Book not found.", 404);
  return NextResponse.json({ book });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const id = parseId((await params).id);
  if (!id) return jsonError("Book id is required.");

  await ensureSeeded();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = parseBookUpdate(body);
  if (!parsed.data) return jsonError(parsed.error || "Unable to update this book.");

  const book = await updateBookById(id, parsed.data);
  if (!book) return jsonError("Book not found.", 404);

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/authors");
  revalidatePath("/authors/[slug]", "page");
  revalidatePath("/authors", "layout");
  revalidatePath("/sitemap.xml");
  await pingIndexNow(bookChangeIndexNowPaths(authorSlug(book.author)));
  return NextResponse.json({ ok: true, book });
}
