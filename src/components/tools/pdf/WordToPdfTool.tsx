"use client";

import React, { useState } from "react";
import mammoth from "mammoth";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, FileCheck, CheckCircle2 } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes, downloadBlob, readFileAsArrayBuffer } from "@/lib/utils";

export function WordToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (!files[0]) return;
    setFile(files[0]);
    setPdfBlob(null);
    setError(null);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);

    try {
      const arrayBuffer = await readFileAsArrayBuffer(file);
      const result = await mammoth.extractRawText({ arrayBuffer });
      const rawText = result.value || "Document content converted from Word file.";

      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const titleFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const lines = rawText.split("\n").filter((l) => l.trim().length > 0);

      const pageMargin = 50;
      const pageWidth = 595.28; // A4
      const pageHeight = 841.89;
      const contentWidth = pageWidth - pageMargin * 2;
      const fontSize = 11;
      const lineHeight = 16;

      let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      let currentY = pageHeight - pageMargin;

      // Draw document title header
      currentPage.drawText(file.name.replace(/\.docx$/i, ""), {
        x: pageMargin,
        y: currentY,
        size: 18,
        font: titleFont,
        color: rgb(0.08, 0.08, 0.09),
      });
      currentY -= 35;

      for (const line of lines) {
        // Simple word wrap calculation
        const words = line.split(" ");
        let currentLineText = "";

        for (const word of words) {
          const testText = currentLineText ? `${currentLineText} ${word}` : word;
          const textWidth = font.widthOfTextAtSize(testText, fontSize);

          if (textWidth > contentWidth && currentLineText) {
            if (currentY < pageMargin + 20) {
              currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
              currentY = pageHeight - pageMargin;
            }

            currentPage.drawText(currentLineText, {
              x: pageMargin,
              y: currentY,
              size: fontSize,
              font,
              color: rgb(0.15, 0.15, 0.18),
            });
            currentY -= lineHeight;
            currentLineText = word;
          } else {
            currentLineText = testText;
          }
        }

        if (currentLineText) {
          if (currentY < pageMargin + 20) {
            currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
            currentY = pageHeight - pageMargin;
          }

          currentPage.drawText(currentLineText, {
            x: pageMargin,
            y: currentY,
            size: fontSize,
            font,
            color: rgb(0.15, 0.15, 0.18),
          });
          currentY -= lineHeight + 6;
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });
      setPdfBlob(blob);
    } catch (err: any) {
      setError("Failed to convert Word file to PDF. Please ensure file is valid .docx.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <UploadZone
          accept=".docx"
          multiple={false}
          maxSizeMB={30}
          onFilesSelected={handleFileSelected}
          label="Drop a Word file (.docx) to convert to PDF"
          sublabel="Convert Word documents directly inside your browser."
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600">
                <FileCheck className="w-6 h-6" />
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
            Convert Word to PDF Now
          </Button>
        </div>
      )}

      {pdfBlob && (
        <div className="p-6 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              PDF Document Created!
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Output size: {formatBytes(pdfBlob.size)} (Processed 100% locally)
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() =>
              downloadBlob(pdfBlob, `${file?.name.replace(/\.docx$/i, "")}.pdf`)
            }
          >
            <Download className="w-4 h-4 mr-2" /> Download PDF File
          </Button>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-500 font-medium text-center bg-red-50 dark:bg-red-950/50 p-3 rounded-xl">
          {error}
        </p>
      )}
    </div>
  );
}
