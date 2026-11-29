"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { Download, FileImage, CheckCircle2, Sparkles, Archive } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { baseName as stripExt, downloadFile, formatBytes } from "@/lib/utils";
import { closePdfDocument, getPdfDocument, renderPdfPageToDataUrl } from "@/lib/pdfUtils";

interface PageImage {
  pageIndex: number;
  dataUrl: string;
  name: string;
}

export function PdfToJpgTool() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [images, setImages] = useState<PageImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [trimMargins, setTrimMargins] = useState(false);

  const handleFileSelected = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    setFile(selected);
    setImages([]);
    setError(null);
    setProgress(0);

    try {
      const pdfDoc = await getPdfDocument(selected);
      setTotalPages(pdfDoc.numPages);
      await closePdfDocument(pdfDoc);
    } catch {
      setError("Failed to load PDF. Please ensure the file is a valid PDF document.");
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setImages([]);
    setProgress(0);

    try {
      const pdfDoc = await getPdfDocument(file);
      const convertedList: PageImage[] = [];
      const name = stripExt(file.name);
      const mime = format === "png" ? "image/png" : "image/jpeg";

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        // Scale 2 ≈ 144 DPI: sharp on screens and fine for printing most documents.
        const dataUrl = await renderPdfPageToDataUrl(page, 2.0, mime, 0.92, trimMargins);
        page.cleanup();
        convertedList.push({
          pageIndex: i,
          dataUrl,
          name: `${name}_page_${String(i).padStart(String(pdfDoc.numPages).length, "0")}.${format}`,
        });
        setProgress(Math.round((i / pdfDoc.numPages) * 100));
      }
      await closePdfDocument(pdfDoc);

      setImages(convertedList);
    } catch {
      setError("Failed to convert PDF pages to images. Ensure the file is not corrupted.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (images.length === 0 || !file) return;
    const zip = new JSZip();
    const folder = zip.folder("pdf_images");

    for (const img of images) {
      const base64Data = img.dataUrl.split(",")[1];
      folder?.file(img.name, base64Data, { base64: true });
    }

    const content = await zip.generateAsync({ type: "blob" });
    downloadFile(content, `${stripExt(file.name)}_images.zip`);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <UploadZone
          accept=".pdf"
          multiple={false}
          maxSizeMB={100}
          onFilesSelected={handleFileSelected}
          label="Drop your PDF here to extract images"
          sublabel="Every page becomes a sharp JPG or PNG image, rendered on your device."
        />
      ) : (
        <div className="bg-white dark:bg-coal border border-line dark:border-line-dark rounded-2xl p-6 shadow-2xs space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
                <FileImage className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  {file.name}
                </h3>
                <p className="text-xs text-zinc-500">
                  Total Pages: <span className="font-bold text-gold dark:text-gold-soft">{totalPages}</span> • {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFile(null);
                setImages([]);
              }}
            >
              Change PDF
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-300">
              Format
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value === "png" ? "png" : "jpg")}
                className="h-9 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
              >
                <option value="jpg">JPG (smaller)</option>
                <option value="png">PNG (lossless)</option>
              </select>
            </label>
            <label className="flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-300">
              <input type="checkbox" checked={trimMargins} onChange={(e) => setTrimMargins(e.target.checked)} />
              Trim white margins
            </label>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleConvert}
            isLoading={isProcessing}
            className="w-full"
          >
            <Sparkles className="w-4 h-4 mr-2" /> Convert {totalPages} {totalPages === 1 ? "page" : "pages"} to {format.toUpperCase()}
          </Button>

          {isProcessing && (
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs text-zinc-500 font-medium">
                <span>Rendering pages…</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-ink dark:bg-ivory transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-ink dark:bg-ivory text-white dark:text-ink">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {images.length} {images.length === 1 ? "image" : "images"} ready
                  </h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Cropped white margins automatically. Ready for high-res download.
                  </p>
                </div>
              </div>

              <Button variant="primary" size="lg" onClick={handleDownloadZip}>
                <Archive className="w-4 h-4 mr-2" /> Download All as ZIP Archive
              </Button>
            </div>
          </div>

          {/* Grid of Page Preview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img) => (
              <div
                key={img.pageIndex}
                className="bg-white dark:bg-coal border border-line dark:border-line-dark rounded-2xl p-4 shadow-2xs space-y-3 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-ivory dark:bg-zinc-800 text-ink dark:text-ivory font-bold text-xs">
                    Page {img.pageIndex}
                  </span>
                  <span className="text-[10px] font-semibold text-zinc-400">
                    JPG
                  </span>
                </div>

                <div className="rounded-xl overflow-hidden flex items-center justify-center p-1 bg-zinc-100 dark:bg-zinc-900">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local data:/blob: preview, nothing to optimise */}
                  <img
                    src={img.dataUrl}
                    alt={`Page ${img.pageIndex}`}
                    className="max-h-56 object-contain rounded-lg shadow-sm"
                  />
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    downloadFile(img.dataUrl, img.name);
                  }}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-1.5" /> Download Page {img.pageIndex}
                </Button>
              </div>
            ))}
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
