"use client";

import React, { useState } from "react";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { Download, FileOutput, CheckCircle2 } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes, downloadBlob } from "@/lib/utils";
import { extractPdfText } from "@/lib/pdfUtils";

export function PdfToWordTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [docxBlob, setDocxBlob] = useState<Blob | null>(null);
  const [extractedPagesCount, setExtractedPagesCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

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

      const paragraphs: Paragraph[] = [];

      // Document Title Header
      paragraphs.push(
        new Paragraph({
          text: file.name.replace(/\.pdf$/i, ""),
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 200 },
        })
      );

      for (const pageObj of extractedPages) {
        if (extractedPages.length > 1) {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `--- Page ${pageObj.pageIndex} ---`,
                  bold: true,
                  color: "64676E",
                  size: 20,
                }),
              ],
              spacing: { before: 240, after: 120 },
            })
          );
        }

        if (pageObj.lines.length === 0) {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: "[Scanned page / image content detected]",
                  italics: true,
                  color: "9E8A63",
                  size: 20,
                }),
              ],
            })
          );
        } else {
          for (const line of pageObj.lines) {
            paragraphs.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: line,
                    size: 22,
                  }),
                ],
                spacing: { after: 80 },
              })
            );
          }
        }
      }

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
    } catch (err: any) {
      setError("Failed to convert PDF to Word. Ensure the file is not password protected.");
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
          sublabel="Convert PDF documents into editable Microsoft Word (.docx) files."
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
        <div className="p-6 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Editable Word Document Ready!
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Extracted text from {extractedPagesCount} PDF page(s) • Output size: {formatBytes(docxBlob.size)}
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() =>
              downloadBlob(docxBlob, `${file?.name.replace(/\.pdf$/i, "")}.docx`)
            }
          >
            <Download className="w-4 h-4 mr-2" /> Download Word Document (.docx)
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
