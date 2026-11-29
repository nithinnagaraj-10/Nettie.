import { ShieldCheck, Sparkles } from "lucide-react";
import type { ProcessingMode } from "@/lib/tools-registry";

/** Small, honest indicator of where a tool processes data. */
export function PrivacyBadge({ mode, label }: { mode: ProcessingMode; label?: string }) {
  const text = label ?? (mode === "server" ? "Processed on our server" : "Runs on your device");
  return (
    <span className="self-start md:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-ivory dark:bg-zinc-800 text-ink dark:text-ivory border border-line dark:border-zinc-700 whitespace-nowrap">
      {mode === "server" ? (
        <Sparkles className="w-3.5 h-3.5 text-gold dark:text-gold-soft" aria-hidden="true" />
      ) : (
        <ShieldCheck className="w-3.5 h-3.5 text-gold dark:text-gold-soft" aria-hidden="true" />
      )}
      {text}
    </span>
  );
}
