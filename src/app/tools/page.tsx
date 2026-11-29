import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolsCatalog } from "@/components/tools/ToolsCatalog";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "All tools",
  description: `Browse all ${TOOLS_REGISTRY.length} free NETTIE. tools for PDFs, images, QR codes, text, calculators and developers — all running privately in your browser.`,
  alternates: { canonical: "/tools" },
};

export default function ToolsCatalogPage() {
  return (
    <div className="space-y-8 w-full">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-ink dark:text-ivory tracking-tight">All tools</h1>
        <p className="text-sm text-muted dark:text-zinc-400">
          Free, private utilities that run entirely in your browser.
        </p>
      </div>
      <Suspense fallback={<div className="py-8 text-center text-xs text-muted">Loading tools…</div>}>
        <ToolsCatalog />
      </Suspense>
    </div>
  );
}
