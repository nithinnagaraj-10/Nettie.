"use client";

import React, { useState } from "react";
import { Download, Maximize, Lock, Unlock, CheckCircle2, Image as ImageIcon } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { downloadFile, loadImage, readFileAsDataURL } from "@/lib/utils";

export function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [origDimensions, setOrigDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [isProcessing, setIsProcessing] = useState(false);
  const [resizedDataUrl, setResizedDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    setFile(selected);
    setResizedDataUrl(null);
    setError(null);

    try {
      const img = await loadImage(await readFileAsDataURL(selected));
      setOrigDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      setTargetWidth(img.naturalWidth);
      setTargetHeight(img.naturalHeight);
    } catch (err) {
      setError(err instanceof Error ? err.message : "This image couldn't be read.");
    }
  };

  const handleWidthChange = (val: number) => {
    setTargetWidth(val);
    if (lockAspect && origDimensions.width > 0) {
      const ratio = origDimensions.height / origDimensions.width;
      setTargetHeight(Math.round(val * ratio));
    }
  };

  const handleHeightChange = (val: number) => {
    setTargetHeight(val);
    if (lockAspect && origDimensions.height > 0) {
      const ratio = origDimensions.width / origDimensions.height;
      setTargetWidth(Math.round(val * ratio));
    }
  };

  const applyPreset = (w: number, h: number) => {
    setTargetWidth(w);
    setTargetHeight(h);
  };

  const handleResize = async () => {
    if (!file || targetWidth <= 0 || targetHeight <= 0) return;
    if (targetWidth > 16384 || targetHeight > 16384 || targetWidth * targetHeight > 268_000_000) {
      setError("That size is larger than browsers can create. Keep each side under 16,384 px.");
      return;
    }
    setIsProcessing(true);
    setError(null);

    try {
      const img = await loadImage(await readFileAsDataURL(file));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context failed");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      const result = canvas.toDataURL(format, 0.95);
      setResizedDataUrl(result);
    } catch {
      setError("Failed to resize image.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <UploadZone
          accept=".jpg,.jpeg,.png,.webp"
          multiple={false}
          maxSizeMB={25}
          onFilesSelected={handleFileSelected}
          label="Drop an image to resize"
          sublabel="Change pixel dimensions or choose popular presets."
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  {file.name}
                </h3>
                <p className="text-xs text-zinc-500">
                  Original: {origDimensions.width} x {origDimensions.height} px
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFile(null);
                setResizedDataUrl(null);
              }}
            >
              Change Image
            </Button>
          </div>

          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              Popular Presets
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "HD (1280x720)", w: 1280, h: 720 },
                { label: "Full HD (1920x1080)", w: 1920, h: 1080 },
                { label: "Instagram Square (1080x1080)", w: 1080, h: 1080 },
                { label: "Avatar (512x512)", w: 512, h: 512 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.w, preset.h)}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 hover:border-ink hover:bg-ivory/40 dark:hover:bg-zinc-800/60 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="imageresizer-width-px-1" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Width (px)
              </label>
              <input id="imageresizer-width-px-1"
                type="number"
                value={targetWidth}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono"
              />
            </div>

            <div className="flex items-center justify-center pb-2">
              <button
                type="button"
                onClick={() => setLockAspect(!lockAspect)}
                className={`p-2 rounded-xl border transition-colors ${
                  lockAspect
                    ? "bg-ivory text-ink dark:bg-zinc-800 dark:text-ivory border-ink dark:border-zinc-600"
                    : "bg-zinc-100 text-zinc-400 border-zinc-200 dark:bg-zinc-800"
                }`}
                title="Toggle Aspect Ratio Lock"
              >
                {lockAspect ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </button>
            </div>

            <div>
              <label htmlFor="imageresizer-height-px-2" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Height (px)
              </label>
              <input id="imageresizer-height-px-2"
                type="number"
                value={targetHeight}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="imageresizer-export-format-3" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Export Format
            </label>
            <select id="imageresizer-export-format-3"
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
            >
              <option value="image/png">PNG (.png)</option>
              <option value="image/jpeg">JPEG (.jpg)</option>
              <option value="image/webp">WebP (.webp)</option>
            </select>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleResize}
            isLoading={isProcessing}
            className="w-full"
          >
            <Maximize className="w-4 h-4 mr-2" /> Resize Image Now
          </Button>
        </div>
      )}

      {resizedDataUrl && (
        <div className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Image Resized to {targetWidth} x {targetHeight} px!
            </h4>
          </div>

          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data:/blob: preview, nothing to optimise */}
            <img
              src={resizedDataUrl}
              alt="Resized preview"
              className="max-h-56 rounded-xl border border-zinc-200 shadow-md object-contain"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              const ext = format.split("/")[1];
              downloadFile(resizedDataUrl, `resized_${targetWidth}x${targetHeight}.${ext}`);
            }}
          >
            <Download className="w-4 h-4 mr-2" /> Download Resized Image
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
