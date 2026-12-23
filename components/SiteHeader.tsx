"use client";

import { useState } from "react";
import { LATEST_ADDITIONS_LABEL } from "@/lib/site";

export type PublicUser = {
  id: number;
  email: string;
  name: string | null;
  isAdmin: boolean;
};

export function SiteHeader({
  user,
  onLatest,
  onSuggest,
  onSignIn,
  onSignOut,
}: {
  user?: PublicUser | null;
  onLatest?: () => void;
  onSuggest?: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-walnut/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-16 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2">
        <a href="/" className="flex items-center gap-2 group shrink-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-walnut text-gold font-serif font-bold text-lg">
            B
          </span>
          <span className="font-serif font-bold text-base sm:text-xl tracking-tight text-walnut group-hover:text-gold transition-colors">
            BestCrimeReads.com
          </span>
        </a>
        <nav className="hidden xl:flex flex-1 justify-center items-center gap-4 text-xs font-medium text-espresso/80 whitespace-nowrap">
          {onLatest ? (
            <button onClick={onLatest} className="hover:text-walnut transition-colors">
              {LATEST_ADDITIONS_LABEL}
            </button>
          ) : (
            <a href="/?latest=1" className="hover:text-walnut transition-colors">
              {LATEST_ADDITIONS_LABEL}
            </a>
          )}
          <a href="/authors" className="hover:text-walnut transition-colors">
            Authors
          </a>
          {onSuggest ? (
            <button onClick={onSuggest} className="hover:text-walnut transition-colors">
              Suggest an Author
            </button>
          ) : (
            <a href="/?suggest=1" className="hover:text-walnut transition-colors">
              Suggest an Author
            </a>
          )}
          <a href="/#dispatch" className="hover:text-walnut transition-colors">
            Monthly Dispatch
          </a>
          <a href="/about" className="hover:text-walnut transition-colors">
            About
          </a>
        </nav>
        <div className="flex flex-wrap items-center justify-end gap-2 ml-auto xl:ml-0 min-w-0 max-w-full">
          <a
            href="/authors"
            className="xl:hidden px-2.5 py-1.5 rounded-md border border-walnut/20 text-walnut text-[11px] font-semibold whitespace-nowrap"
          >
            Authors
          </a>
          <a
            href="/about"
            className="xl:hidden px-2.5 py-1.5 rounded-md border border-walnut/20 text-walnut text-[11px] font-semibold whitespace-nowrap"
          >
            About
          </a>
          {onLatest ? (
            <button
              onClick={onLatest}
              className="xl:hidden px-2.5 py-1.5 rounded-md border border-walnut/20 text-walnut text-[11px] font-semibold whitespace-nowrap"
            >
              {LATEST_ADDITIONS_LABEL}
            </button>
          ) : (
            <a
              href="/?latest=1"
              className="xl:hidden px-2.5 py-1.5 rounded-md border border-walnut/20 text-walnut text-[11px] font-semibold whitespace-nowrap"
            >
              {LATEST_ADDITIONS_LABEL}
            </a>
          )}
          <a
            href="/#dispatch"
            className="xl:hidden px-2.5 py-1.5 rounded-md border border-walnut/20 bg-white text-black hover:bg-cream text-[11px] font-semibold whitespace-nowrap"
          >
            Email Updates
          </a>
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((open) => !open)}
                className="px-3 py-1.5 rounded-md border border-walnut/20 text-xs font-semibold text-walnut"
              >
                {user.name || "Member"}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-md border border-walnut/15 bg-white shadow-lg p-2 text-sm">
                  {user.isAdmin && (
                    <a href="/admin" className="block px-2 py-1.5 rounded hover:bg-parchment text-walnut">
                      Admin
                    </a>
                  )}
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut?.();
                    }}
                    className="w-full text-left px-2 py-1.5 rounded hover:bg-parchment"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : onSignIn ? (
            <button
              onClick={onSignIn}
              className="px-2.5 sm:px-3 py-1.5 rounded-md bg-walnut text-cream text-[11px] sm:text-xs font-semibold whitespace-nowrap"
            >
              Sign In / Join Free
            </button>
          ) : (
            <a
              href="/?signin=1"
              className="px-2.5 sm:px-3 py-1.5 rounded-md bg-walnut text-cream text-[11px] sm:text-xs font-semibold whitespace-nowrap"
            >
              Sign In / Join Free
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
