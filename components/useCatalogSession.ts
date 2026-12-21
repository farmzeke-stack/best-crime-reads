"use client";

import { useState } from "react";
import type { PublicUser } from "./SiteHeader";

export function useCatalogSession(initialUser: PublicUser | null, initialReadBookIds: number[]) {
  const [user, setUser] = useState<PublicUser | null>(initialUser);
  const [readIds, setReadIds] = useState<Set<number>>(new Set(initialReadBookIds));
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"join" | "signin">("join");
  const [pendingReadId, setPendingReadId] = useState<number | null>(null);

  async function toggleRead(bookId: number) {
    if (!user) {
      setPendingReadId(bookId);
      setAuthMode("join");
      setAuthOpen(true);
      return;
    }
    const currentlyRead = readIds.has(bookId);
    setReadIds((prev) => {
      const next = new Set(prev);
      if (currentlyRead) next.delete(bookId);
      else next.add(bookId);
      return next;
    });
    const response = await fetch("/api/read-books", {
      method: currentlyRead ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId }),
    });
    if (!response.ok) {
      setReadIds((prev) => {
        const next = new Set(prev);
        if (currentlyRead) next.add(bookId);
        else next.delete(bookId);
        return next;
      });
    }
  }

  async function afterAuth(nextUser: PublicUser) {
    setUser(nextUser);
    setAuthOpen(false);
    const me = await fetch("/api/auth/me").then((res) => res.json());
    const ids = new Set<number>((me.readBookIds || []).map(Number));
    if (pendingReadId) {
      await fetch("/api/read-books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: pendingReadId }),
      });
      ids.add(pendingReadId);
      setPendingReadId(null);
    }
    setReadIds(ids);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setReadIds(new Set());
  }

  function openSignIn() {
    setAuthMode("signin");
    setAuthOpen(true);
  }

  function closeAuth() {
    setAuthOpen(false);
    setPendingReadId(null);
  }

  return {
    user,
    readIds,
    authOpen,
    authMode,
    pendingReadId,
    setAuthMode,
    setAuthOpen,
    toggleRead,
    afterAuth,
    logout,
    openSignIn,
    closeAuth,
  };
}
