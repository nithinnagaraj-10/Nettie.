"use client";

import React, { useState } from "react";
import { Download, Sliders, CheckCircle2, Image as ImageIcon } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { baseName, downloadFile, formatBytes, loadImage, readFileAsDataURL } from "@/lib/utils";

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<number>(75);
  const [targetFormat, setTargetFormat] = useState<"image/jpeg" | "image/webp" | "image/png">("image/jpeg");
  const [isProcessing, setIsProcessing] = useState(false);
  const [compressedDataUrl, setCompressedDataUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    setFile(selected);
    setCompressedDataUrl(null);
    setError(null);
  };

  const handleCompress = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);

    try {
      const img = await loadImage(await readFileAsDataURL(file));
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Your browser couldn't create a drawing canvas.");

      // JPEG has no transparency: flatten onto white. PNG/WebP keep their alpha channel.
      if (targetFormat === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, targetFormat, quality / 100));
      if (!blob) throw new Error("This browser can't encode that format. Try JPEG.");
      if (targetFormat === "image/webp" && blob.type !== "image/webp") {
        throw new Error("This browser can't create WebP images. Choose JPEG or PNG instead.");
      }

      const resultDataUrl = await readFileAsDataURL(new File([blob], "out", { type: blob.type }));
      setCompressedDataUrl(resultDataUrl);
      setCompressedSize(blob.size);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compress this image.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reductionPercent = file && compressedSize > 0
    ? Math.max(0, Math.round(((file.size - compressedSize) / file.size) * 100))
    : 0;

  return (
    <div className="space-y-6">
      {!file ? (
        <UploadZone
          accept=".jpg,.jpeg,.png,.webp"
          multiple={false}
          maxSizeMB={25}
          onFilesSelected={handleFileSelected}
          label="Drop an image to compress"
          sublabel="Supports JPG, PNG, and WebP. Adjust quality in real-time."
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-ink dark:text-ivory">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  {file.name}
                </h3>
                <p className="text-xs text-zinc-500">Original Size: {formatBytes(file.size)}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFile(null);
                setCompressedDataUrl(null);
              }}
            >
              Change Image
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label htmlFor="imagecompressor-quality-level-1" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Quality Level
                </label>
                <span className="text-xs font-bold text-gold dark:text-gold-soft">
                  {quality}%
                </span>
              </div>
              <input id="imagecompressor-quality-level-1"
                type="range"
                min="10"
                max="100"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-ink dark:accent-gold-soft"
              />
            </div>

            <div>
              <label htmlFor="imagecompressor-output-format-2" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Output Format
              </label>
              <select id="imagecompressor-output-format-2"
                value={targetFormat}
                onChange={(e) => setTargetFormat(e.target.value as typeof targetFormat)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
              >
                <option value="image/jpeg">JPEG (.jpg)</option>
                <option value="image/webp">WebP (.webp)</option>
                <option value="image/png">PNG (.png) — lossless, quality slider has no effect</option>
              </select>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleCompress}
            isLoading={isProcessing}
            className="w-full"
          >
            <Sliders className="w-4 h-4 mr-2" /> Compress Image Now
          </Button>
        </div>
      )}

      {compressedDataUrl && file && (
        <div className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Image compressed
            </h4>
            <div className="flex items-center justify-center gap-4 text-xs mt-2">
              <span className="text-zinc-500 line-through">Original: {formatBytes(file.size)}</span>
              <span className="font-bold text-gold dark:text-gold-soft">
                Compressed: {formatBytes(compressedSize)}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink font-bold">
                -{reductionPercent}%
              </span>
            </div>
            {compressedSize >= file.size && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-2">
                The result isn&apos;t smaller than your original — it&apos;s probably already well compressed. Try a lower quality or JPEG/WebP.
              </p>
            )}
          </div>

          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data:/blob: preview, nothing to optimise */}
            <img
              src={compressedDataUrl}
              alt="Compressed preview"
              className="max-h-56 rounded-xl border border-zinc-200 shadow-md"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              const ext = targetFormat.split("/")[1];
              downloadFile(compressedDataUrl, `${baseName(file.name)}-compressed.${ext}`);
            }}
          >
            <Download className="w-4 h-4 mr-2" /> Download Compressed Image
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
