"use client";

import React, { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { searchTools } from "@/lib/tools-registry";
import { ToolCard } from "@/components/tools/ToolCard";
import { CategoryFilter, isToolCategory, type CategoryFilterValue } from "@/components/tools/CategoryFilter";

export function ToolsCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // The URL is the source of truth, so footer links like /tools?cat=images always apply.
  const catParam = searchParams.get("cat");
  const selectedCat: CategoryFilterValue = isToolCategory(catParam) ? catParam : "all";
  const [query, setQuery] = useState("");

  const setCategory = (cat: CategoryFilterValue) => {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "all") params.delete("cat");
    else params.set("cat", cat);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const tools = useMemo(
    () => searchTools(query).filter((t) => selectedCat === "all" || t.category === selectedCat),
    [query, selectedCat]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <CategoryFilter value={selectedCat} onChange={setCategory} showCounts />
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gold dark:text-gold-soft" aria-hidden="true" />
          <input
            type="search"
            aria-label="Filter tools"
            placeholder="Filter tools…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-line dark:border-line-dark bg-white dark:bg-coal text-xs font-medium focus:border-ink dark:focus:border-zinc-500 text-ink dark:text-ivory"
          />
        </div>
      </div>

      <p className="sr-only" role="status">
        {tools.length} tools shown
      </p>

      {tools.length === 0 ? (
        <div className="py-16 text-center text-muted dark:text-zinc-400 bg-white dark:bg-coal rounded-2xl border border-line dark:border-line-dark">
          No tools match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-5">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} headingLevel="h2" />
          ))}
        </div>
      )}
    </div>
  );
}
