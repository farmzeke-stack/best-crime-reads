"use client";

import { FormEvent, useEffect, useState } from "react";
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

export function AdminApp({ adminName }: { adminName: string }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [recipientCount, setRecipientCount] = useState(0);
  const [resendConfigured, setResendConfigured] = useState(false);
  const [message, setMessage] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const latest = books.filter((book) => book.isLatestBatch);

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
      <header className="bg-walnut text-cream px-4 sm:px-6 py-4 flex items-center justify-between">
        <div>
          <p className="font-serif text-xl font-bold">BestCrimeReads Admin</p>
          <p className="text-xs text-cream/70">Signed in as {adminName}</p>
        </div>
        <a href="/" className="text-sm text-gold hover:underline">
          Back to shelves
        </a>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {message && <p className="text-sm bg-parchment border border-walnut/10 rounded px-4 py-3">{message}</p>}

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
            <input name="category" required placeholder="Category" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="rating" required type="number" min="4.5" max="5" step="0.01" placeholder="Rating (4.5+)" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="year" required type="number" placeholder="Year" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="coverUrl" required placeholder="Cover URL" className="sm:col-span-2 px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="amazonQuery" placeholder="Amazon query" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <input name="bookshopQuery" placeholder="Bookshop query" className="px-3 py-2 rounded border border-walnut/15 text-sm" />
            <textarea name="hook" required placeholder="Hook / description" className="sm:col-span-2 px-3 py-2 rounded border border-walnut/15 text-sm min-h-24" />
            <label className="text-sm flex items-center gap-2">
              <input type="checkbox" name="isLatestBatch" defaultChecked />
              Mark as Latest New Books
            </label>
            <label className="text-sm flex items-center gap-2">
              <input type="checkbox" name="freshBatch" />
              Start a fresh Latest New Books batch
            </label>
            <button className="sm:col-span-2 px-4 py-2 rounded bg-walnut text-cream text-sm font-semibold">Add Book</button>
          </form>
        </section>

        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h2 className="font-serif text-2xl font-bold text-walnut mb-3">Current Shelves</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {books.map((book) => (
              <div key={book.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-walnut/10 py-2 text-sm">
                <div>
                  <p className="font-semibold text-walnut">{book.title}</p>
                  <p className="text-xs text-espresso/60">
                    {book.author} · ★ {book.rating} {book.isLatestBatch ? "· Latest" : ""}
                  </p>
                </div>
                <div className="flex gap-2">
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
            <input
              name="bookshopAffiliateId"
              defaultValue={settings?.bookshopAffiliateId || ""}
              placeholder="Bookshop.org affiliate ID"
              className="w-full px-3 py-2 rounded border border-walnut/15 text-sm"
            />
            <button className="px-4 py-2 rounded bg-walnut text-cream text-sm font-semibold">Save Affiliate IDs</button>
          </form>
        </section>
      </main>
    </div>
  );
}
