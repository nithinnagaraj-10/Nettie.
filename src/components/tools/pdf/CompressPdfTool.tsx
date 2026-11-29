"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Sparkles, Check, FileText, Info } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProcessingState } from "@/components/ui/ProcessingState";
import { baseName, downloadFile, formatBytes } from "@/lib/utils";
import { closePdfDocument, getPdfDocument, renderPdfPageToCanvas } from "@/lib/pdfUtils";

type CompressionLevel = "lossless" | "strong" | "maximum";

const LEVELS: { id: CompressionLevel; title: string; desc: string }[] = [
  {
    id: "lossless",
    title: "Lossless (recommended)",
    desc: "Keeps text selectable and searchable. Optimises the file's structure. Best for text documents.",
  },
  {
    id: "strong",
    title: "Strong",
    desc: "Turns pages into ~110 DPI images. Much smaller for scans and photo-heavy PDFs. Text becomes non-selectable.",
  },
  {
    id: "maximum",
    title: "Maximum",
    desc: "~80 DPI images at lower quality. Smallest file, visibly softer. Text becomes non-selectable.",
  },
];

const RASTER_SETTINGS: Record<Exclude<CompressionLevel, "lossless">, { scale: number; quality: number }> = {
  strong: { scale: 1.5, quality: 0.68 },
  maximum: { scale: 1.1, quality: 0.5 },
};

interface Result {
  name: string;
  blob: Blob;
  oldSize: number;
  newSize: number;
  level: CompressionLevel;
  keptOriginal: boolean;
}

function canvasToJpegBytes(canvas: HTMLCanvasElement, quality: number): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? blob.arrayBuffer().then(resolve, reject) : reject(new Error("JPEG encoding failed"))),
      "image/jpeg",
      quality
    );
  });
}

async function compressLossless(file: File): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  return doc.save({ useObjectStreams: true, addDefaultPage: false });
}

async function compressRaster(
  file: File,
  level: Exclude<CompressionLevel, "lossless">,
  onProgress: (fraction: number) => void
): Promise<Uint8Array> {
  const { scale, quality } = RASTER_SETTINGS[level];
  const source = await getPdfDocument(file);
  const out = await PDFDocument.create();
  try {
    for (let i = 1; i <= source.numPages; i++) {
      const page = await source.getPage(i);
      const { width, height } = page.getViewport({ scale: 1 });
      const canvas = await renderPdfPageToCanvas(page, scale);
      const jpg = await out.embedJpg(await canvasToJpegBytes(canvas, quality));
      // Free the bitmap right away; large documents otherwise exhaust memory on phones.
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
      out.addPage([width, height]).drawImage(jpg, { x: 0, y: 0, width, height });
      onProgress(i / source.numPages);
    }
  } finally {
    await closePdfDocument(source);
  }
  return out.save({ useObjectStreams: true });
}

export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<CompressionLevel>("lossless");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleCompress = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setProgress(5);

    try {
      const bytes =
        level === "lossless"
          ? await compressLossless(file)
          : await compressRaster(file, level, (f) => setProgress(Math.round(5 + f * 90)));

      // Never hand back a bigger file than the one we were given.
      const keptOriginal = bytes.byteLength >= file.size;
      const blob = keptOriginal ? file : new Blob([bytes as BlobPart], { type: "application/pdf" });

      setProgress(100);
      setResult({
        name: `${baseName(file.name)}-compressed.pdf`,
        blob,
        oldSize: file.size,
        newSize: blob.size,
        level,
        keptOriginal,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      setError(
        /encrypt|password/i.test(message)
          ? "This PDF is password-protected. Remove the password first, then try again."
          : "This PDF couldn't be compressed. It may be damaged or use features we can't read."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError(null);
  };

  const savedPercent = result ? Math.max(0, Math.round((1 - result.newSize / result.oldSize) * 100)) : 0;

  return (
    <div className="space-y-6">
      {!file && !result && (
        <UploadZone
          accept=".pdf,application/pdf"
          multiple={false}
          maxSizeMB={100}
          onFilesSelected={(files) => {
            setFile(files[0] || null);
            setError(null);
          }}
          label="Drop your PDF here to compress"
          sublabel="Processed on your device — the file is never uploaded."
        />
      )}

      {file && !result && !isProcessing && (
        <div className="space-y-6 bg-white dark:bg-coal border border-line dark:border-line-dark rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-3 rounded-xl bg-zinc-200 dark:bg-zinc-700 text-ink dark:text-ivory">
                <FileText className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 truncate">{file.name}</p>
                <p className="text-xs text-zinc-500">{formatBytes(file.size)}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
              Change
            </Button>
          </div>

          <fieldset className="space-y-3">
            <legend className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-3">
              Compression level
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {LEVELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={level === opt.id}
                  onClick={() => setLevel(opt.id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    level === opt.id
                      ? "border-ink dark:border-ivory bg-ink dark:bg-ivory text-white dark:text-ink font-bold shadow-2xs"
                      : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  }`}
                >
                  <p className="font-bold text-xs">{opt.title}</p>
                  <p className="text-[11px] opacity-80 mt-1 leading-snug font-normal">{opt.desc}</p>
                </button>
              ))}
            </div>
          </fieldset>

          <Button variant="primary" size="lg" className="w-full" onClick={handleCompress}>
            <Sparkles className="w-4 h-4" aria-hidden="true" /> Compress PDF
          </Button>
        </div>
      )}

      {isProcessing && (
        <ProcessingState
          message={level === "lossless" ? "Optimising PDF structure…" : "Re-encoding pages…"}
          submessage="Running on your device. Large files can take a moment."
          progress={progress}
        />
      )}

      {result && (
        <div
          role="status"
          className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            {result.keptOriginal ? <Info className="w-6 h-6" aria-hidden="true" /> : <Check className="w-6 h-6" aria-hidden="true" />}
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              {result.keptOriginal ? "This PDF is already well optimised" : "PDF compressed"}
            </h3>
            {result.keptOriginal ? (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                This level couldn&apos;t make it smaller, so we kept your original ({formatBytes(result.oldSize)}).
                {result.level === "lossless" && " Try “Strong” if the PDF contains scans or photos."}
              </p>
            ) : (
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {formatBytes(result.oldSize)} → <span className="font-bold text-gold dark:text-gold-soft">{formatBytes(result.newSize)}</span>{" "}
                <span className="px-2 py-0.5 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink font-bold">-{savedPercent}%</span>
              </p>
            )}
            {!result.keptOriginal && result.level !== "lossless" && (
              <p className="text-[11px] text-muted dark:text-zinc-400">Pages were converted to images, so text is no longer selectable.</p>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {!result.keptOriginal && (
              <Button variant="primary" size="lg" onClick={() => downloadFile(result.blob, result.name)}>
                <Download className="w-4 h-4" aria-hidden="true" /> Download compressed PDF
              </Button>
            )}
            {result.keptOriginal && result.level !== "maximum" && file && (
              <Button
                variant="primary"
                size="lg"
                onClick={() => {
                  setResult(null);
                  setLevel(result.level === "lossless" ? "strong" : "maximum");
                }}
              >
                Try a stronger level
              </Button>
            )}
            <Button variant="outline" size="lg" onClick={reset}>
              Compress another PDF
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
