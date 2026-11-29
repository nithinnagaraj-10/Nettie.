"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { getPastRecords, getServerRecords, subscribeToRecords } from "@/lib/activity-log";
import { getToolBySlug } from "@/lib/tools-registry";
import { NettieToolmark } from "@/components/ui/NettieToolmark";
import { preloadTool } from "@/components/tools/preloadTool";

/** Shortcuts to the tools this visitor used recently (from on-device history). Hidden for new visitors. */
export function RecentTools() {
  const records = useSyncExternalStore(subscribeToRecords, getPastRecords, getServerRecords);
  const tools = useMemo(() => {
    const seen = new Set<string>();
    return records
      .filter((r) => !seen.has(r.toolSlug) && seen.add(r.toolSlug))
      .map((r) => getToolBySlug(r.toolSlug))
      .filter((t): t is NonNullable<typeof t> => !!t)
      .slice(0, 4);
  }, [records]);

  if (tools.length === 0) return null;

  return (
    <nav aria-label="Recently used tools" className="flex flex-wrap items-center justify-center gap-2 fade-up">
      <span className="text-xs text-muted dark:text-zinc-400 mr-1">Recently used</span>
      {tools.map((t) => (
        <Link
          key={t.slug}
          href={`/tools/${t.slug}`}
          onPointerEnter={() => preloadTool(t.slug)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line dark:border-line-dark bg-white dark:bg-coal text-xs font-medium text-ink dark:text-ivory hover:border-ink dark:hover:border-zinc-500 transition-colors"
        >
          <NettieToolmark slug={t.slug} size="sm" />
          {t.name}
        </Link>
      ))}
    </nav>
  );
}
