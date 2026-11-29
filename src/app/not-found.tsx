import Link from "next/link";
import { getPopularTools } from "@/lib/tools-registry";
import { ToolCard } from "@/components/tools/ToolCard";

export default function NotFound() {
  return (
    <div className="max-w-4xl mx-auto py-12 space-y-10 text-center">
      <div className="space-y-3">
        <p className="text-xs uppercase font-extrabold tracking-widest text-gold dark:text-gold-soft">404</p>
        <h1 className="text-3xl sm:text-5xl font-black text-ink dark:text-ivory tracking-tight">This page doesn&apos;t exist</h1>
        <p className="text-sm text-muted dark:text-zinc-400">The link may be old, or the address may have a typo.</p>
        <Link
          href="/tools"
          className="inline-flex mt-2 px-5 py-3 rounded-xl bg-ink text-ivory dark:bg-ivory dark:text-ink text-sm font-bold"
        >
          Browse all tools
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
        {getPopularTools()
          .slice(0, 6)
          .map((t) => (
            <ToolCard key={t.id} tool={t} headingLevel="h2" />
          ))}
      </div>
    </div>
  );
}
