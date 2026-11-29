"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, FileText, CheckCircle2, Scissors } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes, downloadFile, readFileAsArrayBuffer } from "@/lib/utils";

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rangeInput, setRangeInput] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultBlobs, setResultBlobs] = useState<{ name: string; blob: Blob }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    setFile(selected);
    setResultBlobs([]);
    setError(null);

    try {
      const buffer = await readFileAsArrayBuffer(selected);
      const pdf = await PDFDocument.load(buffer);
      const pages = pdf.getPageCount();
      setPageCount(pages);
      setRangeInput(`1-${pages}`);
    } catch {
      setError("Failed to load PDF file.");
    }
  };

  const parseRange = (input: string, maxPage: number): number[] => {
    const pages = new Set<number>();
    const parts = input.split(",");

    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes("-")) {
        const [start, end] = trimmed.split("-").map((n) => parseInt(n.trim(), 10));
        if (!isNaN(start) && !isNaN(end)) {
          for (let i = Math.max(1, start); i <= Math.min(maxPage, end); i++) {
            pages.add(i);
          }
        }
      } else {
        const p = parseInt(trimmed, 10);
        if (!isNaN(p) && p >= 1 && p <= maxPage) {
          pages.add(p);
        }
      }
    }
    return Array.from(pages).sort((a, b) => a - b);
  };

  const handleSplit = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);

    try {
      const selectedPages = parseRange(rangeInput, pageCount);
      if (selectedPages.length === 0) {
        setError("Invalid page range specified.");
        setIsProcessing(false);
        return;
      }

      const buffer = await readFileAsArrayBuffer(file);
      const srcPdf = await PDFDocument.load(buffer);
      const newPdf = await PDFDocument.create();

      // Convert 1-indexed to 0-indexed page indices
      const pageIndices = selectedPages.map((p) => p - 1);
      const copiedPages = await newPdf.copyPages(srcPdf, pageIndices);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const bytes = await newPdf.save();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      setResultBlobs([
        {
          name: `${file.name.replace(".pdf", "")}_pages_${rangeInput}.pdf`,
          blob,
        },
      ]);
    } catch {
      setError("An error occurred while splitting the PDF.");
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
          maxSizeMB={100}
          onFilesSelected={handleFileSelected}
          label="Drop a PDF file to split here"
          sublabel="Select page ranges or individual pages to extract."
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-ink dark:text-ivory">
                <FileText className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 truncate">{file.name}</p>
                <p className="text-xs text-zinc-500">
                  Total Pages: <span className="font-bold text-gold dark:text-gold-soft">{pageCount}</span> • {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFile(null);
                setResultBlobs([]);
              }}
            >
              Choose Another File
            </Button>
          </div>

          <div className="space-y-4 pt-2">
            <label htmlFor="splitpdf-specify-page-range-e-g-1-3-5-8-1" className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Specify Page Range (e.g. 1-3, 5, 8-10)
            </label>
            <input id="splitpdf-specify-page-range-e-g-1-3-5-8-1"
              type="text"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              placeholder="1-3, 5, 7-10"
              className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-ink dark:focus:ring-ivory"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleSplit}
            isLoading={isProcessing}
          >
            <Scissors className="w-4 h-4 mr-2" /> Split PDF Document Now
          </Button>
        </div>
      )}

      {resultBlobs.length > 0 && (
        <div className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              PDF Split Successfully!
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Extracted <span className="font-bold text-gold dark:text-gold-soft">{resultBlobs.length}</span> individual document parts.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                resultBlobs.forEach((sf) => {
                  downloadFile(sf.blob, sf.name);
                });
              }}
            >
              <Download className="w-4 h-4 mr-2" /> Download Split PDFs
            </Button>
          </div>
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
