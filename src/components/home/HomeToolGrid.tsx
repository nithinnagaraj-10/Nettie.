"use client";

import React, { useState } from "react";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";
import { ToolCard } from "@/components/tools/ToolCard";
import { CategoryFilter, type CategoryFilterValue } from "@/components/tools/CategoryFilter";

export function HomeToolGrid() {
  const [cat, setCat] = useState<CategoryFilterValue>("all");
  const tools = TOOLS_REGISTRY.filter((t) => cat === "all" || t.category === cat);

  return (
    <section aria-labelledby="tools-heading" className="space-y-6">
      <div className="flex items-center justify-between border-b border-line dark:border-line-dark pb-3 flex-wrap gap-3">
        <h2 id="tools-heading" className="text-xs uppercase font-extrabold tracking-wider text-ink dark:text-ivory">
          Tools
        </h2>
        <CategoryFilter value={cat} onChange={setCat} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-5">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}
