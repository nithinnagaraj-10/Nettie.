import type { PDFPageProxy } from "pdfjs-dist";

/**
 * Helper to dynamically load pdfjs-dist only on the client side.
 * Prevents DOMMatrix missing errors during Next.js SSR / static prerendering.
 */
export async function getPdfLib() {
  const pdfjsLib = await import("pdfjs-dist");
  if (typeof window !== "undefined" && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  }
  return pdfjsLib;
}

/**
 * Load PDF Document from File or ArrayBuffer
 */
export async function getPdfDocument(source: File | ArrayBuffer) {
  const pdfjsLib = await getPdfLib();
  let arrayBuffer: ArrayBuffer;
  if (source instanceof File) {
    arrayBuffer = await source.arrayBuffer();
  } else {
    arrayBuffer = source;
  }
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  return await loadingTask.promise;
}

/** Releases the worker-side memory held for a document opened with getPdfDocument(). */
export async function closePdfDocument(doc: { loadingTask: { destroy(): Promise<void> } }) {
  try {
    await doc.loadingTask.destroy();
  } catch {
    /* already closed */
  }
}

/**
 * Render a single PDF Page proxy to an HTML5 Canvas element
 */
export async function renderPdfPageToCanvas(
  page: PDFPageProxy,
  scale: number = 2.0
): Promise<HTMLCanvasElement> {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D context unavailable");

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  // Fill crisp white background before rendering vector elements
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: context, viewport, canvas }).promise;
  return canvas;
}

/**
 * Auto-crops surrounding solid white margins/borders from a rendered canvas
 */
export function cropWhiteBorders(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const width = canvas.width;
  const height = canvas.height;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  // Scan pixels for non-white content (RGB < 242)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      if (r < 242 || g < 242 || b < 242) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  // If no content found (blank page) or page is already full bleed, return original
  if (!found || (minX <= 2 && minY <= 2 && maxX >= width - 3 && maxY >= height - 3)) {
    return canvas;
  }

  const croppedWidth = maxX - minX + 1;
  const croppedHeight = maxY - minY + 1;

  const croppedCanvas = document.createElement("canvas");
  croppedCanvas.width = croppedWidth;
  croppedCanvas.height = croppedHeight;
  const croppedCtx = croppedCanvas.getContext("2d");

  if (!croppedCtx) return canvas;

  croppedCtx.drawImage(
    canvas,
    minX,
    minY,
    croppedWidth,
    croppedHeight,
    0,
    0,
    croppedWidth,
    croppedHeight
  );

  return croppedCanvas;
}

/**
 * Render PDF page directly to Data URL (JPG or PNG) with automatic white border cropping
 */
export async function renderPdfPageToDataUrl(
  page: PDFPageProxy,
  scale: number = 2.0,
  format: "image/jpeg" | "image/png" = "image/jpeg",
  quality: number = 0.92,
  autoCrop: boolean = false
): Promise<string> {
  const rawCanvas = await renderPdfPageToCanvas(page, scale);
  const finalCanvas = autoCrop ? cropWhiteBorders(rawCanvas) : rawCanvas;
  return finalCanvas.toDataURL(format, quality);
}

export interface ExtractedPdfLine {
  text: string;
  /** Approximate font size in PDF points, used to detect headings. */
  fontSize: number;
  /** True when a larger-than-usual vertical gap precedes this line (new paragraph). */
  gapBefore: boolean;
}

export interface ExtractedPdfPageText {
  pageIndex: number;
  text: string;
  lines: string[];
  richLines: ExtractedPdfLine[];
}

interface PositionedItem {
  str: string;
  x: number;
  y: number;
  size: number;
}

/**
 * Extract text page by page, grouping items into visual lines (items within a small
 * vertical tolerance are one line, ordered left to right).
 */
export async function extractPdfText(source: File | ArrayBuffer): Promise<ExtractedPdfPageText[]> {
  const pdfDoc = await getPdfDocument(source);
  const results: ExtractedPdfPageText[] = [];

  try {
    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const textContent = await page.getTextContent();

      const items: PositionedItem[] = [];
      for (const item of textContent.items) {
        if ("str" in item && item.str.trim().length > 0) {
          const [a, b, , , x, y] = item.transform as number[];
          items.push({ str: item.str, x, y, size: Math.hypot(a, b) || item.height || 10 });
        }
      }

      // Top-to-bottom, then left-to-right.
      items.sort((p, q) => q.y - p.y || p.x - q.x);

      const grouped: PositionedItem[][] = [];
      for (const it of items) {
        const line = grouped[grouped.length - 1];
        if (line && Math.abs(line[0].y - it.y) <= Math.max(2, it.size * 0.3)) line.push(it);
        else grouped.push([it]);
      }

      const richLines: ExtractedPdfLine[] = grouped.map((line, idx) => {
        line.sort((p, q) => p.x - q.x);
        const fontSize = Math.max(...line.map((l) => l.size));
        const prev = grouped[idx - 1];
        const gap = prev ? prev[0].y - line[0].y : 0;
        return {
          text: line.map((l) => l.str).join(" ").replace(/\s+/g, " ").trim(),
          fontSize,
          gapBefore: idx > 0 && gap > fontSize * 1.8,
        };
      });

      const lines = richLines.map((l) => l.text);
      results.push({ pageIndex: i, text: lines.join("\n"), lines, richLines });
      page.cleanup();
    }
  } finally {
    await closePdfDocument(pdfDoc);
  }

  return results;
}

/**
 * Load any image file (JPG, PNG, WebP, GIF, etc.) to Canvas and return JPEG/PNG ArrayBuffer
 * Guarantees compatibility with pdf-lib embedding.
 */
export async function normalizeImageForPdf(file: File): Promise<{
  data: ArrayBuffer;
  isPng: boolean;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get 2d context"));
          return;
        }

        const isPng = file.type.includes("png");
        // JPEG has no transparency, so give it a white page; PNG keeps its alpha.
        if (!isPng) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const format = isPng ? "image/png" : "image/jpeg";
        const dataUrl = canvas.toDataURL(format, 0.95);

        // Convert base64 dataUrl to ArrayBuffer
        const base64Data = dataUrl.split(",")[1];
        const binaryStr = atob(base64Data);
        const len = binaryStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }

        resolve({
          data: bytes.buffer,
          isPng,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.onerror = () => reject(new Error(`"${file.name}" couldn't be read as an image.`));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}
