import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getToolBySlug, TOOLS_REGISTRY } from "@/lib/tools-registry";
import { isLocale, LOCALES, STRINGS, languageAlternates } from "@/lib/i18n/locales";
import { ToolResolver } from "@/components/tools/ToolResolver";
import { ToolCard } from "@/components/tools/ToolCard";
import { LanguageLinks } from "@/components/layout/LanguageLinks";
import { SITE } from "@/lib/site";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => TOOLS_REGISTRY.map((t) => ({ locale, slug: t.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const tool = getToolBySlug(slug);
  if (!isLocale(locale) || !tool) return {};
  const t = STRINGS[locale];
  const copy = t.tools[slug];
  // Native name first, English name too — people search both ways ("PDF जोड़ें", "merge pdf hindi").
  const title = `${copy.name} (${tool.name}) — ${t.titleSuffix}`;
  const description = `${copy.description} ${t.descriptionSuffix}`;
  const path = `/tools/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: `/${locale}${path}`, languages: languageAlternates(path) },
    openGraph: { title, description, url: `/${locale}${path}`, locale: `${locale}_IN` },
  };
}

const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export default async function LocalizedToolPage({ params }: Props) {
  const { locale, slug } = await params;
  const tool = getToolBySlug(slug);
  if (!isLocale(locale) || !tool) notFound();
  const t = STRINGS[locale];
  const copy = t.tools[slug];
  const faqs = t.faqs(copy.name);
  const related = tool.relatedSlugs.map(getToolBySlug).filter((r): r is NonNullable<typeof r> => !!r);
  const url = `${SITE.url}/${locale}/tools/${slug}`;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: copy.name,
      alternateName: tool.name,
      description: copy.description,
      url,
      inLanguage: locale,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: locale,
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ];

  return (
    <div lang={t.htmlLang} className="space-y-10 max-w-5xl mx-auto">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <li>
              <Link href={`/${locale}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
                {t.home}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>{t.categories[tool.category]}</li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li aria-current="page" className="font-semibold text-zinc-900 dark:text-zinc-100">
              {copy.name}
            </li>
          </ol>
        </nav>
        <LanguageLinks path={`/tools/${slug}`} current={locale} />
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-6">
        <div className="space-y-1">
          <p className="text-xs uppercase font-bold tracking-widest text-gold dark:text-gold-soft">{tool.name}</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">{copy.name}</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">{copy.description}</p>
        </div>
        <p className="text-xs text-muted dark:text-zinc-400 md:text-right md:max-w-56">{t.localNote}</p>
      </div>

      <section className="bg-zinc-50/50 dark:bg-zinc-950/40 p-4 sm:p-8 rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-3">
        <p className="text-[11px] text-muted dark:text-zinc-500">{t.englishUiNote}</p>
        <div lang="en">
          <ToolResolver slug={tool.slug} />
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{t.howTo(copy.name)}</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            {t.steps[tool.category].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{copy.privacyNote ?? t.privacyNote}</p>
        </section>

        <section className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{t.faqTitle}</h2>
          {faqs.map((faq) => (
            <details key={faq.question} className="group border-b border-zinc-100 dark:border-zinc-800 pb-3 last:border-0">
              <summary className="cursor-pointer text-sm font-semibold text-zinc-800 dark:text-zinc-200 list-none flex justify-between gap-3">
                {faq.question}
                <span aria-hidden="true" className="text-gold transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </section>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-tools" className="space-y-4">
          <h2 id="related-tools" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {t.related}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((r) => (
              <ToolCard
                key={r.slug}
                tool={r}
                name={t.tools[r.slug]?.name}
                description={t.tools[r.slug]?.description}
                href={`/${locale}/tools/${r.slug}`}
                cta={t.openTool}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
