import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getToolBySlug, TOOLS_REGISTRY, CATEGORY_MAP } from "@/lib/tools-registry";
import { PrivacyBadge } from "@/components/ui/PrivacyBadge";
import { ToolResolver } from "@/components/tools/ToolResolver";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const tool = getToolBySlug(resolvedParams.slug);
  if (!tool) return {};

  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription,
    },
  };
}

export async function generateStaticParams() {
  return TOOLS_REGISTRY.map((t) => ({ slug: t.slug }));
}

export default async function ToolWorkspacePage({ params }: PageProps) {
  const resolvedParams = await params;
  const tool = getToolBySlug(resolvedParams.slug);

  if (!tool) {
    notFound();
  }

  const categoryInfo = CATEGORY_MAP[tool.category];

  // Schema.org FAQ JsonLD
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      {/* FAQ Json-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* 1. Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/tools?cat=${tool.category}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
          {categoryInfo.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{tool.name}</span>
      </nav>

      {/* 2. Header & 3. One-line Description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
              {tool.name}
            </h1>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
            {tool.description}
          </p>
        </div>

        {/* 5. Contextual Privacy Indicator Badge */}
        <div>
          <PrivacyBadge mode={tool.processingMode} label={tool.privacyModeLabel} />
        </div>
      </div>

      {/* 4. Tool Workspace Area (Appears BEFORE explanatory text) */}
      <section className="bg-zinc-50/50 dark:bg-zinc-950/40 p-4 sm:p-8 rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
        <ToolResolver slug={tool.slug} />
      </section>

      {/* Explanatory & How-To Info */}
      <section className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          How to use {tool.name}
        </h2>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          NETTIE. runs this operation entirely inside your browser using client-side WebAssembly, Canvas APIs, and Web Workers. No temporary files or contents are transmitted over external networks. Simply select your input, customize settings, and instant output will be generated locally.
        </p>
      </section>
    </div>
  );
}

