"use client";

import { FormEvent, useState } from "react";
import { formatDisplayDate } from "@/lib/dates";

type AboutDraft = {
  curatorName: string;
  headline: string;
  intro: string;
  standardBody: string;
  curatorBio: string;
  sameAsUrls: string;
  gscVerificationToken: string;
  bingVerificationToken: string;
  updatedAt: string;
};

export function AdminAboutApp({
  adminName,
  initialAbout,
}: {
  adminName: string;
  initialAbout: AboutDraft;
}) {
  const [draft, setDraft] = useState(initialAbout);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveAbout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const response = await fetch("/api/admin/about", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setMessage(data.error || "Unable to save the About page.");
      return;
    }
    setDraft((current) => ({ ...current, updatedAt: data.updatedAt || current.updatedAt }));
    setMessage("About page saved. Search engines were notified when this is running on the live site.");
  }

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <header className="bg-walnut text-cream px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-serif text-xl font-bold">BestCrimeReads Admin</p>
          <p className="text-xs text-cream/70">Signed in as {adminName}</p>
        </div>
        <nav className="flex flex-wrap gap-4 text-sm">
          <a href="/admin" className="text-gold hover:underline">
            Manage Books
          </a>
          <a href="/about" className="text-gold hover:underline">
            View About page
          </a>
          <a href="/" className="text-gold hover:underline">
            Back to shelves
          </a>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {message && <p className="text-sm bg-parchment border border-walnut/10 rounded px-4 py-3 mb-6">{message}</p>}
        <section className="bg-white rounded-lg border border-walnut/10 p-6">
          <h1 className="font-serif text-2xl font-bold text-walnut mb-2">Edit About Page</h1>
          <p className="text-sm text-espresso/70 mb-1">
            Update the public curator page, sameAs profile URLs, and optional Google / Bing verification codes.
          </p>
          <p className="text-xs text-espresso/55 mb-5">Last updated {formatDisplayDate(draft.updatedAt)}</p>
          <form onSubmit={saveAbout} className="space-y-4">
            <label className="block text-xs font-semibold text-walnut">
              Curator name
              <input
                required
                value={draft.curatorName}
                onChange={(event) => setDraft({ ...draft, curatorName: event.target.value })}
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
              />
            </label>
            <label className="block text-xs font-semibold text-walnut">
              Headline
              <input
                required
                value={draft.headline}
                onChange={(event) => setDraft({ ...draft, headline: event.target.value })}
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
              />
            </label>
            <label className="block text-xs font-semibold text-walnut">
              Intro
              <textarea
                required
                value={draft.intro}
                onChange={(event) => setDraft({ ...draft, intro: event.target.value })}
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso min-h-20"
              />
            </label>
            <label className="block text-xs font-semibold text-walnut">
              4.5-star standard
              <textarea
                required
                value={draft.standardBody}
                onChange={(event) => setDraft({ ...draft, standardBody: event.target.value })}
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso min-h-40"
              />
            </label>
            <label className="block text-xs font-semibold text-walnut">
              Curator bio
              <textarea
                required
                value={draft.curatorBio}
                onChange={(event) => setDraft({ ...draft, curatorBio: event.target.value })}
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso min-h-32"
              />
            </label>
            <label className="block text-xs font-semibold text-walnut">
              sameAs profile URLs
              <textarea
                value={draft.sameAsUrls}
                onChange={(event) => setDraft({ ...draft, sameAsUrls: event.target.value })}
                placeholder="One URL per line. Leave blank until you have a public profile to list."
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso min-h-24"
              />
            </label>
            <label className="block text-xs font-semibold text-walnut">
              Google Search Console verification code
              <input
                value={draft.gscVerificationToken}
                onChange={(event) => setDraft({ ...draft, gscVerificationToken: event.target.value })}
                placeholder="google-site-verification content value"
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
              />
            </label>
            <label className="block text-xs font-semibold text-walnut">
              Bing Webmaster Tools verification code
              <input
                value={draft.bingVerificationToken}
                onChange={(event) => setDraft({ ...draft, bingVerificationToken: event.target.value })}
                placeholder="msvalidate.01 content value"
                className="mt-1 w-full px-3 py-2 rounded border border-walnut/15 text-sm font-normal text-espresso"
              />
            </label>
            <button
              disabled={saving}
              className="px-4 py-2 rounded bg-walnut text-cream text-sm font-semibold disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save About Page"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
