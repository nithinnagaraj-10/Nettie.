import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Zap, CheckCircle2, ArrowRight } from "lucide-react";
import { NettieToolmark } from "@/components/ui/NettieToolmark";
import { HomeSearchButton } from "@/components/home/HomeSearchButton";
import { HomeToolGrid } from "@/components/home/HomeToolGrid";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE.name,
  url: SITE.url,
  description: SITE.description,
};

export default function HomePage() {
  return (
    <div className="space-y-12 sm:space-y-16 w-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />

      <section className="text-center space-y-5 pt-2 sm:pt-4">
        <div className="space-y-3">
          <p className="text-xs uppercase font-extrabold tracking-widest text-gold dark:text-gold-soft">
            Little things, handled.
          </p>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-ink dark:text-ivory leading-[1.08] max-w-3xl mx-auto">
            Simple tools for everyday digital work.
          </h1>
        </div>
        <p className="text-sm sm:text-base text-muted dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
          Convert, compress, calculate, format and create — free, with no sign-up. Now with AI that translates whole
          documents and explains any link in your language.
        </p>
        <div className="max-w-xl mx-auto pt-2">
          <HomeSearchButton />
        </div>
      </section>

      <section aria-labelledby="ai-heading" className="grid md:grid-cols-2 gap-4">
        <h2 id="ai-heading" className="sr-only">
          AI tools
        </h2>
        {[
          {
            slug: "translate",
            title: "Translate",
            line: "Whole documents, any language.",
            body: "PDFs, Word files, scans and photos — translated with context and consistent terminology, layout preserved.",
          },
          {
            slug: "understand",
            title: "Understand",
            line: "Any link, explained in your language.",
            body: "News, research papers, websites and YouTube videos — summary, key points, names, dates and the main message.",
          },
        ].map((f) => (
          <Link
            key={f.slug}
            href={`/tools/${f.slug}`}
            className="group relative overflow-hidden p-6 sm:p-7 rounded-2xl bg-ink text-ivory dark:bg-ivory dark:text-ink border border-ink dark:border-ivory hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-white/10 dark:bg-ink/10 [&_svg]:text-gold-soft dark:[&_svg]:text-gold">
                <NettieToolmark slug={f.slug} size="lg" />
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-70">AI · New</span>
            </div>
            <h3 className="mt-5 text-2xl font-black tracking-tight">{f.title}</h3>
            <p className="font-semibold">{f.line}</p>
            <p className="mt-2 text-sm leading-relaxed opacity-75 max-w-md">{f.body}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold">
              Try it <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>

      <HomeToolGrid />

      <section
        aria-labelledby="private-by-design"
        className="p-8 sm:p-10 rounded-2xl bg-white dark:bg-coal border border-line dark:border-line-dark space-y-6"
      >
        <div className="space-y-2">
          <p className="text-xs uppercase font-extrabold tracking-wider text-gold dark:text-gold-soft">Private by design</p>
          <h2 id="private-by-design" className="text-2xl font-black text-ink dark:text-ivory tracking-tight">
            Everyday tools run on your device. AI tools never keep your content.
          </h2>
          <p className="text-sm text-muted dark:text-zinc-400 leading-relaxed max-w-2xl">
            PDF, image, QR, text, calculator and developer tools run entirely in your browser — no upload step. The AI tools
            send only the text they need to our AI provider, store nothing, and are clearly labelled. No accounts, no
            tracking cookies, no analytics.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-ivory dark:border-zinc-800/80 text-xs">
          {[
            { icon: Lock, title: "On-device processing", body: "PDFs, images and text are processed in your browser's memory and never uploaded." },
            { icon: Zap, title: "No upload wait", body: "Nothing to upload or download from a server, so even large files start instantly." },
            { icon: CheckCircle2, title: "No accounts", body: "Open NETTIE., finish your task, download your file, and go." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="space-y-1">
              <h3 className="font-bold text-ink dark:text-ivory flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5 text-gold dark:text-gold-soft" aria-hidden="true" /> {title}
              </h3>
              <p className="text-muted dark:text-zinc-400 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
