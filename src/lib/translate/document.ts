/**
 * Format-independent document model used by the translator.
 * Every input (PDF, scan, image, DOCX, text) becomes a list of blocks; translation
 * replaces block text; output builders turn blocks back into DOCX/PDF/TXT.
 */

/** PDF-space rectangle (points, origin bottom-left) used to keep the original layout. */
export interface Box {
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
}

export type Block =
  | { kind: "heading"; level: 1 | 2 | 3; text: string; box?: Box }
  | { kind: "paragraph"; text: string; box?: Box }
  | { kind: "list-item"; ordered: boolean; text: string; box?: Box }
  | { kind: "footnote"; text: string; box?: Box }
  | { kind: "caption"; text: string; box?: Box }
  | { kind: "table"; rows: string[][] }
  | { kind: "page-break" };

export type TextBlock = Exclude<Block, { kind: "table" } | { kind: "page-break" }>;

export function hasText(b: Block): b is TextBlock {
  return b.kind !== "table" && b.kind !== "page-break";
}

export interface SegmentRef {
  id: string;
  text: string;
}

/** Text that never needs translating: numbers, symbols, codes. Saves cost and avoids mangling. */
export function isUntranslatable(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  if (/^[\d\s.,:;%$€£¥₹()\-+/*#=<>|_'"•·–—]+$/.test(t)) return true;
  if (/^(https?:\/\/|www\.)\S+$/i.test(t)) return true;
  if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(t)) return true;
  return false;
}

/** Collects every translatable string with a stable id. */
export function collectSegments(blocks: Block[]): SegmentRef[] {
  const out: SegmentRef[] = [];
  blocks.forEach((b, i) => {
    if (b.kind === "table") {
      b.rows.forEach((row, r) => row.forEach((cell, c) => !isUntranslatable(cell) && out.push({ id: `b${i}r${r}c${c}`, text: cell })));
    } else if (hasText(b) && !isUntranslatable(b.text)) {
      out.push({ id: `b${i}`, text: b.text });
    }
  });
  return out;
}

export function applyTranslations(blocks: Block[], translations: Map<string, string>): Block[] {
  return blocks.map((b, i) => {
    if (b.kind === "table") {
      return { ...b, rows: b.rows.map((row, r) => row.map((cell, c) => translations.get(`b${i}r${r}c${c}`) ?? cell)) };
    }
    if (hasText(b)) return { ...b, text: translations.get(`b${i}`) ?? b.text };
    return b;
  });
}

/** Groups segments into request-sized batches without splitting a segment. */
export function makeBatches<T extends { text: string }>(segments: T[], maxChars: number, maxCount: number): T[][] {
  const batches: T[][] = [];
  let cur: T[] = [];
  let size = 0;
  for (const s of segments) {
    if (cur.length && (size + s.text.length > maxChars || cur.length >= maxCount)) {
      batches.push(cur);
      cur = [];
      size = 0;
    }
    cur.push(s);
    size += s.text.length;
  }
  if (cur.length) batches.push(cur);
  return batches;
}

/** Very long single segments (rare: a wall of text) are split on sentence boundaries. */
export function splitLongSegment(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const parts: string[] = [];
  let cur = "";
  for (const sentence of text.match(/[^.!?।؟。]+[.!?।؟。]*\s*/g) ?? [text]) {
    if (cur && cur.length + sentence.length > max) {
      parts.push(cur);
      cur = "";
    }
    cur += sentence;
  }
  if (cur) parts.push(cur);
  return parts;
}

export function blocksToPlainText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.kind) {
        case "heading":
          return `${b.text}\n`;
        case "list-item":
          return `${b.ordered ? "-" : "•"} ${b.text}`;
        case "table":
          return b.rows.map((r) => r.join("\t")).join("\n");
        case "page-break":
          return "\n";
        default:
          return b.text;
      }
    })
    .join("\n\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}
