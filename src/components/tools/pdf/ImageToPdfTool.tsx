"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Images, Trash2, ArrowUp, ArrowDown, CheckCircle2, Sparkles } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes, downloadBlob } from "@/lib/utils";
import { normalizeImageForPdf } from "@/lib/pdfUtils";

export function ImageToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesAdded = (newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
    setPdfBlob(null);
    setError(null);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPdfBlob(null);
  };

  const moveFile = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= files.length) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[targetIdx];
    newFiles[targetIdx] = temp;
    setFiles(newFiles);
    setPdfBlob(null);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setError(null);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const file of files) {
        // Automatic high-precision image normalization (0 borders, 100% full-bleed fit)
        const normalized = await normalizeImageForPdf(file);
        
        let embeddedImage;
        if (normalized.isPng) {
          embeddedImage = await pdfDoc.embedPng(normalized.data);
        } else {
          embeddedImage = await pdfDoc.embedJpg(normalized.data);
        }

        // Auto-detect exact image dimensions & orientation — 0 margins, zero borders!
        const page = pdfDoc.addPage([normalized.width, normalized.height]);
        page.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: normalized.width,
          height: normalized.height,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });
      setPdfBlob(blob);
    } catch (err: any) {
      setError("Failed to convert images to PDF. Ensure files are valid images.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <UploadZone
        accept=".png,.jpg,.jpeg,.webp,.gif,.bmp"
        multiple={true}
        maxSizeMB={50}
        onFilesSelected={handleFilesAdded}
        label="Drop images to convert to PDF"
        sublabel="Automatically auto-fits images with 0 borders and optimal aspect ratio."
      />

      {files.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              Selected Images ({files.length})
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFiles([]);
                setPdfBlob(null);
              }}
              className="text-red-500 hover:text-red-600"
            >
              Clear All
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
            {files.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-[#F4F0E6] dark:bg-zinc-800 text-[#141517] dark:text-[#F4F0E6] font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <Images className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-zinc-500">{formatBytes(file.size)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => moveFile(idx, "up")}
                    disabled={idx === 0}
                    className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveFile(idx, "down")}
                    disabled={idx === files.length - 1}
                    className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeFile(idx)}
                    className="p-1 text-red-400 hover:text-red-600 ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleConvert}
            isLoading={isProcessing}
            className="w-full"
          >
            <Sparkles className="w-4 h-4 mr-2" /> Convert {files.length} Images to PDF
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
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              Borderless & auto-fitted • PDF size: {formatBytes(pdfBlob.size)}
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() => downloadBlob(pdfBlob, "images_converted.pdf")}
          >
            <Download className="w-4 h-4 mr-2" /> Download PDF Document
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
