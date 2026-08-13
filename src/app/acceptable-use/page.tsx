import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { ReachOutCard } from "@/components/ui/ReachOutCard";

export const metadata: Metadata = {
  title: "Acceptable Use Policy | NETTIE.",
  description:
    "Public Acceptable Use Policy governing safety, compliance, CSAM detection disclosures, and abuse protection on NETTIE..",
};

export default function AcceptableUsePage() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F0E6] dark:bg-zinc-800 text-[#141517] dark:text-[#F4F0E6] border border-[#E2DDD0] dark:border-zinc-700">
          <ShieldAlert className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
          <span>Safety & Compliance Policy</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
          Acceptable Use Policy
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 italic">
          Last updated: August 2026. This policy governs all use of the NETTIE. online utility platform.
        </p>
      </div>

      <div className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-8 shadow-2xs text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            1. Prohibited Uses
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            You may not use NETTIE. to:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-700 dark:text-zinc-300">
            <li>Process, generate, or transmit Child Sexual Abuse Material (CSAM) in any form</li>
            <li>Distribute malware, executable exploits, or ransomware via PDF or document tools</li>
            <li>Run automated bot scraping, DDoS attacks, or programmatic abuse that bypasses rate limits</li>
            <li>Infringe the copyright, trademarks, or trade secrets of others</li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            2. CSAM Prevention & Detection
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            NETTIE. checks images sent to Class B server-side fallback against automated, industry-standard perceptual hash matching before processing — the same class of technology used across the tech industry to identify already-known illegal imagery. A confirmed match ends the job immediately and triggers mandatory reporting to the relevant authority (such as NCMEC). This check never runs on anything processed locally in your browser, and only the legal minimum of metadata is retained on a match. For the full technical and legal detail behind this check, see{" "}
            <Link href="/privacy#section-3" className="font-bold underline text-[#9E8A63] dark:text-[#D4C39C] hover:text-zinc-900 dark:hover:text-zinc-100">
              Privacy Architecture & Legal Compliance, Section 3
            </Link>.
          </p>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            If you believe your use was flagged in error, contact us — we take false positives seriously, since this system exists to protect people, not to police ordinary use.
          </p>
        </section>

        {/* Section 3 */}
        <section className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            3. Abuse Protection & Concurrency Limits
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            To keep the service fast and available for anonymous users everywhere, NETTIE. applies progressive rate limits and concurrency caps per session and IP address on Class B and any future Class C tools. Scripted or automated abuse may result in a temporary block. Ordinary, high-volume personal or professional use is never penalized.
          </p>
        </section>
      </div>

      {/* Interactive Reach Out Card */}
      <ReachOutCard />
    </div>
  );
}
