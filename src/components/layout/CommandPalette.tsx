"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, X } from "lucide-react";
import { searchTools } from "@/lib/tools-registry";
import { NettieToolmark } from "@/components/ui/NettieToolmark";
import { preloadTool } from "@/components/tools/preloadTool";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  if (!isOpen) return null;
  // Mounting a fresh panel each time resets the query and selection without effects.
  return <PalettePanel onClose={onClose} />;
}

function PalettePanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const results = useMemo(() => searchTools(query), [query]);
  const activeIndex = Math.min(selectedIndex, Math.max(results.length - 1, 0));

  const go = (slug: string) => {
    router.push(`/tools/${slug}`);
    onClose();
  };

  useEffect(() => {
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
    if (results[activeIndex]) preloadTool(results[activeIndex].slug);
  }, [activeIndex, results]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(results.length ? (activeIndex + 1) % results.length : 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(results.length ? (activeIndex - 1 + results.length) % results.length : 0);
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      go(results[activeIndex].slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
        onKeyDown={onKeyDown}
        className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
      >
        <div className="relative flex items-center px-4 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-5 h-5 text-zinc-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[activeIndex] ? `${listId}-${activeIndex}` : undefined}
            aria-label="Search tools"
            placeholder="Search any tool (e.g. merge pdf, compress image, emi, json)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full h-14 px-3 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {results.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 dark:text-zinc-400 text-sm" role="status">
            No matching tools found for &quot;{query}&quot;
          </div>
        ) : (
          <ul ref={listRef} id={listId} role="listbox" aria-label="Tools" className="overflow-y-auto p-2 flex-1">
            {results.map((tool, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li
                  key={tool.id}
                  id={`${listId}-${idx}`}
                  data-index={idx}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => go(tool.slug)}
                  onMouseMove={() => idx !== activeIndex && setSelectedIndex(idx)}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-ivory dark:bg-zinc-800 shrink-0">
                      <NettieToolmark slug={tool.slug} size="sm" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-semibold text-sm">{tool.name}</span>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">{tool.description}</p>
                    </div>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? "translate-x-1" : "opacity-30"}`}
                  />
                </li>
              );
            })}
          </ul>
        )}

        <div className="hidden sm:flex items-center gap-4 px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500">
          <span><kbd className="font-mono">↑↓</kbd> navigate</span>
          <span><kbd className="font-mono">Enter</kbd> open</span>
          <span><kbd className="font-mono">Esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
