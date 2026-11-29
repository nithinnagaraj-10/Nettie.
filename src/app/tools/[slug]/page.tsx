import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getToolBySlug, TOOLS_REGISTRY, CATEGORY_MAP } from "@/lib/tools-registry";
import { PrivacyBadge } from "@/components/ui/PrivacyBadge";
import { ToolResolver } from "@/components/tools/ToolResolver";
import { ToolCard } from "@/components/tools/ToolCard";
import { SITE } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return TOOLS_REGISTRY.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  const url = `/tools/${tool.slug}`;
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    alternates: { canonical: url },
    openGraph: { title: tool.seoTitle, description: tool.seoDescription, url, type: "website" },
    twitter: { title: tool.seoTitle, description: tool.seoDescription },
  };
}

/** Escapes "<" so JSON-LD can never close the surrounding <script> tag. */
const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

const HOW_TO: Record<string, string[]> = {
  ai: ["Add your files or paste a link.", "Pick the language you want.", "Watch the progress, then read, compare or download the result."],
  "pdf-documents": ["Drop your file(s) into the box above, or click to choose them.", "Adjust the options if you need to.", "Press the action button and download the result."],
  images: ["Drop an image into the box above, or click to choose one.", "Adjust quality, size or output options.", "Preview the result and download it."],
  "qr-scanning": ["Choose how you want to work (type content, upload a photo, or use your camera).", "Adjust the options.", "Copy or download the result."],
  text: ["Paste or type your text into the box.", "Results update instantly as you type.", "Copy the output."],
  calculators: ["Enter your values.", "Results update instantly.", "Change any value to compare scenarios."],
  developer: ["Paste your input into the editor.", "Choose the options you want.", "Copy or download the formatted output."],
};

export default async function ToolWorkspacePage({ params }: PageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const categoryInfo = CATEGORY_MAP[tool.category];
  const related = tool.relatedSlugs.map(getToolBySlug).filter((t): t is NonNullable<typeof t> => !!t);
  const pageUrl = `${SITE.url}/tools/${tool.slug}`;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: tool.name,
      description: tool.seoDescription,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: categoryInfo.name, item: `${SITE.url}/tools?cat=${tool.category}` },
        { "@type": "ListItem", position: 3, name: tool.name, item: pageUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tool.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />

      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <li>
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              Home
            </Link>
          </li>
          <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5" /></li>
          <li>
            <Link href={`/tools?cat=${tool.category}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
              {categoryInfo.name}
            </Link>
          </li>
          <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5" /></li>
          <li aria-current="page" className="font-semibold text-zinc-900 dark:text-zinc-100">
            {tool.name}
          </li>
        </ol>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">{tool.name}</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">{tool.description}</p>
        </div>
        <PrivacyBadge mode={tool.processingMode} label={tool.privacyModeLabel} />
      </div>

      <section
        aria-label={`${tool.name} workspace`}
        className="bg-zinc-50/50 dark:bg-zinc-950/40 p-4 sm:p-8 rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm"
      >
        <ToolResolver slug={tool.slug} />
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">How to use {tool.name}</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            {HOW_TO[tool.category].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {tool.processingMode === "server" ? (
              <>
                This AI tool sends the extracted text (and page images for scans) to our server and AI provider over an encrypted connection to process it. Nothing is stored or used for training.{" "}
                <Link href="/privacy#ai-tools" className="underline font-semibold">
                  Details
                </Link>
              </>
            ) : (
              "Everything happens inside your browser. Your files and inputs are never uploaded to a server."
            )}
          </p>
        </section>

        <section className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Frequently asked questions</h2>
          {tool.faqs.map((faq) => (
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
            Related tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((t) => (
              <ToolCard key={t.id} tool={t} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
