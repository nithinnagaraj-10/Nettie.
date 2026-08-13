"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { TOOLS_REGISTRY, CATEGORY_MAP, ToolCategory } from "@/lib/tools-registry";
import { NettieToolmark } from "@/components/ui/NettieToolmark";

function ToolsCatalogContent() {
  const searchParams = useSearchParams();
  const catParam = searchParams.get("cat") as ToolCategory | null;

  const [selectedCat, setSelectedCat] = useState<ToolCategory | "all">(
    catParam || "all"
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = useMemo(() => {
    return TOOLS_REGISTRY.filter((tool) => {
      const matchesCat = selectedCat === "all" || tool.category === selectedCat;
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [selectedCat, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCat("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              selectedCat === "all"
                ? "border-[#141517] bg-[#141517] text-white dark:border-[#F4F0E6] dark:bg-[#F4F0E6] dark:text-[#141517] font-bold"
                : "border-[#E2DDD0] dark:border-[#25272D] text-[#64676E] dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800"
            }`}
          >
            All Tools ({TOOLS_REGISTRY.length})
          </button>
          {(Object.keys(CATEGORY_MAP) as ToolCategory[]).map((catKey) => {
            const count = TOOLS_REGISTRY.filter((t) => t.category === catKey).length;
            const isSelected = selectedCat === catKey;
            return (
              <button
                key={catKey}
                onClick={() => setSelectedCat(catKey)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  isSelected
                    ? "border-[#141517] bg-[#141517] text-white dark:border-[#F4F0E6] dark:bg-[#F4F0E6] dark:text-[#141517] font-bold"
                    : "border-[#E2DDD0] dark:border-[#25272D] text-[#64676E] dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800"
                }`}
              >
                {CATEGORY_MAP[catKey].name} ({count})
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#9E8A63] dark:text-[#D4C39C]" />
          <input
            type="text"
            placeholder="Filter tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-[#E2DDD0] dark:border-[#25272D] bg-white dark:bg-[#18191D] text-xs font-medium focus:outline-none focus:border-[#141517] dark:focus:border-zinc-500 text-[#141517] dark:text-[#F4F0E6]"
          />
        </div>
      </div>

      {/* Tools Grid */}
      {filteredTools.length === 0 ? (
        <div className="py-16 text-center text-[#64676E] dark:text-zinc-400 bg-white dark:bg-[#18191D] rounded-2xl border border-[#E2DDD0] dark:border-[#25272D]">
          No tools found matching your current filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-5">
          {filteredTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.slug}`}
              className="group p-6 rounded-2xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] hover:border-[#141517] dark:hover:border-zinc-500 shadow-2xs hover:shadow-xs transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-[#F4F0E6] dark:bg-zinc-800/80">
                    <NettieToolmark slug={tool.slug} size="md" />
                  </div>
                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#64676E] dark:text-zinc-400">
                    {tool.processingMode === "local" ? "ON DEVICE" : "LOCAL-FIRST"}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-[#141517] dark:text-[#F4F0E6] group-hover:text-[#9E8A63] dark:group-hover:text-[#D4C39C] transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-[#64676E] dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 flex items-center justify-between border-t border-[#F4F0E6] dark:border-zinc-800/80 text-xs font-semibold text-[#141517] dark:text-[#F4F0E6]">
                <span>Use tool</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#9E8A63] dark:text-[#D4C39C]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ToolsCatalogPage() {
  return (
    <div className="space-y-8 w-full">
      {/* Page Header */}
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-[#141517] dark:text-[#F4F0E6] tracking-tight">
          All Utility Tools
        </h1>
        <p className="text-sm text-[#64676E] dark:text-zinc-400">
          Browse our curated ecosystem of private, browser-processed digital utilities.
        </p>
      </div>

      <Suspense fallback={<div className="py-8 text-center text-xs text-[#64676E]">Loading catalog...</div>}>
        <ToolsCatalogContent />
      </Suspense>
    </div>
  );
}
