import type { ProcessingMode } from "@/lib/tools-registry";

/** Quiet one-line note about where a tool processes data. */
export function PrivacyBadge({ mode }: { mode: ProcessingMode; label?: string }) {
  return (
    <p className="text-xs text-muted dark:text-zinc-400 md:text-right md:max-w-56">
      {mode === "server" ? "Uses AI on our server. Nothing is stored." : "Runs in your browser. Files stay on your device."}
    </p>
  );
}
