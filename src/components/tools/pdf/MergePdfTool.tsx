"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, FileText, Trash2, ArrowUp, ArrowDown, CheckCircle2 } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes, downloadBlob, readFileAsArrayBuffer } from "@/lib/utils";

export function MergePdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesAdded = (newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
    setMergedBlob(null);
    setError(null);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setMergedBlob(null);
  };

  const moveFile = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= files.length) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[targetIdx];
    newFiles[targetIdx] = temp;
    setFiles(newFiles);
    setMergedBlob(null);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }
    setIsProcessing(true);
    setError(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const fileBuffer = await readFileAsArrayBuffer(file);
        const pdf = await PDFDocument.load(fileBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });
      setMergedBlob(blob);
    } catch (err: any) {
      setError("Failed to merge PDF files. Make sure the files are valid PDFs.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <UploadZone
        accept=".pdf"
        multiple={true}
        maxSizeMB={100}
        onFilesSelected={handleFilesAdded}
        label="Drop PDF files to merge here"
        sublabel="Add 2 or more PDF documents. Drag or use arrows to reorder."
      />

      {files.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              Selected Files ({files.length})
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFiles([]);
                setMergedBlob(null);
              }}
              className="text-red-500 hover:text-red-600"
            >
              Clear All
            </Button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {files.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-[#F4F0E6] dark:bg-zinc-800 text-[#9E8A63] dark:text-[#D4C39C] font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <FileText className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0" />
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

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-end">
            <Button
              variant="primary"
              size="lg"
              onClick={handleMerge}
              isLoading={isProcessing}
              disabled={files.length < 2}
            >
              Merge {files.length} PDFs Now
            </Button>
          </div>
        </div>
      )}

      {mergedBlob && (
        <div className="p-6 rounded-2xl bg-[#F4F0E6] dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#EFEBE0] dark:bg-zinc-800 text-[#9E8A63] dark:text-[#D4C39C] mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#141517] dark:text-[#F4F0E6]">
              PDF Files Merged Successfully!
            </h4>
            <p className="text-xs text-[#64676E] dark:text-zinc-400 mt-0.5">
              Merged document size: {formatBytes(mergedBlob.size)} (Processed 100% locally in browser)
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() => downloadBlob(mergedBlob, "merged_document.pdf")}
          >
            <Download className="w-4 h-4 mr-2" /> Download Merged PDF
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
