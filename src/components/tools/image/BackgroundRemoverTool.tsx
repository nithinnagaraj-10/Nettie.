"use client";

import React, { useState } from "react";
import { Download, Sparkles, CheckCircle2, ShieldCheck, Image as ImageIcon, Sliders } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes, readFileAsDataURL } from "@/lib/utils";

type BgReplacementMode = "transparent" | "white" | "black" | "custom";

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [tolerance, setTolerance] = useState<number>(45);
  const [bgMode, setBgMode] = useState<BgReplacementMode>("transparent");
  const [customColor, setCustomColor] = useState<string>("#3b82f6");
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultDataUrl, setResultDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

    try {
      const dataUrl = await readFileAsDataURL(file);
      const img = new Image();
      img.src = dataUrl;
      await new Promise((resolve) => (img.onload = resolve));

      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas failure");

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Sample multi-corner background colors (top-left, top-right, bottom-left)
      const samples = [
        [data[0], data[1], data[2]],
        [data[(canvas.width - 1) * 4], data[(canvas.width - 1) * 4 + 1], data[(canvas.width - 1) * 4 + 2]],
        [data[(canvas.height - 1) * canvas.width * 4], data[(canvas.height - 1) * canvas.width * 4 + 1], data[(canvas.height - 1) * canvas.width * 4 + 2]],
      ];

      const smoothBand = 30;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Find minimum distance to any corner background sample
        let minDist = Infinity;
        for (const [sR, sG, sB] of samples) {
          const dist = Math.sqrt(
            Math.pow(r - sR, 2) + Math.pow(g - sG, 2) + Math.pow(b - sB, 2)
          );
          if (dist < minDist) minDist = dist;
        }

        if (minDist < tolerance) {
          data[i + 3] = 0; // set fully transparent
        } else if (minDist < tolerance + smoothBand) {
          data[i + 3] = Math.round(((minDist - tolerance) / smoothBand) * 255); // smooth alpha edge
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Apply background color replacement if requested
      if (bgMode !== "transparent") {
        const outCanvas = document.createElement("canvas");
        outCanvas.width = canvas.width;
        outCanvas.height = canvas.height;
        const outCtx = outCanvas.getContext("2d");
        if (outCtx) {
          outCtx.fillStyle =
            bgMode === "white"
              ? "#ffffff"
              : bgMode === "black"
              ? "#000000"
              : customColor;
          outCtx.fillRect(0, 0, outCanvas.width, outCanvas.height);
          outCtx.drawImage(canvas, 0, 0);
          setResultDataUrl(outCanvas.toDataURL("image/png"));
          setIsProcessing(false);
          return;
        }
      }

      const transparentDataUrl = canvas.toDataURL("image/png");
      setResultDataUrl(transparentDataUrl);
    } catch (err: any) {
      setError("Failed to process background removal for image.");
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
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Cutout Sensitivity Tolerance
                </label>
                <span className="text-xs font-bold text-[#9E8A63] dark:text-[#D4C39C]">
                  {tolerance}
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="120"
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#141517] dark:accent-[#D4C39C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Background Output
              </label>
              <div className="flex gap-2">
                <select
                  value={bgMode}
                  onChange={(e) => setBgMode(e.target.value as any)}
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
                    className="w-12 h-10 rounded-xl border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-zinc-800 dark:text-zinc-200">
                100% Local Canvas & Multi-Corner Matting
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                Processed locally inside your browser memory. Photos are never uploaded to any external server.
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
            <Sparkles className="w-4 h-4 mr-2" /> Remove Background Now
          </Button>
        </div>
      )}

      {resultDataUrl && (
        <div className="p-6 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] mb-1">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Background Removal Complete!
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
            <img
              src={resultDataUrl}
              alt="Processed result"
              className="max-h-60 object-contain drop-shadow-lg"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              const a = document.createElement("a");
              a.href = resultDataUrl;
              a.download = `removed_bg_${file?.name.split(".")[0]}.png`;
              a.click();
            }}
          >
            <Download className="w-4 h-4 mr-2" /> Download Image Result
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
