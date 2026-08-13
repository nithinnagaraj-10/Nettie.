"use client";

import React, { useState, useRef } from "react";
import jsQR from "jsqr";
import { Camera, UploadCloud, Copy, Check, ExternalLink, QrCode } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { readFileAsDataURL } from "@/lib/utils";

export function QrScannerTool() {
  const [activeMode, setActiveMode] = useState<"upload" | "camera">("upload");
  const [decodedData, setDecodedData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Camera state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const animationFrameRef = useRef<number | null>(null);

  const processImageFile = async (files: File[]) => {
    if (!files[0]) return;
    setDecodedData(null);
    setError(null);

    try {
      const dataUrl = await readFileAsDataURL(files[0]);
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
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        setDecodedData(code.data);
      } else {
        setError("No valid QR code detected in the uploaded image.");
      }
    } catch (err) {
      setError("Failed to process QR image.");
    }
  };

  const startCamera = async () => {
    setError(null);
    setDecodedData(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsScanning(true);
        requestAnimationFrame(tickScan);
      }
    } catch (err) {
      setError("Camera access was denied or is not supported by your browser.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const tickScan = () => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code) {
          setDecodedData(code.data);
          stopCamera();
          return;
        }
      }
    }
    animationFrameRef.current = requestAnimationFrame(tickScan);
  };

  const copyToClipboard = () => {
    if (decodedData) {
      navigator.clipboard.writeText(decodedData);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setActiveMode("upload");
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
            activeMode === "upload"
              ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold"
              : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
          }`}
        >
          <UploadCloud className="w-4 h-4 inline mr-1.5" /> Upload Image File
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveMode("camera");
            startCamera();
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
            activeMode === "camera"
              ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold"
              : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
          }`}
        >
          <Camera className="w-4 h-4 inline mr-1.5" /> Scan via Device Camera
        </button>
      </div>

      {activeMode === "upload" ? (
        <UploadZone
          accept=".jpg,.jpeg,.png,.webp"
          multiple={false}
          maxSizeMB={15}
          onFilesSelected={processImageFile}
          label="Drop an image containing a QR code"
          sublabel="Decodes QR data 100% locally in your browser memory."
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl shadow-2xs text-center space-y-4">
          <div className="relative w-full max-w-sm aspect-square rounded-2xl overflow-hidden bg-black flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" />
            {isScanning && (
              <div className="absolute inset-0 border-2 border-[#9E8A63] dark:border-[#D4C39C] animate-pulse pointer-events-none rounded-2xl" />
            )}
          </div>
          <p className="text-xs text-zinc-500">
            {isScanning ? "Point camera at a QR code..." : "Camera inactive"}
          </p>
          {isScanning && (
            <Button variant="outline" size="sm" onClick={stopCamera}>
              Stop Camera
            </Button>
          )}
        </div>
      )}

      {decodedData && (
        <div className="p-6 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] mb-1">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              QR Code Successfully Decoded!
            </h4>
            <div className="mt-3 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-800 dark:text-zinc-200 break-all select-all">
              {decodedData}
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <Button variant="primary" size="md" onClick={copyToClipboard}>
              {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? "Copied" : "Copy Content"}
            </Button>

            {decodedData.startsWith("http") && (
              <Button
                variant="outline"
                size="md"
                onClick={() => window.open(decodedData, "_blank", "noopener,noreferrer")}
              >
                <ExternalLink className="w-4 h-4 mr-2" /> Open Link
              </Button>
            )}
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
