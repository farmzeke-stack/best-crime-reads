"use client";

import { FormEvent, useState } from "react";

export function SuggestModal({ userEmail, onClose }: { userEmail: string; onClose: () => void }) {
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: form.get("authorName"),
        bookTitle: form.get("bookTitle"),
        note: form.get("note"),
        email: form.get("email"),
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(data.error || "Unable to send your suggestion.");
      return;
    }
    setDone(data.message);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/75 p-4" onClick={onClose}>
      <div
        className="bg-cream text-espresso max-w-md w-full rounded-lg shadow-2xl border border-walnut/15 p-6 sm:p-8 relative"
        onClick={(event) => event.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-espresso/50 hover:text-espresso text-xl font-bold leading-none">
          &times;
        </button>
        <h3 className="font-serif text-2xl font-bold text-walnut mb-3">Suggest an Author</h3>
        {done ? (
          <p className="text-sm text-espresso/85">{done}</p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <input
              name="authorName"
              required
              placeholder="Author name"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
            <input
              name="bookTitle"
              placeholder="Book title (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
            <textarea
              name="note"
              placeholder="Note (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm min-h-24"
            />
            <input
              name="email"
              type="email"
              defaultValue={userEmail}
              placeholder="Email (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
            {error && <p className="text-xs text-red-700">{error}</p>}
            <button className="w-full px-4 py-2.5 rounded bg-walnut text-cream text-sm font-semibold">Send Suggestion</button>
          </form>
        )}
      </div>
    </div>
  );
}
