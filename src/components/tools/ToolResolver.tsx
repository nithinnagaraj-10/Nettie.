"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

/**
 * Each tool is its own code-split chunk, so opening the Word Counter doesn't download
 * the PDF engine, the Word parser, the SQL formatter, etc. Tools run purely in the
 * browser, so they're rendered client-side only (ssr: false).
 */
function ToolLoading() {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-xs text-zinc-500">
      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Loading tool…
    </div>
  );
}

const TOOLS: Record<string, React.ComponentType> = {
  // AI
  translate: dynamic(() => import("./ai/TranslateTool").then((m) => m.TranslateTool), { ssr: false, loading: ToolLoading }),
  understand: dynamic(() => import("./ai/UnderstandTool").then((m) => m.UnderstandTool), { ssr: false, loading: ToolLoading }),
  // PDF
  "merge-pdf": dynamic(() => import("./pdf/MergePdfTool").then((m) => m.MergePdfTool), { ssr: false, loading: ToolLoading }),
  "split-pdf": dynamic(() => import("./pdf/SplitPdfTool").then((m) => m.SplitPdfTool), { ssr: false, loading: ToolLoading }),
  "compress-pdf": dynamic(() => import("./pdf/CompressPdfTool").then((m) => m.CompressPdfTool), { ssr: false, loading: ToolLoading }),
  "pdf-to-word": dynamic(() => import("./pdf/PdfToWordTool").then((m) => m.PdfToWordTool), { ssr: false, loading: ToolLoading }),
  "word-to-pdf": dynamic(() => import("./pdf/WordToPdfTool").then((m) => m.WordToPdfTool), { ssr: false, loading: ToolLoading }),
  "image-to-pdf": dynamic(() => import("./pdf/ImageToPdfTool").then((m) => m.ImageToPdfTool), { ssr: false, loading: ToolLoading }),
  "pdf-to-jpg": dynamic(() => import("./pdf/PdfToJpgTool").then((m) => m.PdfToJpgTool), { ssr: false, loading: ToolLoading }),
  "jpg-to-pdf": dynamic(() => import("./pdf/JpgToPdfTool").then((m) => m.JpgToPdfTool), { ssr: false, loading: ToolLoading }),
  // Image
  "image-compressor": dynamic(() => import("./image/ImageCompressorTool").then((m) => m.ImageCompressorTool), { ssr: false, loading: ToolLoading }),
  "image-resizer": dynamic(() => import("./image/ImageResizerTool").then((m) => m.ImageResizerTool), { ssr: false, loading: ToolLoading }),
  "background-remover": dynamic(() => import("./image/BackgroundRemoverTool").then((m) => m.BackgroundRemoverTool), { ssr: false, loading: ToolLoading }),
  // QR
  "qr-generator": dynamic(() => import("./qr/QrGeneratorTool").then((m) => m.QrGeneratorTool), { ssr: false, loading: ToolLoading }),
  "qr-scanner": dynamic(() => import("./qr/QrScannerTool").then((m) => m.QrScannerTool), { ssr: false, loading: ToolLoading }),
  // Text
  "word-counter": dynamic(() => import("./text/WordCounterTool").then((m) => m.WordCounterTool), { ssr: false, loading: ToolLoading }),
  "text-formatter": dynamic(() => import("./text/TextFormatterTool").then((m) => m.TextFormatterTool), { ssr: false, loading: ToolLoading }),
  // Calculators
  "gst-calculator": dynamic(() => import("./calculators/GstCalculatorTool").then((m) => m.GstCalculatorTool), { ssr: false, loading: ToolLoading }),
  "emi-calculator": dynamic(() => import("./calculators/EmiCalculatorTool").then((m) => m.EmiCalculatorTool), { ssr: false, loading: ToolLoading }),
  "percentage-calculator": dynamic(
    () => import("./calculators/PercentageCalculatorTool").then((m) => m.PercentageCalculatorTool),
    { ssr: false, loading: ToolLoading }
  ),
  "age-calculator": dynamic(() => import("./calculators/AgeCalculatorTool").then((m) => m.AgeCalculatorTool), { ssr: false, loading: ToolLoading }),
  "unit-converter": dynamic(() => import("./calculators/UnitConverterTool").then((m) => m.UnitConverterTool), { ssr: false, loading: ToolLoading }),
  // Developer
  "json-formatter": dynamic(() => import("./developer/JsonFormatterTool").then((m) => m.JsonFormatterTool), { ssr: false, loading: ToolLoading }),
  "json-to-csv": dynamic(() => import("./developer/JsonToCsvTool").then((m) => m.JsonToCsvTool), { ssr: false, loading: ToolLoading }),
  "sql-formatter": dynamic(() => import("./developer/SqlFormatterTool").then((m) => m.SqlFormatterTool), { ssr: false, loading: ToolLoading }),
};

export const IMPLEMENTED_TOOL_SLUGS = Object.keys(TOOLS);

export function ToolResolver({ slug }: { slug: string }) {
  const Tool = TOOLS[slug];
  if (!Tool) {
    return (
      <div className="p-8 text-center text-zinc-500 bg-zinc-50 dark:bg-zinc-900 rounded-2xl">
        This tool isn&apos;t available yet.
      </div>
    );
  }
  return <Tool />;
}
