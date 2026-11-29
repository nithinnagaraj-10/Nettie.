import React from "react";

/** Consistent typography for policy pages. */
export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article className="max-w-3xl mx-auto py-6 sm:py-10 space-y-10">
      <header className="space-y-3">
        <p className="text-xs uppercase font-extrabold tracking-widest text-gold dark:text-gold-soft">{eyebrow}</p>
        <h1 className="text-3xl sm:text-5xl font-black text-ink dark:text-ivory tracking-tight">{title}</h1>
        <p className="text-xs text-muted dark:text-zinc-500">Last updated: {updated}</p>
        <div className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">{intro}</div>
      </header>
      <div className="legal-prose space-y-10 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{children}</div>
    </article>
  );
}
