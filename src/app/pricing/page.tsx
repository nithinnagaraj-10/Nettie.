import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Shield } from "lucide-react";
import { PricingTiers } from "@/components/pricing/PricingTiers";

export const metadata: Metadata = {
  title: "Honest Business Model | NETTIE.",
  description:
    "How NETTIE. stays solvent without selling your data or displaying ad trackers. Transparent free-forever core tier & optional scale pricing.",
};

export default function PricingPage() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="space-y-4 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F4F0E6] dark:bg-zinc-800 text-[#141517] dark:text-[#F4F0E6] border border-[#E2DDD0] dark:border-zinc-700">
          <Shield className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
          <span>Honest Business Model</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
          How NETTIE. Stays Solvent Without Selling Your Data
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
          &quot;No ads, no tracking, no accounts, ever&quot; isn&apos;t a complete business model on its own — it has to be paired with real numbers, or it eventually breaks under financial pressure. Here&apos;s exactly how we keep the promise alive.
        </p>
      </div>

      {/* Dynamic Localized Pricing Tiers */}
      <PricingTiers />

      {/* Transparent Unit-Economics */}
      <section className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Transparent Unit-Economics
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
            Roughly 95% of all processing runs on your own device via Web Workers and WASM, which is why our infrastructure cost stays low even at scale.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-zinc-700 dark:text-zinc-300">
              <tr>
                <td className="py-3.5 px-4 font-bold">Client-side WASM tool cost</td>
                <td className="py-3.5 px-4 font-mono font-bold text-[#9E8A63] dark:text-[#D4C39C] text-right">$0.00 / job</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold">Server fallback container cost (Class B)</td>
                <td className="py-3.5 px-4 font-mono font-bold text-zinc-900 dark:text-zinc-100 text-right">$0.0008 / job</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold">Third-party tracking or ad revenue</td>
                <td className="py-3.5 px-4 font-mono font-bold text-zinc-900 dark:text-zinc-100 text-right">Never — $0, by design</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
          If server costs ever outgrow what the Scale tier covers, our answer is fair-use rate limits on heavy anonymous usage — not ads, not selling data, and not quietly changing this page.
        </div>
      </section>
    </div>
  );
}
