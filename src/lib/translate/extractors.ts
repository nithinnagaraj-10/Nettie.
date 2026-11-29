"use client";

import { closePdfDocument, getPdfDocument, renderPdfPageToCanvas } from "@/lib/pdfUtils";
import { loadImage, readFileAsDataURL } from "@/lib/utils";
import type { Block, Box } from "./document";
import { MAX_OCR_BYTES, type OcrResult } from "./schema";

export class ExtractError extends Error {}

export interface ExtractedPage {
  index: number; // 1-based
  /** True if the page had no usable text layer and must be read by OCR. */
  needsOcr: boolean;
  blocks: Block[];
  width: number;
  height: number;
}

interface Line {
  text: string;
  x: number;
  y: number; // baseline
  right: number;
  size: number;
}

const BULLET = /^\s*([•●▪◦‣\-–*]|\(?\d{1,3}[.)]|\(?[a-z][.)]|[ivx]{1,4}[.)])\s+/i;

function linesToBlocks(lines: Line[], page: number, bodySize: number): Block[] {
  const blocks: Block[] = [];
  let cur: { lines: Line[]; kind: "heading" | "paragraph" | "list-item"; ordered: boolean; level: 1 | 2 | 3 } | null = null;

  const flush = () => {
    if (!cur) return;
    const ls = cur.lines;
    const x = Math.min(...ls.map((l) => l.x));
    const right = Math.max(...ls.map((l) => l.right));
    const top = Math.max(...ls.map((l) => l.y + l.size));
    const bottom = Math.min(...ls.map((l) => l.y - l.size * 0.25));
    const box: Box = { page, x, y: bottom, w: right - x, h: top - bottom, fontSize: Math.max(...ls.map((l) => l.size)) };
    // Re-join words hyphenated across line breaks.
    const text = ls
      .map((l) => l.text)
      .reduce((acc, t) => (acc && /[a-z]-$/i.test(acc) ? acc.slice(0, -1) + t : acc ? `${acc} ${t}` : t), "")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (cur.kind === "heading") blocks.push({ kind: "heading", level: cur.level, text, box });
    else if (cur.kind === "list-item") blocks.push({ kind: "list-item", ordered: cur.ordered, text: text.replace(BULLET, ""), box });
    else blocks.push({ kind: "paragraph", text, box });
    cur = null;
  };

  lines.forEach((line, i) => {
    const prev = lines[i - 1];
    const ratio = line.size / bodySize;
    const isHeading = ratio >= 1.2 && line.text.length < 140;
    const bullet = BULLET.exec(line.text);
    const gap = prev ? prev.y - line.y : 0;
    const newBlock =
      !cur ||
      !prev ||
      gap > Math.max(prev.size, line.size) * 1.65 || // blank-line gap
      gap < 0 || // column jump
      Math.abs(line.size - prev.size) > prev.size * 0.15 ||
      !!bullet ||
      (cur.kind === "heading") !== isHeading ||
      Math.abs(line.x - prev.x) > line.size * 3; // different indent / column

    if (newBlock) {
      flush();
      cur = {
        lines: [],
        kind: isHeading ? "heading" : bullet ? "list-item" : "paragraph",
        ordered: !!bullet && /\d|[a-z]/i.test(bullet[1]),
        level: ratio >= 1.7 ? 1 : ratio >= 1.4 ? 2 : 3,
      };
    }
    cur!.lines.push(line);
  });
  flush();
  return blocks;
}

/** Reads a PDF's text layer page by page, keeping paragraph boxes for layout-preserving output. */
export async function extractPdf(
  file: File,
  onPage?: (done: number, total: number) => void
): Promise<{ pages: ExtractedPage[]; bytes: ArrayBuffer }> {
  const bytes = await file.arrayBuffer();
  let pdf;
  try {
    pdf = await getPdfDocument(bytes.slice(0));
  } catch (err) {
    const msg = String((err as Error)?.message ?? err);
    if (/password/i.test(msg)) throw new ExtractError("This PDF is password-protected. Remove the password and try again.");
    throw new ExtractError("This PDF couldn't be opened. It may be damaged.");
  }
  try {
    if (pdf.numPages > 300) throw new ExtractError("This PDF has more than 300 pages. Split it first (Split PDF tool), then translate the parts.");
    const raw: { lines: Line[]; width: number; height: number; chars: number }[] = [];
    const sizeWeights = new Map<number, number>();

    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const { width, height } = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const items = content.items
        .filter((it): it is typeof it & { str: string; transform: number[]; width: number } => "str" in it && it.str.trim().length > 0)
        .map((it) => {
          const [a, b, , , x, y] = it.transform;
          return { str: it.str, x, y, w: it.width, size: Math.hypot(a, b) || 10 };
        })
        .sort((a, b) => b.y - a.y || a.x - b.x);

      const lines: Line[] = [];
      for (const it of items) {
        const line = lines[lines.length - 1];
        if (line && Math.abs(line.y - it.y) <= Math.max(2, it.size * 0.35) && it.x >= line.x - 1) {
          const sep = it.x - line.right > it.size * 0.15 ? " " : "";
          line.text += sep + it.str;
          line.right = Math.max(line.right, it.x + it.w);
          line.size = Math.max(line.size, it.size);
        } else {
          lines.push({ text: it.str, x: it.x, y: it.y, right: it.x + it.w, size: it.size });
        }
      }
      const chars = lines.reduce((n, l) => n + l.text.trim().length, 0);
      for (const l of lines) sizeWeights.set(Math.round(l.size), (sizeWeights.get(Math.round(l.size)) ?? 0) + l.text.length);
      raw.push({ lines, width, height, chars });
      page.cleanup();
      onPage?.(p, pdf.numPages);
    }

    const bodySize = [...sizeWeights.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 11;
    const pages = raw.map((r, i) => ({
      index: i + 1,
      needsOcr: r.chars < 25,
      blocks: r.chars < 25 ? [] : linesToBlocks(r.lines, i + 1, bodySize),
      width: r.width,
      height: r.height,
    }));
    return { pages, bytes };
  } finally {
    await closePdfDocument(pdf);
  }
}

/** Renders a PDF page to a JPEG small enough for the OCR endpoint. */
export async function renderPdfPageForOcr(bytes: ArrayBuffer, pageIndex: number): Promise<Blob> {
  const pdf = await getPdfDocument(bytes.slice(0));
  try {
    const page = await pdf.getPage(pageIndex);
    const { width, height } = page.getViewport({ scale: 1 });
    // ~200 DPI, capped at 2400px on the long edge: sharp enough for small print and handwriting.
    const scale = Math.min(200 / 72, 2400 / Math.max(width, height));
    const canvas = await renderPdfPageToCanvas(page, scale);
    return await canvasToOcrJpeg(canvas);
  } finally {
    await closePdfDocument(pdf);
  }
}

async function canvasToOcrJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  for (const q of [0.85, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
    if (blob && blob.size <= MAX_OCR_BYTES) return blob;
  }
  throw new ExtractError("A page image was too large to read.");
}

/** Normalises any browser-decodable image (JPG, PNG, WebP, GIF, BMP…) to an OCR-ready JPEG. */
export async function prepareImageForOcr(file: File): Promise<Blob> {
  let img: HTMLImageElement;
  try {
    img = await loadImage(await readFileAsDataURL(file));
  } catch {
    throw new ExtractError(`“${file.name}” couldn't be read as an image (HEIC photos must be converted to JPG first).`);
  }
  const scale = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ExtractError("Your browser couldn't process this image.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvasToOcrJpeg(canvas);
}

export function ocrToBlocks(ocr: OcrResult): Block[] {
  return ocr.blocks.flatMap<Block>((b) => {
    if (b.type === "table") return b.rows.length ? [{ kind: "table", rows: b.rows }] : [];
    if (!b.text.trim()) return [];
    if (b.type === "heading") return [{ kind: "heading", level: (Math.min(3, Math.max(1, b.level || 2)) as 1 | 2 | 3), text: b.text }];
    if (b.type === "list-item") return [{ kind: "list-item", ordered: b.ordered, text: b.text }];
    if (b.type === "footnote") return [{ kind: "footnote", text: b.text }];
    if (b.type === "caption") return [{ kind: "caption", text: b.text }];
    return [{ kind: "paragraph", text: b.text }];
  });
}

/** Plain text / Markdown: paragraphs, #-headings and bullet lists. */
export function textToBlocks(text: string): Block[] {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .flatMap<Block>((para) => {
      const t = para.trim();
      if (!t) return [];
      const h = /^(#{1,3})\s+(.+)$/.exec(t);
      if (h) return [{ kind: "heading", level: h[1].length as 1 | 2 | 3, text: h[2] }];
      const lines = t.split("\n");
      if (lines.every((l) => BULLET.test(l))) {
        return lines.map((l) => ({ kind: "list-item" as const, ordered: /^\s*\(?\d/.test(l), text: l.replace(BULLET, "") }));
      }
      return [{ kind: "paragraph", text: lines.join(" ").replace(/\s{2,}/g, " ") }];
    });
}
