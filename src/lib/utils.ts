import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Triggers a download for a Blob or an existing data:/blob: URL and records it in the
 * on-device activity history. The object URL is revoked later, not immediately,
 * because some browsers (Safari, Firefox) start the download asynchronously.
 */
export function downloadFile(source: Blob | string, filename: string) {
  const url = typeof source === "string" ? source : URL.createObjectURL(source);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof source !== "string") {
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  recordDownload(filename);
}

/** @deprecated use downloadFile */
export const downloadBlob = (blob: Blob, filename: string) => downloadFile(blob, filename);

function recordDownload(filename: string) {
  const match = window.location.pathname.match(/^\/tools\/([^/]+)/);
  if (!match) return;
  // Imported lazily so this module stays usable from tests and server code.
  Promise.all([import("./tools-registry"), import("./activity-log")])
    .then(([{ getToolBySlug, CATEGORY_MAP }, { addPastRecord }]) => {
      const tool = getToolBySlug(match[1]);
      if (!tool) return;
      addPastRecord({
        toolSlug: tool.slug,
        toolName: tool.name,
        category: CATEGORY_MAP[tool.category].name,
        details: filename,
      });
    })
    .catch(() => {
      /* history is best-effort */
    });
}

/** Removes the last extension from a file name: "a.b.pdf" -> "a.b". */
export function baseName(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i > 0 ? filename.slice(0, i) : filename;
}

/** Loads an image file/URL into an HTMLImageElement, rejecting on decode errors. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This image could not be read. It may be corrupted or an unsupported format."));
    img.src = src;
  });
}

/** Checks a file against an <input accept> string such as ".pdf,image/*". */
export function fileMatchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith(".")) return name.endsWith(rule);
      if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
}

export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
