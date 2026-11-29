"use client";

import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { OPEN_PALETTE_EVENT } from "@/lib/events";

const EXAMPLES = [
  "Compress a PDF",
  "Convert an image to PDF",
  "Create a QR code",
  "Format JSON data",
  "Calculate a loan EMI",
  "Remove an image background",
];

export function HomeSearchButton() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((p) => (p + 1) % EXAMPLES.length), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
      className="w-full flex items-center justify-between px-5 py-4 rounded-2xl bg-white dark:bg-coal border border-line dark:border-line-dark shadow-xs text-sm font-medium hover:border-ink dark:hover:border-zinc-500 transition-all cursor-pointer group text-left"
    >
      <span className="flex items-center gap-3 min-w-0">
        <Search className="w-4 h-4 shrink-0 text-gold dark:text-gold-soft group-hover:scale-110 transition-transform" aria-hidden="true" />
        <span className="text-zinc-700 dark:text-zinc-300 truncate">
          What do you need to do?{" "}
          <span className="text-zinc-500 dark:text-zinc-400 text-xs font-normal italic ml-1" aria-hidden="true">
            e.g. {EXAMPLES[i]}
          </span>
        </span>
      </span>
      <kbd className="hidden sm:inline font-mono text-[11px] bg-ivory dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-400 border border-line dark:border-zinc-700">
        Ctrl K
      </kbd>
    </button>
  );
}
