"use client";

import React, { useState } from "react";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { Download, FileOutput, CheckCircle2 } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { baseName, formatBytes, downloadFile } from "@/lib/utils";
import { extractPdfText } from "@/lib/pdfUtils";

export function PdfToWordTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [docxBlob, setDocxBlob] = useState<Blob | null>(null);
  const [extractedPagesCount, setExtractedPagesCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [scannedPages, setScannedPages] = useState(0);

  const handleFileSelected = (files: File[]) => {
    if (!files[0]) return;
    setFile(files[0]);
    setDocxBlob(null);
    setError(null);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);

    try {
      // Real PDF text extraction page by page
      const extractedPages = await extractPdfText(file);
      setExtractedPagesCount(extractedPages.length);

      // Body text size = the most common line size; noticeably larger lines become headings.
      const allLines = extractedPages.flatMap((pg) => pg.richLines);
      const sizeCounts = new Map<number, number>();
      for (const l of allLines) {
        const k = Math.round(l.fontSize);
        sizeCounts.set(k, (sizeCounts.get(k) ?? 0) + l.text.length);
      }
      const bodySize = [...sizeCounts.entries()].sort((x, y) => y[1] - x[1])[0]?.[0] ?? 11;

      const paragraphs: Paragraph[] = [];
      let scannedPages = 0;

      extractedPages.forEach((pageObj, pageIdx) => {
        if (pageObj.richLines.length === 0) {
          scannedPages++;
          paragraphs.push(
            new Paragraph({
              pageBreakBefore: pageIdx > 0,
              children: [
                new TextRun({
                  text: `[Page ${pageObj.pageIndex} has no selectable text — it is probably a scanned image.]`,
                  italics: true,
                  color: "9E8A63",
                }),
              ],
            })
          );
          return;
        }

        let buffer: string[] = [];
        let firstOnPage = true;
        const flush = () => {
          if (!buffer.length) return;
          paragraphs.push(
            new Paragraph({
              pageBreakBefore: firstOnPage && pageIdx > 0,
              children: [new TextRun({ text: buffer.join(" "), size: 22 })],
              spacing: { after: 160 },
            })
          );
          buffer = [];
          firstOnPage = false;
        };

        for (const line of pageObj.richLines) {
          const ratio = line.fontSize / bodySize;
          if (ratio >= 1.25 && line.text.length < 160) {
            flush();
            paragraphs.push(
              new Paragraph({
                pageBreakBefore: firstOnPage && pageIdx > 0,
                text: line.text,
                heading: ratio >= 1.7 ? HeadingLevel.HEADING_1 : ratio >= 1.4 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
                spacing: { before: 200, after: 120 },
              })
            );
            firstOnPage = false;
            continue;
          }
          if (line.gapBefore) flush();
          // Re-join words hyphenated across a line break.
          const prev = buffer[buffer.length - 1];
          if (prev && /[a-z]-$/i.test(prev)) buffer[buffer.length - 1] = prev.slice(0, -1) + line.text;
          else buffer.push(line.text);
        }
        flush();
      });
      setScannedPages(scannedPages);

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: paragraphs,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      setDocxBlob(blob);
    } catch (err) {
      setError(
        /password|encrypt/i.test(err instanceof Error ? err.message : "")
          ? "This PDF is password-protected. Remove the password first, then try again."
          : "This PDF couldn't be converted. It may be damaged."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <UploadZone
          accept=".pdf"
          multiple={false}
          maxSizeMB={50}
          onFilesSelected={handleFileSelected}
          label="Drop a PDF file to convert to Word"
          sublabel="Extracts the text, paragraphs and headings into an editable .docx — on your device."
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600">
                <FileOutput className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  {file.name}
                </h3>
                <p className="text-xs text-zinc-500">{formatBytes(file.size)}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setFile(null)}>
              Change File
            </Button>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleConvert}
            isLoading={isProcessing}
            className="w-full"
          >
            Convert PDF to Editable Word (.docx)
          </Button>
        </div>
      )}

      {docxBlob && (
        <div className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Word document ready
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Extracted text from {extractedPagesCount} PDF page(s) • Output size: {formatBytes(docxBlob.size)}
            </p>
            {scannedPages > 0 && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-2">
                {scannedPages} page(s) had no selectable text (scanned images). Those are marked in the document.
              </p>
            )}
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() =>
              downloadFile(docxBlob, `${baseName(file?.name ?? "document")}.docx`)
            }
          >
            <Download className="w-4 h-4 mr-2" /> Download Word Document (.docx)
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 font-medium text-center bg-red-50 dark:bg-red-950/50 p-3 rounded-xl">
          {error}
        </p>
      )}
    </div>
  );
}
