"use client";

import React, { useState } from "react";
import { Download, FileCheck, CheckCircle2 } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { baseName, downloadFile, formatBytes, readFileAsArrayBuffer } from "@/lib/utils";

interface Output {
  blob: Blob;
  notes: string[];
}

export function WordToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [output, setOutput] = useState<Output | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (!files[0]) return;
    setFile(files[0]);
    setOutput(null);
    setError(null);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setOutput(null);

    try {
      const { convertDocxToPdf } = await import("@/lib/docxToPdf");
      const result = await convertDocxToPdf(await readFileAsArrayBuffer(file), baseName(file.name));
      const notes: string[] = [];
      if (result.rasterizedBlocks > 0) {
        notes.push(
          `${result.rasterizedBlocks} paragraph${result.rasterizedBlocks === 1 ? "" : "s"} in non-Latin scripts were drawn with your device's fonts so every character displays correctly; that text isn't selectable in the PDF.`
        );
      }
      if (result.skippedImages > 0) {
        notes.push(`${result.skippedImages} image${result.skippedImages === 1 ? " was" : "s were"} in a format PDFs can't embed (e.g. EMF/WMF) and skipped.`);
      }
      setOutput({ blob: new Blob([result.bytes as BlobPart], { type: "application/pdf" }), notes });
    } catch (err) {
      console.error(err);
      setError(
        /zip|central directory|end of data/i.test(err instanceof Error ? err.message : "")
          ? "This doesn't look like a valid .docx file. Older .doc files must be saved as .docx first."
          : "This Word file couldn't be converted. It may be damaged or password-protected."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <UploadZone
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple={false}
          maxSizeMB={30}
          onFilesSelected={handleFileSelected}
          label="Drop a Word file (.docx) to convert to PDF"
          sublabel="Keeps headings, bold/italic, lists, tables and images. Converted on your device."
        />
      ) : (
        <div className="bg-white dark:bg-coal border border-line dark:border-line-dark rounded-2xl p-6 shadow-2xs space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300">
                <FileCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 truncate">{file.name}</h3>
                <p className="text-xs text-zinc-500">{formatBytes(file.size)}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFile(null);
                setOutput(null);
              }}
            >
              Change file
            </Button>
          </div>

          {!output && (
            <Button variant="primary" size="lg" className="w-full" onClick={handleConvert} isLoading={isProcessing}>
              {isProcessing ? "Converting…" : "Convert to PDF"}
            </Button>
          )}
        </div>
      )}

      {output && file && (
        <div
          role="status"
          className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">PDF created</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Size: {formatBytes(output.blob.size)}</p>
          </div>
          {output.notes.length > 0 && (
            <ul className="text-[11px] text-muted dark:text-zinc-400 max-w-lg mx-auto space-y-1 text-left list-disc pl-5">
              {output.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          <Button variant="primary" size="lg" onClick={() => downloadFile(output.blob, `${baseName(file.name)}.pdf`)}>
            <Download className="w-4 h-4" aria-hidden="true" /> Download PDF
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
