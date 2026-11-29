/** Starts downloading a tool's code early (on hover/focus) so it's ready when the page opens. */
const LOADERS: Record<string, () => Promise<unknown>> = {
  "translate": () => import("./ai/TranslateTool"),
  "understand": () => import("./ai/UnderstandTool"),
  "merge-pdf": () => import("./pdf/MergePdfTool"),
  "split-pdf": () => import("./pdf/SplitPdfTool"),
  "compress-pdf": () => import("./pdf/CompressPdfTool"),
  "pdf-to-word": () => import("./pdf/PdfToWordTool"),
  "word-to-pdf": () => import("./pdf/WordToPdfTool"),
  "image-to-pdf": () => import("./pdf/ImageToPdfTool"),
  "pdf-to-jpg": () => import("./pdf/PdfToJpgTool"),
  "jpg-to-pdf": () => import("./pdf/JpgToPdfTool"),
  "image-compressor": () => import("./image/ImageCompressorTool"),
  "image-resizer": () => import("./image/ImageResizerTool"),
  "background-remover": () => import("./image/BackgroundRemoverTool"),
  "qr-generator": () => import("./qr/QrGeneratorTool"),
  "qr-scanner": () => import("./qr/QrScannerTool"),
  "word-counter": () => import("./text/WordCounterTool"),
  "text-formatter": () => import("./text/TextFormatterTool"),
  "gst-calculator": () => import("./calculators/GstCalculatorTool"),
  "emi-calculator": () => import("./calculators/EmiCalculatorTool"),
  "percentage-calculator": () => import("./calculators/PercentageCalculatorTool"),
  "age-calculator": () => import("./calculators/AgeCalculatorTool"),
  "unit-converter": () => import("./calculators/UnitConverterTool"),
  "json-formatter": () => import("./developer/JsonFormatterTool"),
  "json-to-csv": () => import("./developer/JsonToCsvTool"),
  "sql-formatter": () => import("./developer/SqlFormatterTool"),
};

const started = new Set<string>();

export function preloadTool(slug: string) {
  if (started.has(slug)) return;
  started.add(slug);
  LOADERS[slug]?.().catch(() => started.delete(slug));
}
