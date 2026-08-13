"use client";

import React from "react";
// PDF Tools
import { MergePdfTool } from "./pdf/MergePdfTool";
import { SplitPdfTool } from "./pdf/SplitPdfTool";
import { CompressPdfTool } from "./pdf/CompressPdfTool";
import { PdfToWordTool } from "./pdf/PdfToWordTool";
import { WordToPdfTool } from "./pdf/WordToPdfTool";
import { ImageToPdfTool } from "./pdf/ImageToPdfTool";
import { PdfToJpgTool } from "./pdf/PdfToJpgTool";
import { JpgToPdfTool } from "./pdf/JpgToPdfTool";

// Image Tools
import { ImageCompressorTool } from "./image/ImageCompressorTool";
import { ImageResizerTool } from "./image/ImageResizerTool";
import { BackgroundRemoverTool } from "./image/BackgroundRemoverTool";

// QR Tools
import { QrGeneratorTool } from "./qr/QrGeneratorTool";
import { QrScannerTool } from "./qr/QrScannerTool";

// Text Tools
import { WordCounterTool } from "./text/WordCounterTool";
import { TextFormatterTool } from "./text/TextFormatterTool";

// Calculators
import { GstCalculatorTool } from "./calculators/GstCalculatorTool";
import { EmiCalculatorTool } from "./calculators/EmiCalculatorTool";
import { PercentageCalculatorTool } from "./calculators/PercentageCalculatorTool";
import { AgeCalculatorTool } from "./calculators/AgeCalculatorTool";
import { UnitConverterTool } from "./calculators/UnitConverterTool";

// Developer Tools
import { JsonFormatterTool } from "./developer/JsonFormatterTool";
import { JsonToCsvTool } from "./developer/JsonToCsvTool";
import { SqlFormatterTool } from "./developer/SqlFormatterTool";

interface ToolResolverProps {
  slug: string;
}

export function ToolResolver({ slug }: ToolResolverProps) {
  switch (slug) {
    // PDF
    case "merge-pdf":
      return <MergePdfTool />;
    case "split-pdf":
      return <SplitPdfTool />;
    case "compress-pdf":
      return <CompressPdfTool />;
    case "pdf-to-word":
      return <PdfToWordTool />;
    case "word-to-pdf":
      return <WordToPdfTool />;
    case "image-to-pdf":
      return <ImageToPdfTool />;
    case "pdf-to-jpg":
      return <PdfToJpgTool />;
    case "jpg-to-pdf":
      return <JpgToPdfTool />;

    // Image
    case "image-compressor":
      return <ImageCompressorTool />;
    case "image-resizer":
      return <ImageResizerTool />;
    case "background-remover":
      return <BackgroundRemoverTool />;

    // QR
    case "qr-generator":
      return <QrGeneratorTool />;
    case "qr-scanner":
      return <QrScannerTool />;

    // Text
    case "word-counter":
      return <WordCounterTool />;
    case "text-formatter":
      return <TextFormatterTool />;

    // Calculators
    case "gst-calculator":
      return <GstCalculatorTool />;
    case "emi-calculator":
      return <EmiCalculatorTool />;
    case "percentage-calculator":
      return <PercentageCalculatorTool />;
    case "age-calculator":
      return <AgeCalculatorTool />;
    case "unit-converter":
      return <UnitConverterTool />;

    // Developer
    case "json-formatter":
      return <JsonFormatterTool />;
    case "json-to-csv":
      return <JsonToCsvTool />;
    case "sql-formatter":
      return <SqlFormatterTool />;

    default:
      return (
        <div className="p-8 text-center text-zinc-500 bg-zinc-50 dark:bg-zinc-900 rounded-2xl">
          Tool workspace component under active deployment.
        </div>
      );
  }
}
