"use client";

import { FormEvent, useState } from "react";
import type { PublicUser } from "./SiteHeader";

export function AuthModal({
  mode,
  pendingRead,
  onMode,
  onClose,
  onSuccess,
}: {
  mode: "join" | "signin";
  pendingRead: boolean;
  onMode: (mode: "join" | "signin") => void;
  onClose: () => void;
  onSuccess: (user: PublicUser) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      email: String(form.get("email") || ""),
      password: String(form.get("password") || ""),
      name: String(form.get("name") || ""),
    };
    const response = await fetch(mode === "join" ? "/api/auth/signup" : "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Unable to continue.");
      return;
    }
    await onSuccess(data.user);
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
        <h3 className="font-serif text-2xl font-bold text-walnut mb-3">{mode === "join" ? "Join Free" : "Sign In"}</h3>
        {pendingRead && (
          <p className="text-sm text-espresso/85 leading-relaxed mb-4">
            Join BestCrimeReads at no cost to check off all the books you've read and track your crime fiction list.
          </p>
        )}
        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "join" && (
            <input
              name="name"
              placeholder="Display name (optional)"
              className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
            />
          )}
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
          />
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Password"
            className="w-full px-3 py-2 rounded border border-walnut/15 bg-white text-sm"
          />
          {error && <p className="text-xs text-red-700">{error}</p>}
          <button disabled={busy} className="w-full px-4 py-2.5 rounded bg-walnut text-cream text-sm font-semibold disabled:opacity-60">
            {mode === "join" ? "Join Free" : "Sign In"}
          </button>
        </form>
        <button onClick={() => onMode(mode === "join" ? "signin" : "join")} className="mt-4 text-xs font-semibold text-walnut hover:text-gold">
          {mode === "join" ? "Already a member? Sign in" : "Need an account? Join free"}
        </button>
      </div>
    </div>
  );
}
