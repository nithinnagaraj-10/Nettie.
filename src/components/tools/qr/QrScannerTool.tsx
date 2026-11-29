"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, UploadCloud, Copy, Check, ExternalLink, QrCode } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { loadImage, readFileAsDataURL } from "@/lib/utils";

/** Largest edge fed to the decoder; bigger images are slower and don't decode better. */
const MAX_DECODE_EDGE = 1600;

function decodeFromSource(
  source: CanvasImageSource,
  width: number,
  height: number,
  canvas: HTMLCanvasElement
): string | null {
  if (!width || !height) return null;
  const scale = Math.min(1, MAX_DECODE_EDGE / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(data, canvas.width, canvas.height, { inversionAttempts: "attemptBoth" })?.data ?? null;
}

/** Only plain web links get an "Open" button — never javascript:, data:, intent: etc. */
function safeHttpUrl(text: string): string | null {
  try {
    const url = new URL(text.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

/** Owns the camera stream: it starts on mount and is always released on unmount. */
function CameraScanner({
  onDecoded,
  onError,
}: {
  onDecoded: (text: string) => void;
  onError: (msg: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"starting" | "scanning">("starting");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let frame = 0;
    let cancelled = false;
    let lastScan = 0;
    const canvas = document.createElement("canvas");

    const stop = () => {
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
    };

    const tick = (now: number) => {
      const video = videoRef.current;
      // ~8 scans per second is plenty and keeps phones cool.
      if (video && video.readyState >= video.HAVE_ENOUGH_DATA && now - lastScan > 120) {
        lastScan = now;
        const text = decodeFromSource(video, video.videoWidth, video.videoHeight, canvas);
        if (text) {
          stop();
          onDecoded(text);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        onError("Your browser doesn't support camera access. Upload a photo of the QR code instead.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled || !videoRef.current) {
          stop();
          return;
        }
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        if (cancelled) return;
        setStatus("scanning");
        frame = requestAnimationFrame(tick);
      } catch {
        stop();
        if (!cancelled) onError("Camera access was denied or no camera is available. You can upload a photo instead.");
      }
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, [onDecoded, onError]);

  return (
    <>
      <div className="relative w-full max-w-sm aspect-square rounded-2xl overflow-hidden bg-black flex items-center justify-center">
        <video ref={videoRef} className="w-full h-full object-cover" muted playsInline aria-label="Camera preview" />
        {status === "scanning" && (
          <div className="absolute inset-0 border-2 border-gold dark:border-gold-soft animate-pulse pointer-events-none rounded-2xl" />
        )}
      </div>
      <p className="text-xs text-zinc-500" role="status">
        {status === "scanning" ? "Point your camera at a QR code…" : "Starting camera…"}
      </p>
    </>
  );
}

const modeButton = (active: boolean) =>
  `px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
    active
      ? "border-ink dark:border-ivory bg-ink dark:bg-ivory text-white dark:text-ink font-bold"
      : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
  }`;

export function QrScannerTool() {
  const [activeMode, setActiveMode] = useState<"upload" | "camera">("upload");
  const [cameraOn, setCameraOn] = useState(false);
  const [decodedData, setDecodedData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const decodeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const onCameraDecoded = useCallback((text: string) => {
    setDecodedData(text);
    setCameraOn(false);
  }, []);
  const onCameraError = useCallback((msg: string) => {
    setError(msg);
    setCameraOn(false);
  }, []);

  const startCamera = () => {
    setError(null);
    setDecodedData(null);
    setCameraOn(true);
  };

  const processImageFile = async (files: File[]) => {
    if (!files[0]) return;
    setDecodedData(null);
    setError(null);
    try {
      const img = await loadImage(await readFileAsDataURL(files[0]));
      decodeCanvasRef.current ??= document.createElement("canvas");
      const text = decodeFromSource(img, img.naturalWidth, img.naturalHeight, decodeCanvasRef.current);
      if (text) setDecodedData(text);
      else setError("No QR code found. Try a sharper, well-lit photo where the code fills more of the frame.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read this image.");
    }
  };

  const copyToClipboard = async () => {
    if (!decodedData) return;
    try {
      await navigator.clipboard.writeText(decodedData);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't access the clipboard. Select the text and copy it manually.");
    }
  };

  const openableUrl = decodedData ? safeHttpUrl(decodedData) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Scan method">
        <button
          type="button"
          aria-pressed={activeMode === "upload"}
          onClick={() => {
            setCameraOn(false);
            setActiveMode("upload");
          }}
          className={modeButton(activeMode === "upload")}
        >
          <UploadCloud className="w-4 h-4 inline mr-1.5" aria-hidden="true" /> Upload image
        </button>
        <button
          type="button"
          aria-pressed={activeMode === "camera"}
          onClick={() => {
            setActiveMode("camera");
            startCamera();
          }}
          className={modeButton(activeMode === "camera")}
        >
          <Camera className="w-4 h-4 inline mr-1.5" aria-hidden="true" /> Use camera
        </button>
      </div>

      {activeMode === "upload" ? (
        <UploadZone
          accept=".jpg,.jpeg,.png,.webp,.gif,.bmp"
          multiple={false}
          maxSizeMB={15}
          onFilesSelected={processImageFile}
          label="Drop an image containing a QR code"
          sublabel="Decoded on your device. The image is never uploaded."
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-coal border border-line dark:border-line-dark rounded-2xl shadow-2xs text-center space-y-4">
          {cameraOn ? (
            <>
              <CameraScanner onDecoded={onCameraDecoded} onError={onCameraError} />
              <Button variant="outline" size="sm" onClick={() => setCameraOn(false)}>
                Stop camera
              </Button>
            </>
          ) : (
            <>
              <p className="text-xs text-zinc-500">Camera is off. Video is never recorded or uploaded.</p>
              <Button variant="primary" size="sm" onClick={startCamera}>
                <Camera className="w-4 h-4" aria-hidden="true" /> {decodedData ? "Scan another code" : "Start camera"}
              </Button>
            </>
          )}
        </div>
      )}

      {decodedData && (
        <div
          className="p-6 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center space-y-4"
          role="status"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ink dark:bg-ivory text-white dark:text-ink mb-1">
            <QrCode className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">QR code decoded</h3>
            <div className="mt-3 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-800 dark:text-zinc-200 break-all select-all whitespace-pre-wrap">
              {decodedData}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="md" onClick={copyToClipboard}>
              {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy content"}
            </Button>

            {openableUrl && (
              <Button
                variant="outline"
                size="md"
                onClick={() => window.open(openableUrl, "_blank", "noopener,noreferrer")}
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" /> Open link
              </Button>
            )}
          </div>
          {openableUrl && (
            <p className="text-[11px] text-muted dark:text-zinc-400">
              Check the address before opening — QR codes can point anywhere.
            </p>
          )}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="text-xs text-red-600 dark:text-red-400 font-medium text-center bg-red-50 dark:bg-red-950/50 p-3 rounded-xl"
        >
          {error}
        </p>
      )}
    </div>
  );
}
