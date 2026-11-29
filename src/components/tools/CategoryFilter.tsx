"use client";

import React from "react";
import { CATEGORY_MAP, TOOLS_REGISTRY, type ToolCategory } from "@/lib/tools-registry";

export type CategoryFilterValue = ToolCategory | "all";

export const CATEGORY_KEYS = Object.keys(CATEGORY_MAP) as ToolCategory[];

export function isToolCategory(v: string | null | undefined): v is ToolCategory {
  return !!v && v in CATEGORY_MAP;
}

export function CategoryFilter({
  value,
  onChange,
  showCounts = false,
}: {
  value: CategoryFilterValue;
  onChange: (v: CategoryFilterValue) => void;
  showCounts?: boolean;
}) {
  const options: CategoryFilterValue[] = ["all", ...CATEGORY_KEYS];
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {options.map((cat) => {
        const selected = value === cat;
        const label = cat === "all" ? "All tools" : CATEGORY_MAP[cat].name;
        const count = cat === "all" ? TOOLS_REGISTRY.length : TOOLS_REGISTRY.filter((t) => t.category === cat).length;
        return (
          <button
            key={cat}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-colors ${
              selected
                ? "border-ink bg-ink text-white dark:border-ivory dark:bg-ivory dark:text-ink"
                : "border-line dark:border-line-dark text-muted dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800"
            }`}
          >
            {label}
            {showCounts && <span className="ml-1 opacity-70">({count})</span>}
          </button>
        );
      })}
    </div>
  );
}
