"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { History, PauseCircle, PlayCircle, ShieldCheck, Trash2 } from "lucide-react";
import {
  clearPastRecords,
  getPastRecords,
  getServerRecords,
  isHistoryPaused,
  setHistoryPaused,
  subscribeToRecords,
} from "@/lib/activity-log";
import { Button } from "@/components/ui/Button";
import { NettieToolmark } from "@/components/ui/NettieToolmark";

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function HistoryView() {
  const records = useSyncExternalStore(subscribeToRecords, getPastRecords, getServerRecords);
  const paused = useSyncExternalStore(subscribeToRecords, isHistoryPaused, () => false);

  const handleClear = () => {
    if (window.confirm("Clear all activity stored in this browser? This can't be undone.")) clearPastRecords();
  };

  return (
    <div className="space-y-8 w-full max-w-4xl mx-auto py-6 sm:py-10">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-ink dark:text-ivory tracking-tight flex items-center gap-3">
          <History className="w-8 h-8 text-gold dark:text-gold-soft" aria-hidden="true" />
          Recent activity
        </h1>
        <p className="text-sm text-muted dark:text-zinc-400 flex items-start gap-2 max-w-2xl">
          <ShieldCheck className="w-4 h-4 mt-0.5 text-gold dark:text-gold-soft shrink-0" aria-hidden="true" />
          This list lives only in this browser (localStorage). It records the tool and file name of things you
          downloaded — never the file itself — and is never sent to us. No account needed.
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="sm" onClick={() => setHistoryPaused(!paused)}>
          {paused ? <PlayCircle className="w-4 h-4" aria-hidden="true" /> : <PauseCircle className="w-4 h-4" aria-hidden="true" />}
          {paused ? "Resume saving history" : "Pause saving history"}
        </Button>
        <Button variant="outline" size="sm" onClick={handleClear} disabled={records.length === 0}>
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          Clear history
        </Button>
      </div>

      {records.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-line dark:border-line-dark space-y-3">
          <p className="text-sm text-muted dark:text-zinc-400">
            {paused ? "History is paused." : "Nothing here yet. Files you download from a tool will appear here."}
          </p>
          <Link href="/tools" className="text-sm font-bold text-gold dark:text-gold-soft underline">
            Browse tools
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-line dark:divide-line-dark rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal">
          {records.map((r) => (
            <li key={r.id} className="flex items-center gap-4 p-4">
              <div className="p-2 rounded-xl bg-ivory dark:bg-zinc-800 shrink-0">
                <NettieToolmark slug={r.toolSlug} size="sm" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/tools/${r.toolSlug}`} className="font-semibold text-sm text-ink dark:text-ivory hover:underline">
                  {r.toolName}
                </Link>
                <p className="text-xs text-muted dark:text-zinc-400 truncate">{r.details}</p>
              </div>
              <time dateTime={new Date(r.timestamp).toISOString()} className="text-xs text-muted dark:text-zinc-500 shrink-0">
                {dateFormatter.format(r.timestamp)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
