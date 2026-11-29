import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Cpu, HeartHandshake, ServerOff, Shield } from "lucide-react";
import { ReachOutCard } from "@/components/ui/ReachOutCard";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "Free forever — how NETTIE. works without ads or accounts",
  description:
    "Every NETTIE. tool is free, with no account, no ads and no tracking. Here's why that's sustainable: your device does the work, not our servers.",
  alternates: { canonical: "/pricing" },
};

const INCLUDED = [
  `All ${TOOLS_REGISTRY.length} tools, with no daily limits`,
  "No account, email, or sign-up",
  "No watermarks on your files",
  "No ads and no tracking scripts",
  "Everyday tools never upload your files",
  "AI Translate & Understand with generous daily free limits",
  "Works on desktop and mobile browsers",
];

export default function PricingPage() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto pb-12">
      <header className="space-y-4 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-ivory dark:bg-zinc-800 text-ink dark:text-ivory border border-line dark:border-zinc-700">
          <Shield className="w-4 h-4 text-gold dark:text-gold-soft" aria-hidden="true" />
          <span>Honest business model</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
          Every tool is free. No catch.
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
          Almost every NETTIE. tool runs in your browser, so your own device does the work and we don&apos;t pay for
          servers to handle your files. That&apos;s why we don&apos;t charge, show ads, or sell data. The AI tools do
          cost us money per use, so they have daily free limits.
        </p>
      </header>

      <section
        aria-labelledby="included"
        className="rounded-3xl border border-line dark:border-line-dark bg-white dark:bg-coal p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="included" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Free plan
            </h2>
            <p className="text-xs text-muted dark:text-zinc-400 mt-1">The only plan. Everything included.</p>
          </div>
          <p className="text-4xl font-black text-ink dark:text-ivory">
            ₹0 <span className="text-sm font-semibold text-muted dark:text-zinc-400">/ forever</span>
          </p>
        </div>
        <ul className="grid sm:grid-cols-2 gap-3 text-sm text-zinc-700 dark:text-zinc-300">
          {INCLUDED.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 text-gold dark:text-gold-soft shrink-0" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <Link
          href="/tools"
          className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-ink text-ivory dark:bg-ivory dark:text-ink text-sm font-bold"
        >
          Browse all tools
        </Link>
      </section>

      <section aria-labelledby="why" className="grid sm:grid-cols-3 gap-4">
        <h2 id="why" className="sr-only">
          Why it can stay free
        </h2>
        {[
          {
            icon: Cpu,
            title: "Your device does the work",
            body: "PDF, image, and text processing runs in your browser using JavaScript and the Canvas API.",
          },
          {
            icon: ServerOff,
            title: "No processing servers",
            body: "We only serve the website itself as static files, which costs very little to host.",
          },
          {
            icon: HeartHandshake,
            title: "No hidden trade-off",
            body: "There are no ad networks, data brokers, or analytics vendors to pay for the free tier.",
          },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-5 space-y-2">
            <Icon className="w-5 h-5 text-gold dark:text-gold-soft" aria-hidden="true" />
            <h3 className="font-bold text-sm text-ink dark:text-ivory">{title}</h3>
            <p className="text-xs leading-relaxed text-muted dark:text-zinc-400">{body}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="pro" className="space-y-3">
        <h2 id="pro" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Will there ever be a paid plan?
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
          Maybe, for genuinely extra features such as batch automation. If that happens, every tool that is free today
          stays free, and we&apos;ll never take payment through anything other than a licensed payment provider. Tell us
          what you&apos;d find worth paying for:
        </p>
        <ReachOutCard />
      </section>
    </div>
  );
}
