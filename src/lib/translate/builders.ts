"use client";

import type { Block, TextBlock } from "./document";
import { blocksToPlainText, hasText } from "./document";

const FONT_BY_SCRIPT: [RegExp, string][] = [
  [/[ऀ-ॿ]/, "Nirmala UI"],
  [/[ঀ-৿਀-੿઀-૿଀-୿஀-௿ఀ-౿ಀ-೿ഀ-ൿ]/, "Nirmala UI"],
  [/[؀-ۿ]/, "Segoe UI"],
  [/[぀-ヿ一-鿿]/, "Yu Gothic"],
  [/[가-힯]/, "Malgun Gothic"],
];

function fontFor(sample: string): string {
  for (const [re, font] of FONT_BY_SCRIPT) if (re.test(sample)) return font;
  return "Calibri";
}

/** A clean, professionally typeset .docx built from translated blocks. */
export async function buildCleanDocx(blocks: Block[], opts: { title: string; rtl: boolean; langTag: string }): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, Footer, PageNumber } =
    await import("docx");
  const sample = blocks.filter(hasText).slice(0, 20).map((b) => (b as TextBlock).text).join(" ");
  const font = fontFor(sample);
  const align = opts.rtl ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const run = (text: string, extra: Record<string, unknown> = {}) => new TextRun({ text, font: { ascii: font, hAnsi: font, cs: font, eastAsia: font }, rightToLeft: opts.rtl, ...extra });

  const children: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [];
  let pendingBreak = false;
  for (const b of blocks) {
    if (b.kind === "page-break") {
      pendingBreak = children.length > 0;
      continue;
    }
    if (b.kind === "table") {
      const width = Math.max(...b.rows.map((r) => r.length));
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          visuallyRightToLeft: opts.rtl,
          rows: b.rows.map(
            (row, ri) =>
              new TableRow({
                tableHeader: ri === 0,
                children: Array.from({ length: width }, (_, ci) =>
                  new TableCell({
                    margins: { top: 60, bottom: 60, left: 100, right: 100 },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D4D0C6" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D4D0C6" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D4D0C6" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D4D0C6" },
                    },
                    children: [new Paragraph({ alignment: align, bidirectional: opts.rtl, children: [run(row[ci] ?? "", { bold: ri === 0, size: 20 })] })],
                  })
                ),
              })
          ),
        })
      );
      children.push(new Paragraph({ children: [] }));
      continue;
    }
    const common = { alignment: align, bidirectional: opts.rtl, pageBreakBefore: pendingBreak };
    pendingBreak = false;
    if (b.kind === "heading") {
      const heading = b.level === 1 ? HeadingLevel.HEADING_1 : b.level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
      children.push(new Paragraph({ ...common, heading, spacing: { before: 240, after: 120 }, children: [run(b.text, { bold: true })] }));
    } else if (b.kind === "list-item") {
      children.push(
        new Paragraph({ ...common, numbering: { reference: b.ordered ? "ordered" : "bullets", level: 0 }, spacing: { after: 60 }, children: [run(b.text)] })
      );
    } else if (b.kind === "footnote" || b.kind === "caption") {
      children.push(new Paragraph({ ...common, spacing: { after: 120 }, children: [run(b.text, { size: 18, italics: b.kind === "caption", color: "55585F" })] }));
    } else {
      children.push(new Paragraph({ ...common, spacing: { after: 160, line: 300 }, children: [run(b.text)] }));
    }
  }

  const doc = new Document({
    title: opts.title,
    creator: "NETTIE. Translate",
    styles: {
      default: { document: { run: { font, size: 22, language: { value: opts.langTag, bidirectional: opts.langTag } } } },
    },
    numbering: {
      config: [
        { reference: "bullets", levels: [{ level: 0, format: "bullet", text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 260 } } } }] },
        { reference: "ordered", levels: [{ level: 0, format: "decimal", text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 320 } } } }] },
      ],
    },
    sections: [
      {
        properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
        footers: {
          default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "8A8D93" })] })] }),
        },
        children: children.length ? children : [new Paragraph({ children: [run("(No text was found in this document.)", { italics: true })] })],
      },
    ],
  });
  return Packer.toBlob(doc);
}

export function buildTxt(blocks: Block[]): Blob {
  return new Blob(["﻿" + blocksToPlainText(blocks)], { type: "text/plain;charset=utf-8" });
}

/** DOCX → PDF using the site's in-browser engine (Unicode fonts + complex-script fallback). */
export async function docxToPdfBlob(docx: Blob, title: string): Promise<Blob> {
  const { convertDocxToPdf } = await import("@/lib/docxToPdf");
  const { bytes } = await convertDocxToPdf(await docx.arrayBuffer(), title);
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

// ---------- layout-preserving PDF ----------

const RASTER_SCALE = 3;

function wrapWithMeasure(text: string, width: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  // Languages without spaces (Thai, CJK…) wrap per character.
  const tokens = /\s/.test(text.trim()) ? text.split(/(\s+)/) : Array.from(text);
  let line = "";
  for (const tok of tokens) {
    const test = line + tok;
    if (line.trim() && measure(test.trimEnd()) > width) {
      lines.push(line.trimEnd());
      line = tok.trimStart();
    } else line = test;
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

/**
 * Writes the translation onto the original pages: each paragraph's area is covered and
 * the translated text is fitted into the same box (shrinking the font if the translation
 * is longer). Images, lines, colours and everything else on the page stay untouched.
 */
export async function buildOverlayPdf(
  originalBytes: ArrayBuffer,
  sourceBlocks: Block[],
  translatedBlocks: Block[],
  opts: { rtl: boolean; title: string }
): Promise<{ blob: Blob; rasterized: number }> {
  const { PDFDocument, rgb } = await import("pdf-lib");
  const { loadFonts } = await import("@/lib/docxToPdf");
  const pdf = await PDFDocument.load(originalBytes, { updateMetadata: false });
  pdf.setTitle(opts.title);
  const fonts = await loadFonts(pdf);
  const pages = pdf.getPages();
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  let rasterized = 0;

  for (let i = 0; i < sourceBlocks.length; i++) {
    const src = sourceBlocks[i];
    const dst = translatedBlocks[i];
    if (!hasText(src) || !hasText(dst) || !src.box || src.text === dst.text) continue;
    const { box } = src;
    const page = pages[box.page - 1];
    if (!page) continue;
    const bold = src.kind === "heading";
    const pad = 1.5;
    // Translations are often longer. Before shrinking the font, let the text use empty space to the
    // right — up to the page margin or the nearest block beside it (so multi-column pages never collide).
    const pageW = page.getWidth();
    const margin = Math.min(72, Math.max(24, box.x));
    let rightLimit = pageW - margin;
    for (const other of sourceBlocks) {
      if (other === src || !hasText(other) || !other.box || other.box.page !== box.page) continue;
      const o = other.box;
      const overlapsVertically = o.y < box.y + box.h && o.y + o.h > box.y;
      if (overlapsVertically && o.x >= box.x + box.w - 1) rightLimit = Math.min(rightLimit, o.x - 8);
    }
    const availableW = Math.max(box.w, rightLimit - box.x);
    page.drawRectangle({ x: box.x - pad, y: box.y - pad, width: availableW + pad * 2, height: box.h + pad * 2, color: rgb(1, 1, 1) });

    const text = dst.text;
    const width = Math.max(availableW, 40);
    if (fonts.covers(text) && !opts.rtl) {
      const font = bold ? fonts.bold : fonts.regular;
      let size = box.fontSize;
      let lines = wrapWithMeasure(text, width, (s) => font.widthOfTextAtSize(s, size));
      while (size > 4.5 && lines.length * size * 1.2 > box.h * 1.12 + size * 0.2) {
        size *= 0.92;
        lines = wrapWithMeasure(text, width, (s) => font.widthOfTextAtSize(s, size));
      }
      let y = box.y + box.h - size;
      for (const line of lines) {
        page.drawText(line, { x: box.x, y, size, font, color: rgb(0.1, 0.1, 0.12) });
        y -= size * 1.2;
      }
    } else {
      // Complex scripts / RTL: let the browser shape the text, place it as a crisp image.
      rasterized++;
      let size = box.fontSize;
      const cssFont = (s: number) => `${bold ? 700 : 400} ${s * RASTER_SCALE}px "Noto Sans", "Nirmala UI", "Segoe UI", system-ui, sans-serif`;
      const measure = (s: number) => (t: string) => {
        ctx.font = cssFont(s);
        return ctx.measureText(t).width / RASTER_SCALE;
      };
      let lines = wrapWithMeasure(text, width, measure(size));
      while (size > 4.5 && lines.length * size * 1.35 > box.h * 1.12 + size * 0.3) {
        size *= 0.92;
        lines = wrapWithMeasure(text, width, measure(size));
      }
      const lineH = size * 1.35;
      const hPt = Math.max(lines.length * lineH, box.h);
      canvas.width = Math.ceil(width * RASTER_SCALE);
      canvas.height = Math.ceil(hPt * RASTER_SCALE);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = cssFont(size);
      ctx.fillStyle = "#1a1a1f";
      ctx.textBaseline = "top";
      ctx.direction = opts.rtl ? "rtl" : "ltr";
      ctx.textAlign = opts.rtl ? "right" : "left";
      lines.forEach((l, li) => ctx.fillText(l, opts.rtl ? canvas.width : 0, li * lineH * RASTER_SCALE + size * 0.1 * RASTER_SCALE));
      const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
      if (png) {
        const img = await pdf.embedPng(await png.arrayBuffer());
        page.drawImage(img, { x: box.x, y: box.y + box.h - hPt, width, height: hPt });
      }
    }
  }
  const bytes = await pdf.save({ useObjectStreams: true });
  return { blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), rasterized };
}
