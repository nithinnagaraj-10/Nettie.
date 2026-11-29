/**
 * Word (.docx) → PDF, entirely in the browser.
 *
 * mammoth turns the .docx into semantic HTML (headings, paragraphs, lists, tables,
 * bold/italic, embedded images). We lay that out onto A4 pages with pdf-lib using an
 * embedded Unicode font (Liberation Sans), so text stays selectable and searchable.
 *
 * Scripts that need complex shaping or glyphs the font lacks (Devanagari and other
 * Indian scripts, CJK, emoji…) are rendered by the browser's own text engine onto a
 * canvas and placed as a crisp image, so *any* language converts instead of crashing.
 */
import type { PDFDocument as PDFDocumentType, PDFFont, PDFPage } from "pdf-lib";

const PAGE_WIDTH = 595.28; // A4 in points
const PAGE_HEIGHT = 841.89;
const MARGIN = 56;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BODY_SIZE = 11;
const HEADING_SIZES: Record<number, number> = { 1: 20, 2: 16, 3: 13.5, 4: 12, 5: 11, 6: 11 };
const RASTER_SCALE = 3; // canvas pixels per PDF point for fallback text

interface Run {
  text: string;
  bold: boolean;
  italic: boolean;
}

type Block =
  | { kind: "text"; runs: Run[]; size: number; bold: boolean; prefix?: string; indent: number; spaceBefore: number; spaceAfter: number }
  | { kind: "image"; src: string; alt: string }
  | { kind: "rule" };

export interface Fonts {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  boldItalic: PDFFont;
  covers: (text: string) => boolean;
}

// ---------- HTML → blocks ----------

function collectRuns(node: Node, bold: boolean, italic: boolean, out: Run[]) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent ?? "").replace(/\s+/g, " ");
    if (text) out.push({ text, bold, italic });
    return;
  }
  if (!(node instanceof HTMLElement)) return;
  const tag = node.tagName.toLowerCase();
  if (tag === "br") {
    out.push({ text: "\n", bold, italic });
    return;
  }
  if (tag === "img") return; // images are handled as their own blocks
  const b = bold || tag === "strong" || tag === "b";
  const i = italic || tag === "em" || tag === "i";
  node.childNodes.forEach((c) => collectRuns(c, b, i, out));
}

function htmlToBlocks(html: string): Block[] {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const blocks: Block[] = [];

  const pushImages = (el: Element) =>
    el.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src") ?? "";
      if (src.startsWith("data:image/")) blocks.push({ kind: "image", src, alt: img.getAttribute("alt") ?? "" });
    });

  const textBlock = (el: Element, opts: Partial<Extract<Block, { kind: "text" }>> = {}) => {
    const runs: Run[] = [];
    collectRuns(el, false, false, runs);
    if (runs.some((r) => r.text.trim())) {
      blocks.push({ kind: "text", runs, size: BODY_SIZE, bold: false, indent: 0, spaceBefore: 0, spaceAfter: 7, ...opts });
    }
    pushImages(el);
  };

  const walkList = (list: Element, depth: number) => {
    let n = 1;
    for (const li of Array.from(list.children)) {
      if (li.tagName.toLowerCase() !== "li") continue;
      const clone = li.cloneNode(true) as Element;
      clone.querySelectorAll("ul,ol").forEach((x) => x.remove());
      textBlock(clone, {
        prefix: list.tagName.toLowerCase() === "ol" ? `${n++}.` : "•",
        indent: 16 * (depth + 1),
        spaceAfter: 3,
      });
      li.querySelectorAll(":scope > ul, :scope > ol").forEach((sub) => walkList(sub, depth + 1));
    }
    const last = blocks[blocks.length - 1];
    if (last?.kind === "text") last.spaceAfter = 8;
  };

  for (const el of Array.from(doc.body.children)) {
    const tag = el.tagName.toLowerCase();
    const heading = /^h([1-6])$/.exec(tag);
    if (heading) {
      const level = Number(heading[1]);
      textBlock(el, { size: HEADING_SIZES[level], bold: true, spaceBefore: level <= 2 ? 10 : 6, spaceAfter: 6 });
    } else if (tag === "ul" || tag === "ol") {
      walkList(el, 0);
    } else if (tag === "table") {
      for (const tr of Array.from(el.querySelectorAll("tr"))) {
        const runs: Run[] = [];
        Array.from(tr.children).forEach((cell, idx) => {
          if (idx > 0) runs.push({ text: "   |   ", bold: false, italic: false });
          collectRuns(cell, cell.tagName.toLowerCase() === "th", false, runs);
        });
        if (runs.some((r) => r.text.trim())) {
          blocks.push({ kind: "text", runs, size: 10, bold: false, indent: 0, spaceBefore: 0, spaceAfter: 2 });
        }
      }
      blocks.push({ kind: "rule" });
    } else {
      textBlock(el);
    }
  }
  return blocks;
}

// ---------- fonts ----------

export async function loadFonts(pdf: PDFDocumentType): Promise<Fonts> {
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  pdf.registerFontkit(fontkit);
  const load = (name: string) =>
    fetch(`/fonts/LiberationSans-${name}.ttf`).then((r) => {
      if (!r.ok) throw new Error("Font download failed");
      return r.arrayBuffer();
    });
  const [regular, bold, italic, boldItalic] = await Promise.all(
    ["Regular", "Bold", "Italic", "BoldItalic"].map(async (n) => pdf.embedFont(await load(n), { subset: true }))
  );
  const supported = new Set(regular.getCharacterSet());
  return {
    regular,
    bold,
    italic,
    boldItalic,
    covers: (text) => {
      for (const ch of text) {
        const cp = ch.codePointAt(0)!;
        if (cp === 10 || cp === 32) continue;
        if (!supported.has(cp)) return false;
      }
      return true;
    },
  };
}

const pickFont = (f: Fonts, bold: boolean, italic: boolean) =>
  bold && italic ? f.boldItalic : bold ? f.bold : italic ? f.italic : f.regular;

// ---------- layout ----------

class Cursor {
  page: PDFPage;
  y: number;
  constructor(private pdf: PDFDocumentType) {
    this.page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.y = PAGE_HEIGHT - MARGIN;
  }
  ensure(height: number) {
    if (this.y - height < MARGIN) {
      this.page = this.pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      this.y = PAGE_HEIGHT - MARGIN;
    }
  }
}

interface Word {
  text: string;
  font: PDFFont;
  width: number;
  spaceBefore: boolean;
  newline?: boolean;
}

function drawVectorText(cursor: Cursor, block: Extract<Block, { kind: "text" }>, fonts: Fonts) {
  const size = block.size;
  const lineHeight = size * 1.45;
  const left = MARGIN + block.indent;
  const width = CONTENT_WIDTH - block.indent;

  const words: Word[] = [];
  let pendingSpace = false;
  for (const run of block.runs) {
    const font = pickFont(fonts, block.bold || run.bold, run.italic);
    for (const part of run.text.split(/(\n| )/)) {
      if (part === " ") pendingSpace = true;
      else if (part === "\n") words.push({ text: "", font, width: 0, spaceBefore: false, newline: true });
      else if (part) {
        words.push({ text: part, font, width: font.widthOfTextAtSize(part, size), spaceBefore: pendingSpace });
        pendingSpace = false;
      }
    }
  }

  const lines: Word[][] = [[]];
  let lineWidth = 0;
  for (const w of words) {
    const line = lines[lines.length - 1];
    if (w.newline) {
      lines.push([]);
      lineWidth = 0;
      continue;
    }
    const space = line.length && w.spaceBefore ? w.font.widthOfTextAtSize(" ", size) : 0;
    if (line.length && lineWidth + space + w.width > width) {
      lines.push([{ ...w, spaceBefore: false }]);
      lineWidth = w.width;
    } else {
      line.push(w);
      lineWidth += space + w.width;
    }
  }

  cursor.y -= block.spaceBefore;
  lines.forEach((line, idx) => {
    cursor.ensure(lineHeight);
    const baseline = cursor.y - size;
    if (idx === 0 && block.prefix) {
      const f = fonts.regular;
      cursor.page.drawText(block.prefix, { x: left - f.widthOfTextAtSize(block.prefix, size) - 5, y: baseline, size, font: f });
    }
    let x = left;
    for (const w of line) {
      if (w.spaceBefore) x += w.font.widthOfTextAtSize(" ", size);
      cursor.page.drawText(w.text, { x, y: baseline, size, font: w.font });
      x += w.width;
    }
    cursor.y -= lineHeight;
  });
  cursor.y -= block.spaceAfter;
}

/** Fallback for text the embedded font can't show: the browser shapes it, we place it as an image. */
async function drawRasterText(pdf: PDFDocumentType, cursor: Cursor, block: Extract<Block, { kind: "text" }>) {
  const size = block.size;
  const lineHeight = size * 1.5;
  const width = CONTENT_WIDTH - block.indent;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const fontCss = `${block.bold ? "700" : "400"} ${size * RASTER_SCALE}px "Noto Sans", "Nirmala UI", "Mangal", "Segoe UI", system-ui, sans-serif`;
  ctx.font = fontCss;

  const text = (block.prefix ? `${block.prefix} ` : "") + block.runs.map((r) => r.text).join("");
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/ +/)) {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width / RASTER_SCALE > width) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
  }

  cursor.y -= block.spaceBefore;
  for (const line of lines) {
    cursor.ensure(lineHeight);
    canvas.width = Math.ceil(width * RASTER_SCALE);
    canvas.height = Math.ceil(lineHeight * RASTER_SCALE);
    ctx.font = fontCss;
    ctx.fillStyle = "#1f1f24";
    ctx.textBaseline = "middle";
    ctx.fillText(line, 0, canvas.height / 2);
    const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (png) {
      const img = await pdf.embedPng(await png.arrayBuffer());
      cursor.page.drawImage(img, { x: MARGIN + block.indent, y: cursor.y - lineHeight, width, height: lineHeight });
    }
    cursor.y -= lineHeight;
  }
  cursor.y -= block.spaceAfter;
}

async function drawImage(pdf: PDFDocumentType, cursor: Cursor, src: string) {
  const bytes = await (await fetch(src)).arrayBuffer();
  const image = src.startsWith("data:image/png")
    ? await pdf.embedPng(bytes)
    : src.startsWith("data:image/jpeg") || src.startsWith("data:image/jpg")
      ? await pdf.embedJpg(bytes)
      : null;
  if (!image) return false;
  const maxH = PAGE_HEIGHT - MARGIN * 2;
  const scale = Math.min(1, CONTENT_WIDTH / image.width, maxH / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  cursor.ensure(h + 8);
  cursor.page.drawImage(image, { x: MARGIN, y: cursor.y - h, width: w, height: h });
  cursor.y -= h + 10;
  return true;
}

export interface DocxToPdfResult {
  bytes: Uint8Array;
  /** Blocks drawn via the browser fallback (non-Latin scripts etc.). */
  rasterizedBlocks: number;
  skippedImages: number;
  warnings: string[];
}

export async function convertDocxToPdf(arrayBuffer: ArrayBuffer, title?: string): Promise<DocxToPdfResult> {
  const [{ PDFDocument, rgb }, mammoth] = await Promise.all([import("pdf-lib"), import("mammoth")]);
  const { value: html, messages } = await mammoth.convertToHtml({ arrayBuffer });

  const pdf = await PDFDocument.create();
  if (title) pdf.setTitle(title);
  pdf.setProducer("NETTIE. (in-browser)");
  const fonts = await loadFonts(pdf);
  const cursor = new Cursor(pdf);
  const blocks = htmlToBlocks(html);

  let rasterizedBlocks = 0;
  let skippedImages = 0;
  for (const block of blocks) {
    if (block.kind === "rule") {
      cursor.y -= 6;
      continue;
    }
    if (block.kind === "image") {
      try {
        if (!(await drawImage(pdf, cursor, block.src))) skippedImages++;
      } catch {
        skippedImages++;
      }
      continue;
    }
    const allText = (block.prefix ?? "") + block.runs.map((r) => r.text).join("");
    if (fonts.covers(allText)) drawVectorText(cursor, block, fonts);
    else {
      rasterizedBlocks++;
      await drawRasterText(pdf, cursor, block);
    }
  }

  if (blocks.length === 0) {
    cursor.page.drawText("(This document has no text content.)", {
      x: MARGIN,
      y: cursor.y - BODY_SIZE,
      size: BODY_SIZE,
      font: fonts.italic,
      color: rgb(0.4, 0.4, 0.45),
    });
  }

  return {
    bytes: await pdf.save({ useObjectStreams: true }),
    rasterizedBlocks,
    skippedImages,
    warnings: messages.filter((m) => m.type === "warning").map((m) => m.message),
  };
}
