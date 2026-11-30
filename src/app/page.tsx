import type { Metadata } from "next";
import { Lock, Zap, CheckCircle2 } from "lucide-react";
import { HomeSearchButton } from "@/components/home/HomeSearchButton";
import { HomeToolGrid } from "@/components/home/HomeToolGrid";
import { RecentTools } from "@/components/home/RecentTools";
import { SITE } from "@/lib/site";
import { languageAlternates } from "@/lib/i18n/locales";
import { LanguageLinks } from "@/components/layout/LanguageLinks";

export const metadata: Metadata = {
  alternates: { canonical: "/", languages: languageAlternates("") },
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
          <p className="text-xs uppercase font-bold tracking-widest text-gold dark:text-gold-soft">Little things, handled.</p>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-ink dark:text-ivory leading-[1.08] max-w-3xl mx-auto">
            Simple tools for everyday digital work.
          </h1>
        </div>
        <p className="text-sm sm:text-base text-muted dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
          Convert, compress, calculate, format and create — free, with no sign-up, and your files never leave your
          device.
        </p>
        <div className="max-w-xl mx-auto pt-2 space-y-4">
          <HomeSearchButton />
          <RecentTools />
          <div className="flex justify-center">
            <LanguageLinks path="" current="en" />
          </div>
        </div>
      </section>

      <HomeToolGrid />

      <section
        aria-labelledby="private-by-design"
        className="p-8 sm:p-10 rounded-2xl bg-white dark:bg-coal border border-line dark:border-line-dark space-y-6"
      >
        <div className="space-y-2">
          <p className="text-xs uppercase font-bold tracking-widest text-gold dark:text-gold-soft">Private by design</p>
          <h2 id="private-by-design" className="text-2xl font-bold text-ink dark:text-ivory tracking-tight">
            Your files are processed on your device. Always.
          </h2>
          <p className="text-sm text-muted dark:text-zinc-400 leading-relaxed max-w-2xl">
            Every tool runs inside your browser. There are no accounts, no tracking cookies, no analytics scripts, and no
            upload step — so there&apos;s nothing for us to store, leak, or sell.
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
