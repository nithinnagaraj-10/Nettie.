"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ToolMetadata } from "@/lib/tools-registry";
import { preloadTool } from "./preloadTool";
import { NettieToolmark } from "@/components/ui/NettieToolmark";

export function ToolCard({ tool, headingLevel = "h3" }: { tool: ToolMetadata; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <Link
      href={`/tools/${tool.slug}`}
      onPointerEnter={() => preloadTool(tool.slug)}
      onFocus={() => preloadTool(tool.slug)}
      onTouchStart={() => preloadTool(tool.slug)}
      className="group p-5 rounded-2xl bg-white dark:bg-coal border border-line dark:border-line-dark hover:border-ink dark:hover:border-zinc-500 shadow-2xs hover:shadow-xs transition-all duration-150 flex flex-col justify-between"
    >
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="p-2.5 rounded-xl bg-ivory dark:bg-zinc-800/80">
            <NettieToolmark slug={tool.slug} size="md" />
          </div>
        </div>
        <div>
          <Heading className="font-bold text-base text-ink dark:text-ivory group-hover:text-gold dark:group-hover:text-gold-soft transition-colors">
            {tool.name}
          </Heading>
          <p className="text-xs text-muted dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">{tool.description}</p>
        </div>
      </div>
      <div className="pt-4 mt-3 flex items-center justify-between border-t border-ivory dark:border-zinc-800/80 text-xs font-semibold text-ink dark:text-ivory">
        <span>Use tool</span>
        <ArrowRight
          aria-hidden="true"
          className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-gold dark:text-gold-soft"
        />
      </div>
    </Link>
  );
}
