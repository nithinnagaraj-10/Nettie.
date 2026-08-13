"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface ProcessingStateProps {
  message?: string;
  submessage?: string;
  progress?: number;
}

export function ProcessingState({
  message = "Processing...",
  submessage,
  progress,
}: ProcessingStateProps) {
  return (
    <div className="p-8 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center space-y-5">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517]">
        <Loader2 className="w-7 h-7 animate-spin" />
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{message}</p>
        {submessage && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{submessage}</p>
        )}
      </div>

      {progress !== undefined && (
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#141517] dark:bg-[#F4F0E6] transition-all duration-500 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <p className="text-[11px] text-zinc-400 font-mono">{progress}% complete</p>
        </div>
      )}
    </div>
  );
}
