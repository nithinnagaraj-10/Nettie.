import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORY_MAP, TOOLS_REGISTRY, type ToolCategory } from "@/lib/tools-registry";
import { isLocale, LOCALES, STRINGS, languageAlternates } from "@/lib/i18n/locales";
import { ToolCard } from "@/components/tools/ToolCard";
import { LanguageLinks } from "@/components/layout/LanguageLinks";
import { SITE } from "@/lib/site";

interface Props {
  params: Promise<{ locale: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = STRINGS[locale];
  return {
    title: t.homeTitle,
    description: t.homeDescription,
    alternates: { canonical: `/${locale}`, languages: languageAlternates("") },
    openGraph: { title: t.homeTitle, description: t.homeDescription, url: `/${locale}`, locale: `${locale}_IN`, siteName: SITE.name },
  };
}

export default async function LocalizedHome({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = STRINGS[locale];
  const categories = Object.keys(CATEGORY_MAP) as ToolCategory[];

  return (
    <div lang={t.htmlLang} className="space-y-12 sm:space-y-16 w-full">
      <section className="text-center space-y-5 pt-2 sm:pt-4">
        <div className="space-y-3">
          <p className="text-xs uppercase font-bold tracking-widest text-gold dark:text-gold-soft">{t.eyebrow}</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-ivory leading-[1.15] max-w-3xl mx-auto">
            {t.heroTitle}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-muted dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">{t.heroText}</p>
        <div className="flex justify-center">
          <LanguageLinks path="" current={locale} />
        </div>
      </section>

      {categories.map((cat) => {
        const tools = TOOLS_REGISTRY.filter((tool) => tool.category === cat);
        if (!tools.length) return null;
        return (
          <section key={cat} aria-labelledby={`cat-${cat}`} className="space-y-4">
            <h2 id={`cat-${cat}`} className="text-lg font-bold text-ink dark:text-ivory">
              {t.categories[cat]}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {tools.map((tool) => (
                <ToolCard
                  key={tool.slug}
                  tool={tool}
                  name={t.tools[tool.slug]?.name}
                  description={t.tools[tool.slug]?.description}
                  href={`/${locale}/tools/${tool.slug}`}
                  cta={t.openTool}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
