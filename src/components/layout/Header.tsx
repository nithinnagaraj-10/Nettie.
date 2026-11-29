"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { CommandPalette } from "./CommandPalette";
import { NettieLogo } from "@/components/ui/NettieLogo";
import { cn } from "@/lib/utils";
import { OPEN_PALETTE_EVENT } from "@/lib/events";

const NAV_LINKS = [
  { href: "/tools/translate", label: "Translate" },
  { href: "/tools/understand", label: "Understand" },
  { href: "/tools", label: "All Tools", exact: true },
  { href: "/history", label: "History" },
  { href: "/privacy", label: "Privacy" },
];


export function Header() {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const pathname = usePathname();
  // The menu closes itself whenever the route changes.
  const isMobileMenuOpen = mobileMenuPath === pathname;

  useEffect(() => {
    const isTyping = () => {
      const el = document.activeElement as HTMLElement | null;
      return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      } else if (e.key === "/" && !isTyping()) {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };
    const open = () => setIsPaletteOpen(true);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener(OPEN_PALETTE_EVENT, open);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener(OPEN_PALETTE_EVENT, open);
    };
  }, []);

  const isActive = (l: (typeof NAV_LINKS)[number]) => ("exact" in l && l.exact ? pathname === l.href : pathname.startsWith(l.href));
  const linkClass = (l: (typeof NAV_LINKS)[number]) =>
    cn(
      "px-3.5 py-2 rounded-xl text-xs font-semibold text-ink dark:text-ivory hover:bg-sand dark:hover:bg-zinc-800 transition-colors",
      isActive(l) && "bg-sand dark:bg-zinc-800"
    );

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-line dark:border-line-dark bg-ivory/90 dark:bg-night/90 backdrop-blur-md transition-colors">
        <div className="max-w-[1920px] 2xl:max-w-[2400px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group shrink-0" aria-label="NETTIE. home">
            <NettieLogo size="md" />
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2 shrink-0">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn("hidden lg:inline-flex", linkClass(l))}
                aria-current={isActive(l) ? "page" : undefined}
              >
                {l.label}
              </Link>
            ))}

            <button
              type="button"
              onClick={() => setIsPaletteOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-ink dark:text-ivory border border-line dark:border-line-dark hover:bg-sand dark:hover:bg-zinc-800 transition-colors"
              aria-label="Search tools"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden lg:inline font-mono text-[10px] text-muted dark:text-zinc-400">Ctrl K</kbd>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileMenuPath(isMobileMenuOpen ? null : pathname)}
              className="lg:hidden p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-sand dark:hover:bg-zinc-800"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </nav>
        </div>

        {isMobileMenuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Mobile"
            className="lg:hidden border-t border-line dark:border-line-dark bg-ivory dark:bg-night px-4 py-4 space-y-2"
          >
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileMenuPath(null)}
                className="block p-2.5 rounded-xl bg-sand dark:bg-coal text-xs font-semibold text-center text-ink dark:text-ivory"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
    </>
  );
}
