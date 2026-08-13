"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Sparkles, Check, FileText } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProcessingState } from "@/components/ui/ProcessingState";
import { formatBytes, downloadBlob } from "@/lib/utils";
import { getPdfDocument, renderPdfPageToCanvas } from "@/lib/pdfUtils";

type CompressionLevel = "extreme" | "recommended" | "less";

export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<CompressionLevel>("recommended");
  const [isProcessing, setIsProcessing] = useState(false);
  const [compressedFile, setCompressedFile] = useState<{
    name: string;
    blob: Blob;
    oldSize: number;
    newSize: number;
  } | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleCompress = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setProgress(10);

    try {
      const pdfDoc = await getPdfDocument(file);
      const totalPages = pdfDoc.numPages;
      const newPdf = await PDFDocument.create();

      // Configure scale and quality based on compression preset
      const scale = level === "extreme" ? 1.0 : level === "recommended" ? 1.4 : 1.8;
      const quality = level === "extreme" ? 0.45 : level === "recommended" ? 0.65 : 0.82;

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdfDoc.getPage(i);
        const canvas = await renderPdfPageToCanvas(page, scale);
        
        // Export canvas as compressed JPEG data URL
        const jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
        const base64Data = jpegDataUrl.split(",")[1];
        const binaryStr = atob(base64Data);
        const len = binaryStr.length;
        const bytes = new Uint8Array(len);
        for (let j = 0; j < len; j++) {
          bytes[j] = binaryStr.charCodeAt(j);
        }

        const embeddedJpg = await newPdf.embedJpg(bytes.buffer);
        const newPage = newPdf.addPage([canvas.width / scale, canvas.height / scale]);
        
        newPage.drawImage(embeddedJpg, {
          x: 0,
          y: 0,
          width: canvas.width / scale,
          height: canvas.height / scale,
        });

        setProgress(Math.round(10 + (i / totalPages) * 85));
      }

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });

      setProgress(100);
      setCompressedFile({
        name: file.name.replace(/\.pdf$/i, "-compressed.pdf"),
        blob,
        oldSize: file.size,
        newSize: blob.size,
      });
    } catch (err: any) {
      setError("Failed to compress PDF. Please ensure the file is not password protected.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file && !compressedFile && (
        <UploadZone
          accept=".pdf"
          multiple={false}
          maxSizeMB={100}
          onFilesSelected={(files) => {
            setFile(files[0] || null);
            setError(null);
          }}
          label="Drop your PDF here to compress"
          sublabel="Reduces PDF file size while preserving high visual clarity."
        />
      )}

      {file && !compressedFile && !isProcessing && (
        <div className="space-y-6 bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-zinc-200 dark:bg-zinc-700 text-[#141517] dark:text-[#F4F0E6]">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{file.name}</p>
                <p className="text-xs text-zinc-500">{formatBytes(file.size)}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
              Change
            </Button>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Select Compression Level
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: "recommended", title: "Recommended", desc: "Balanced Quality, High Compression (~35-50% smaller)" },
                { id: "extreme", title: "Extreme", desc: "Lower Quality, Max Compression (~60-80% smaller)" },
                { id: "less", title: "Low Compression", desc: "Ultra High Quality, Subtle Compression (~15-25% smaller)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLevel(opt.id as CompressionLevel)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    level === opt.id
                      ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold shadow-2xs"
                      : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  }`}
                >
                  <p className="font-bold text-xs">{opt.title}</p>
                  <p className="text-[11px] opacity-80 mt-1 leading-tight">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <Button variant="primary" size="lg" className="w-full" onClick={handleCompress}>
            <Sparkles className="w-4 h-4 mr-2" /> Compress PDF File Now
          </Button>
        </div>
      )}

      {isProcessing && (
        <ProcessingState
          message="Re-encoding PDF pages & optimizing streams..."
          submessage="Execution running 100% locally in browser memory."
          progress={progress}
        />
      )}

      {compressedFile && (
        <div className="p-6 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] mb-1">
            <Check className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              PDF Compressed Successfully!
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              File size reduced from <span className="font-bold">{formatBytes(compressedFile.oldSize)}</span> to{" "}
              <span className="font-bold text-[#9E8A63] dark:text-[#D4C39C]">{formatBytes(compressedFile.newSize)}</span> (
              <span className="px-2 py-0.5 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold">
                -{Math.max(0, Math.round((1 - compressedFile.newSize / compressedFile.oldSize) * 100))}%
              </span>)
            </p>
          </div>

          <div className="flex justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => downloadBlob(compressedFile.blob, compressedFile.name)}
            >
              <Download className="w-4 h-4 mr-2" /> Download Compressed PDF
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setFile(null);
                setCompressedFile(null);
              }}
            >
              Compress Another PDF
            </Button>
          </div>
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
