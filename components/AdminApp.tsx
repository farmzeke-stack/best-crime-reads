"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { SHELF_CATEGORIES, shelfCategoryLabel } from "@/lib/categories";
import { LATEST_ADDITIONS_LABEL } from "@/lib/site";
import type { Book, SiteSettings } from "@/lib/types";

type Suggestion = {
  id: number;
  authorName: string;
  bookTitle: string | null;
  note: string | null;
  suggesterEmail: string | null;
  status: string;
  createdAt: string;
};

type BookDraft = {
  title: string;
  author: string;
  series: string;
  category: string;
  rating: string;
  year: string;
  hook: string;
  coverUrl: string;
  amazonQuery: string;
  bookshopQuery: string;
  isLatestBatch: boolean;
  batchLabel: string;
  sortPosition: string;
  zekesNote: string;
};

function draftFromBook(book: Book): BookDraft {
  return {
    title: book.title,
    author: book.author,
    series: book.series || "",
    category: book.category,
    rating: String(book.rating),
    year: String(book.year),
    hook: book.hook,
    coverUrl: book.coverUrl,
    amazonQuery: book.amazonQuery,
    bookshopQuery: book.bookshopQuery,
    isLatestBatch: book.isLatestBatch,
    batchLabel: book.batchLabel || "",
    sortPosition: String(book.sortPosition ?? 0),
    zekesNote: book.zekesNote || "",
  };
}

export function AdminApp({
  adminName,
  initialEditId,
}: {
  adminName: string;
  initialEditId: number | null;
}) {
  const [books, setBooks] = useState<Book[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [recipientCount, setRecipientCount] = useState(0);
  const [resendConfigured, setResendConfigured] = useState(false);
  const [message, setMessage] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [manageQuery, setManageQuery] = useState("");
  const [manageCategory, setManageCategory] = useState("All");
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editDraft, setEditDraft] = useState<BookDraft | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [pendingEditId, setPendingEditId] = useState<number | null>(initialEditId);
  const latest = books.filter((book) => book.isLatestBatch);

  const managedBooks = useMemo(() => {
    const q = manageQuery.trim().toLowerCase();
    return books.filter((book) => {
      if (manageCategory !== "All" && book.category !== manageCategory) return false;
      if (!q) return true;
      const hay = [book.title, book.author, book.series, book.category, book.secondaryCategory]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [books, manageQuery, manageCategory]);

  async function load() {
    const [booksRes, suggestionsRes, settingsRes, updateRes] = await Promise.all([
      fetch("/api/admin/books"),
      fetch("/api/admin/suggestions"),
      fetch("/api/admin/settings"),
      fetch("/api/admin/send-update"),
    ]);
    const booksData = await booksRes.json();
    const suggestionsData = await suggestionsRes.json();
    const settingsData = await settingsRes.json();
    const updateData = await updateRes.json();
    setBooks(booksData.books || []);
    setSuggestions(suggestionsData.suggestions || []);
    setSettings(settingsData.settings || null);
    setRecipientCount(updateData.recipientCount || 0);
    setResendConfigured(Boolean(updateData.resendConfigured));
  }

  useEffect(() => {
    load().catch(() => setMessage("Unable to load admin data."));
  }, []);

  useEffect(() => {
    if (!pendingEditId || books.length === 0) return;
    const match = books.find((book) => book.id === pendingEditId);
    if (match) {
      setEditingBook(match);
      setEditDraft(draftFromBook(match));
    } else {
      setMessage("That book could not be found.");
    }
    setPendingEditId(null);
  }, [books, pendingEditId]);

  function openEditor(book: Book) {
    setEditingBook(book);
    setEditDraft(draftFromBook(book));
  }

  function closeEditor() {
    setEditingBook(null);
    setEditDraft(null);
    setSavingEdit(false);
    if (typeof window !== "undefined" && window.location.search.includes("edit=")) {
      window.history.replaceState({}, "", "/admin");
    }
  }

  async function shuffle() {
    const response = await fetch("/api/admin/shuffle", { method: "POST" });
    const data = await response.json();
    setMessage(response.ok ? "Book order shuffled for every visitor." : data.error);
  }

  async function addBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      title: form.get("title"),
      author: form.get("author"),
      series: form.get("series"),
      category: form.get("category"),
      rating: Number(form.get("rating")),
      year: Number(form.get("year")),
      hook: form.get("hook"),
      zekesNote: form.get("zekesNote"),
      coverUrl: form.get("coverUrl"),
      amazonQuery: form.get("amazonQuery"),
      bookshopQuery: form.get("bookshopQuery"),
      isLatestBatch: form.get("isLatestBatch") === "on",
      freshBatch: form.get("freshBatch") === "on",
    };
    const response = await fetch("/api/admin/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setMessage(response.ok ? "Book added." : data.error);
    if (response.ok) {
      event.currentTarget.reset();
      await load();
    }
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingBook || !editDraft) return;
    setSavingEdit(true);
    const response = await fetch(`/api/admin/books/${editingBook.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editDraft.title,
        author: editDraft.author,
        series: editDraft.series,
        category: editDraft.category,
        rating: Number(editDraft.rating),
        year: Number(editDraft.year),
        hook: editDraft.hook,
        zekesNote: editDraft.zekesNote,
        coverUrl: editDraft.coverUrl,
        amazonQuery: editDraft.amazonQuery,
        bookshopQuery: editDraft.bookshopQuery,
        isLatestBatch: editDraft.isLatestBatch,
        batchLabel: editDraft.batchLabel,
        sortPosition: Number(editDraft.sortPosition),
      }),
    });
    const data = await response.json().catch(() => ({}));
    setSavingEdit(false);
    if (!response.ok) {
      setMessage(data.error || "Unable to save this book.");
      return;
    }
    setMessage(`Saved “${data.book?.title || editDraft.title}”.`);
    closeEditor();
    await load();
  }

  async function toggleLatest(book: Book) {
    await fetch("/api/admin/books", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: book.id, isLatestBatch: !book.isLatestBatch }),
    });
    await load();
  }

  async function deleteBook(id: number) {
    if (!confirm("Delete this book from the shelves?")) return;
    await fetch("/api/admin/books", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (editingBook?.id === id) closeEditor();
    await load();
  }

  async function updateSuggestion(id: number, status: string) {
    await fetch("/api/admin/suggestions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amazonTag: form.get("amazonTag"),
        bookshopAffiliateId: form.get("bookshopAffiliateId"),
      }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Affiliate IDs saved." : data.error);
  }

  async function previewOrSend(event: FormEvent<HTMLFormElement>, preview: boolean) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/send-update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        preview,
        subject: form.get("subject"),
        introNote: form.get("introNote"),
      }),
    });
    const data = await response.json();
    if (data.html) setPreviewHtml(data.html);
    setMessage(data.message || (data.sent ? `Sent to ${data.recipientCount} readers.` : data.error) || "Preview ready.");
  }

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <header className="bg-walnut text-cream px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-serif text-xl font-bold">BestCrimeReads Admin</p>
          <p className="text-xs text-cream/70">Signed in as {adminName}</p>
        </div>
        <nav className="flex flex-wrap gap-4 text-sm">
          <a href="/admin/about" className="text-gold hover:underline">
            Edit About Page
          </a>
          <a href="/" className="text-sm text-gold hover:underline">
            Back to shelves
          </a>
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {message && <p className="text-sm bg-parchment border border-walnut/10 rounded px-4 py-3">{message}</p>}

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h2 className="font-serif text-2xl font-bold text-walnut mb-3">About Page &amp; SEO</h2>
          <p className="text-sm text-espresso/70 mb-4">
            Edit the public curator page, add sameAs profile URLs, and paste Google Search Console or Bing Webmaster
            verification codes.
          </p>
          <a
            href="/admin/about"
            className="inline-flex px-4 py-2 rounded bg-gold text-espresso text-sm font-semibold"
          >
            Edit About Page
          </a>
        </section>

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h2 className="font-serif text-2xl font-bold text-walnut mb-3">Shuffle Book Order</h2>
          <p className="text-sm text-espresso/70 mb-4">
            One click gives every visitor a fresh deterministic order at the top of the shelves.
          </p>
          <button onClick={shuffle} className="px-4 py-2 rounded bg-gold text-espresso text-sm font-semibold">
            Shuffle Book Order
          </button>
        </section>

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h2 className="font-serif text-2xl font-bold text-walnut mb-3">Add Book / New Batch</h2>
          <form onSubmit={addBook} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input name="title" required placeholder="Title" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="author" required placeholder="Author" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="series" placeholder="Series (optional)" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <select name="category" defaultValue="" className="px-3 py-2 rounded border border-walnut/15 text-sm bg-white">
              <option value="">Category (optional)</option>
              {SHELF_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
            <input name="rating" required type="number" min="4.5" max="5" step="0.01" placeholder="Rating (4.5+)" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="year" required type="number" placeholder="Year" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="coverUrl" required placeholder="Cover URL" className="sm:col-span-2 px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="amazonQuery" placeholder="Amazon / Audible query" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <div>
              <input name="bookshopQuery" placeholder="Bookshop query" className="w-full px-3 py-2 rounded border border-walnut/15 text-sm" />
              <p className="text-xs text-espresso/60 mt-1">
                A 13-digit ISBN generates a direct /a/{"{id}"}/{"{isbn}"} affiliate link. Title/author text generates a Bookshop search link with &amp;affiliate={"{id}"}.
              </p>
            </div>
            <textarea name="hook" required placeholder="Hook / description" className="sm:col-span-2 px-3 py-2 rounded border border-walnut/15 text-sm min-h-24" />
            <label className="sm:col-span-2 text-xs font-semibold text-walnut">
              Zeke&apos;s Note
              <textarea
                name="zekesNote"
                placeholder="Optional personal note on why this book earned a spot on the shelf..."
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso min-h-20"
              />
            </label>
            <label className="text-sm flex items-center gap-2">
              <input type="checkbox" name="isLatestBatch" defaultChecked />
              Mark as {LATEST_ADDITIONS_LABEL}
            </label>
            <label className="text-sm flex items-center gap-2">
              <input type="checkbox" name="freshBatch" />
              Start a fresh {LATEST_ADDITIONS_LABEL} batch
            </label>
            <button className="sm:col-span-2 px-4 py-2 rounded bg-walnut text-cream text-sm font-semibold">Add Book</button>
          </form>
        </section>

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-walnut">Edit Listings / Manage Books</h2>
              <p className="text-sm text-espresso/70 mt-1">
                Search {books.length} titles, then edit any field. Category is optional.
              </p>
            </div>
            <p className="text-xs font-semibold text-walnut">
              Showing {managedBooks.length} of {books.length}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <input
              value={manageQuery}
              onChange={(event) => setManageQuery(event.target.value)}
              placeholder="Search title, author, series, or category"
              className="flex-1 px-3 py-2 rounded border border-walnut/15 text-sm"
            />
            <select
              value={manageCategory}
              onChange={(event) => setManageCategory(event.target.value)}
              className="px-3 py-2 rounded border border-walnut/15 text-sm bg-white"
            >
              <option value="All">All categories</option>
              {SHELF_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 max-h-[32rem] overflow-y-auto">
            {managedBooks.length === 0 && <p className="text-sm text-espresso/60">No books match that search.</p>}
            {managedBooks.map((book) => (
              <div key={book.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-walnut/10 py-2 text-sm">
                <div>
                  <p className="font-semibold text-walnut">{book.title}</p>
                  <p className="text-xs text-espresso/60">
                    {book.author}
                    {book.series ? ` · ${book.series}` : ""}
                    {book.category ? ` · ${shelfCategoryLabel(book.category)}` : ""} · ★ {book.rating}{" "}
                    {book.isLatestBatch ? "· Latest" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => openEditor(book)} className="px-2 py-1 rounded border border-walnut/20 text-xs font-semibold text-walnut">
                    Edit
                  </button>
                  <button onClick={() => toggleLatest(book)} className="px-2 py-1 rounded border border-walnut/20 text-xs">
                    {book.isLatestBatch ? "Unmark latest" : "Mark latest"}
                  </button>
                  <button onClick={() => deleteBook(book.id)} className="px-2 py-1 rounded border border-red-200 text-xs text-red-700">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h2 className="font-serif text-2xl font-bold text-walnut mb-3">Author Suggestions</h2>
          <div className="space-y-3">
            {suggestions.length === 0 && <p className="text-sm text-espresso/60">No suggestions yet.</p>}
            {suggestions.map((item) => (
              <div key={item.id} className="border border-walnut/10 rounded p-3 text-sm">
                <p className="font-semibold text-walnut">{item.authorName}</p>
                {item.bookTitle && <p>Book: {item.bookTitle}</p>}
                {item.note && <p className="text-espresso/70">{item.note}</p>}
                {item.suggesterEmail && <p className="text-xs text-espresso/50">{item.suggesterEmail}</p>}
                <div className="mt-2 flex gap-2">
                  {["new", "reviewed", "added"].map((status) => (
                    <button
                      key={status}
                      onClick={() => updateSuggestion(item.id, status)}
                      className={`px-2 py-1 rounded text-xs ${item.status === status ? "bg-walnut text-cream" : "bg-parchment text-walnut"}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h2 className="font-serif text-2xl font-bold text-walnut mb-3">New 4.5+ Star Books Added</h2>
          <p className="text-sm text-espresso/70 mb-3">
            {latest.length} latest books · {recipientCount} recipients
            {!resendConfigured ? " · Preview mode until Resend env vars are added" : ""}
          </p>
          <ul className="text-sm mb-4 list-disc pl-5">
            {latest.map((book) => (
              <li key={book.id}>
                {book.title} by {book.author}
              </li>
            ))}
          </ul>
          <form
            onSubmit={(event) => previewOrSend(event, false)}
            className="space-y-3"
          >
            <input
              name="subject"
              defaultValue="New 4.5+ Star Books Added"
              className="w-full px-3 py-2 rounded border border-walnut/15 text-sm"
            />
            <textarea
              name="introNote"
              defaultValue="A few newly verified 4.5+ star crime reads just landed on the shelves."
              className="w-full px-3 py-2 rounded border border-walnut/15 text-sm min-h-20"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={(event) => {
                  const form = event.currentTarget.form;
                  if (form) previewOrSend({ preventDefault() {}, currentTarget: form } as FormEvent<HTMLFormElement>, true);
                }}
                className="px-4 py-2 rounded border border-walnut/20 text-sm font-semibold"
              >
                Preview
              </button>
              <button className="px-4 py-2 rounded bg-walnut text-cream text-sm font-semibold">Send</button>
            </div>
          </form>
          {previewHtml && (
            <iframe title="Email preview" className="mt-4 w-full h-80 border border-walnut/10 rounded" srcDoc={previewHtml} />
          )}
        </section>

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h2 className="font-serif text-2xl font-bold text-walnut mb-3">Affiliate IDs</h2>
          <form onSubmit={saveSettings} className="space-y-3">
            <input
              name="amazonTag"
              defaultValue={settings?.amazonTag || ""}
              placeholder="Amazon Associates tag"
              className="w-full px-3 py-2 rounded border border-walnut/15 text-sm"
            />
            <div>
              <input
                name="bookshopAffiliateId"
                defaultValue={settings?.bookshopAffiliateId || ""}
                placeholder="Bookshop.org affiliate ID"
                className="w-full px-3 py-2 rounded border border-walnut/15 text-sm"
              />
              <p className="text-xs text-espresso/60 mt-1">
                A 13-digit ISBN generates a direct /a/{"{id}"}/{"{isbn}"} affiliate link. Title/author text generates a Bookshop search link with &amp;affiliate={"{id}"}.
              </p>
            </div>
            <button className="px-4 py-2 rounded bg-walnut text-cream text-sm font-semibold">Save Affiliate IDs</button>
          </form>
        </section>
      </main>

      {editingBook && editDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/75 p-4" onClick={closeEditor}>
          <div
            className="bg-cream text-espresso max-w-2xl w-full rounded-lg shadow-2xl border border-walnut/15 p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto"
            onClick={(event) => event.stopPropagation()}
          >
            <button onClick={closeEditor} className="absolute top-4 right-4 text-espresso/50 hover:text-espresso text-xl font-bold leading-none">
              &times;
            </button>
            <h3 className="font-serif text-2xl font-bold text-walnut mb-1">Edit listing</h3>
            <p className="text-xs text-espresso/60 mb-4">
              #{editingBook.id} · {editingBook.slug}
            </p>
            <form onSubmit={saveEdit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-walnut sm:col-span-2">
                Category (optional)
                <select
                  value={editDraft.category}
                  onChange={(event) => setEditDraft({ ...editDraft, category: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm bg-white font-normal text-espresso"
                >
                  <option value="">No category</option>
                  {SHELF_CATEGORIES.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold text-walnut">
                Title
                <input
                  required
                  value={editDraft.title}
                  onChange={(event) => setEditDraft({ ...editDraft, title: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Author
                <input
                  required
                  value={editDraft.author}
                  onChange={(event) => setEditDraft({ ...editDraft, author: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Series / Detective
                <input
                  value={editDraft.series}
                  onChange={(event) => setEditDraft({ ...editDraft, series: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Publication year
                <input
                  required
                  type="number"
                  min="1800"
                  step="1"
                  value={editDraft.year}
                  onChange={(event) => setEditDraft({ ...editDraft, year: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Rating
                <input
                  required
                  type="number"
                  min="4.5"
                  max="5"
                  step="0.01"
                  value={editDraft.rating}
                  onChange={(event) => setEditDraft({ ...editDraft, rating: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Sort position
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={editDraft.sortPosition}
                  onChange={(event) => setEditDraft({ ...editDraft, sortPosition: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut sm:col-span-2">
                Cover URL
                <input
                  required
                  value={editDraft.coverUrl}
                  onChange={(event) => setEditDraft({ ...editDraft, coverUrl: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Amazon / Audible query
                <input
                  value={editDraft.amazonQuery}
                  onChange={(event) => setEditDraft({ ...editDraft, amazonQuery: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Bookshop query
                <input
                  value={editDraft.bookshopQuery}
                  onChange={(event) => setEditDraft({ ...editDraft, bookshopQuery: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
                <span className="mt-1 block font-normal text-espresso/60">
                  A 13-digit ISBN generates a direct /a/{"{id}"}/{"{isbn}"} affiliate link. Title/author text generates a Bookshop search link with &amp;affiliate={"{id}"}.
                </span>
              </label>
              <label className="text-xs font-semibold text-walnut sm:col-span-2">
                Hook / description
                <textarea
                  required
                  value={editDraft.hook}
                  onChange={(event) => setEditDraft({ ...editDraft, hook: event.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso min-h-28"
                />
              </label>
              <label className="text-xs font-semibold text-walnut sm:col-span-2">
                Zeke&apos;s Note
                <textarea
                  value={editDraft.zekesNote}
                  onChange={(event) => setEditDraft({ ...editDraft, zekesNote: event.target.value })}
                  placeholder="Optional personal note on why this book earned a spot on the shelf..."
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso min-h-24"
                />
              </label>
              <label className="text-xs font-semibold text-walnut">
                Batch label
                <input
                  value={editDraft.batchLabel}
                  onChange={(event) => setEditDraft({ ...editDraft, batchLabel: event.target.value })}
                  placeholder={LATEST_ADDITIONS_LABEL}
                  className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
                />
              </label>
              <label className="text-sm flex items-center gap-2 mt-5">
                <input
                  type="checkbox"
                  checked={editDraft.isLatestBatch}
                  onChange={(event) => setEditDraft({ ...editDraft, isLatestBatch: event.target.checked })}
                />
                Mark as {LATEST_ADDITIONS_LABEL}
              </label>
              <div className="sm:col-span-2 flex gap-2 pt-2">
                <button
                  disabled={savingEdit}
                  className="px-4 py-2 rounded bg-walnut text-cream text-sm font-semibold disabled:opacity-60"
                >
                  {savingEdit ? "Saving…" : "Save changes"}
                </button>
                <button type="button" onClick={closeEditor} className="px-4 py-2 rounded border border-walnut/20 text-sm font-semibold">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
