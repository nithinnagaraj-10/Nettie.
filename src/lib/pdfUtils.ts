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

/**
 * Render a single PDF Page proxy to an HTML5 Canvas element
 */
export async function renderPdfPageToCanvas(
  page: any,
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

  const renderContext: any = {
    canvasContext: context,
    viewport: viewport,
    canvas: canvas,
  };

  await page.render(renderContext).promise;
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
  page: any,
  scale: number = 2.0,
  format: "image/jpeg" | "image/png" = "image/jpeg",
  quality: number = 0.92,
  autoCrop: boolean = true
): Promise<string> {
  const rawCanvas = await renderPdfPageToCanvas(page, scale);
  const finalCanvas = autoCrop ? cropWhiteBorders(rawCanvas) : rawCanvas;
  return finalCanvas.toDataURL(format, quality);
}

export interface ExtractedPdfPageText {
  pageIndex: number;
  text: string;
  lines: string[];
}

/**
 * Extract structured text items page by page from PDF
 */
export async function extractPdfText(source: File | ArrayBuffer): Promise<ExtractedPdfPageText[]> {
  const pdfDoc = await getPdfDocument(source);
  const totalPages = pdfDoc.numPages;
  const results: ExtractedPdfPageText[] = [];

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    
    // Group text items into lines based on Y-coordinate transform
    const lineMap = new Map<number, string[]>();

    for (const item of textContent.items) {
      if ("str" in item && item.str.trim().length > 0) {
        const y = Math.round(item.transform[5]); // Y coordinate
        if (!lineMap.has(y)) {
          lineMap.set(y, []);
        }
        lineMap.get(y)!.push(item.str);
      }
    }

    // Sort lines top-to-bottom (higher Y to lower Y in PDF coordinate space)
    const sortedY = Array.from(lineMap.keys()).sort((a, b) => b - a);
    const lines = sortedY.map((y) => lineMap.get(y)!.join(" "));
    const fullText = lines.join("\n");

    results.push({
      pageIndex: i,
      text: fullText,
      lines,
    });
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
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get 2d context"));
          return;
        }

        // Draw image onto canvas
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        const isPng = file.type.includes("png");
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
          width: img.width,
          height: img.height,
        });
      };
      img.onerror = () => reject(new Error("Failed to load image element"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}
