"use client";

import React, { useState } from "react";
import { Download, Sparkles, CheckCircle2, ShieldCheck, Image as ImageIcon } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { baseName, downloadFile, formatBytes, loadImage, readFileAsDataURL } from "@/lib/utils";
import { removeBackground } from "@/lib/image/removeBackground";

type BgReplacementMode = "transparent" | "white" | "black" | "custom";

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [tolerance, setTolerance] = useState<number>(45);
  const [bgMode, setBgMode] = useState<BgReplacementMode>("transparent");
  const [customColor, setCustomColor] = useState<string>("#3b82f6");
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultDataUrl, setResultDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (!files[0]) return;
    setFile(files[0]);
    setResultDataUrl(null);
    setError(null);
  };

  const handleRemoveBackground = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setWarning(null);

    try {
      const img = await loadImage(await readFileAsDataURL(file));
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Your browser couldn't create a drawing canvas.");
      ctx.drawImage(img, 0, 0);

      // Let the "processing" state paint before the CPU-heavy loop.
      await new Promise((r) => setTimeout(r, 30));

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const removed = removeBackground(imageData.data, canvas.width, canvas.height, { tolerance });
      ctx.putImageData(imageData, 0, 0);

      if (removed < 0.01) {
        setWarning("Almost nothing was removed. Try raising the sensitivity, or use an image with a plainer background.");
      } else if (removed > 0.95) {
        setWarning("Almost everything was removed. Try lowering the sensitivity.");
      }

      let out = canvas;
      if (bgMode !== "transparent") {
        out = document.createElement("canvas");
        out.width = canvas.width;
        out.height = canvas.height;
        const outCtx = out.getContext("2d");
        if (!outCtx) throw new Error("Your browser couldn't create a drawing canvas.");
        outCtx.fillStyle = bgMode === "white" ? "#ffffff" : bgMode === "black" ? "#000000" : customColor;
        outCtx.fillRect(0, 0, out.width, out.height);
        outCtx.drawImage(canvas, 0, 0);
      }
      setResultDataUrl(out.toDataURL("image/png"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process this image.");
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
          label="Drop an image to remove background"
          sublabel="Extract subjects with clean transparent PNG output. 100% local processing."
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  {file.name}
                </h3>
                <p className="text-xs text-zinc-500">{formatBytes(file.size)}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFile(null);
                setResultDataUrl(null);
              }}
            >
              Change Image
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label htmlFor="bg-tolerance" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Sensitivity
                </label>
                <span className="text-xs font-bold text-gold dark:text-gold-soft">
                  {tolerance}
                </span>
              </div>
              <input
                id="bg-tolerance"
                type="range"
                min="10"
                max="160"
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-ink dark:accent-gold-soft"
              />
            </div>

            <div>
              <label htmlFor="bg-output" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Background output
              </label>
              <div className="flex gap-2">
                <select
                  id="bg-output"
                  value={bgMode}
                  onChange={(e) => setBgMode(e.target.value as BgReplacementMode)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                >
                  <option value="transparent">Transparent PNG</option>
                  <option value="white">Solid White</option>
                  <option value="black">Solid Black</option>
                  <option value="custom">Custom Solid Color</option>
                </select>
                {bgMode === "custom" && (
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    aria-label="Custom background colour"
                    className="w-12 h-10 rounded-xl border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-gold dark:text-gold-soft shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-zinc-800 dark:text-zinc-200">
                Best for plain backgrounds
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                Works great on product shots, logos, signatures and studio photos. The background colour is detected from the image edges and removed on your device — nothing is uploaded. Busy outdoor scenes need an AI tool.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleRemoveBackground}
            isLoading={isProcessing}
            className="w-full"
          >
            <Sparkles className="w-4 h-4 mr-2" /> Remove background
          </Button>
        </div>
      )}

      {resultDataUrl && (
        <div className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Background removed
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Ready for download
            </p>
          </div>

          <div
            className="flex justify-center p-4 rounded-xl border border-zinc-200 shadow-inner"
            style={{
              backgroundImage:
                bgMode === "transparent"
                  ? "radial-gradient(#cbd5e1 1px, transparent 1px), radial-gradient(#cbd5e1 1px, #f8fafc 1px)"
                  : "none",
              backgroundSize: "16px 16px",
              backgroundPosition: "0 0, 8px 8px",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local data:/blob: preview, nothing to optimise */}
            <img
              src={resultDataUrl}
              alt="Image with background removed"
              className="max-h-72 object-contain drop-shadow-lg"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              downloadFile(resultDataUrl, `${baseName(file?.name ?? "image")}-no-bg.png`);
            }}
          >
            <Download className="w-4 h-4 mr-2" /> Download PNG
          </Button>
        </div>
      )}

      {warning && (
        <p role="status" className="text-xs text-amber-700 dark:text-amber-300 font-medium text-center bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl">
          {warning}
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 font-medium text-center bg-red-50 dark:bg-red-950/50 p-3 rounded-xl">
          {error}
        </p>
      )}
    </div>
  );
}
