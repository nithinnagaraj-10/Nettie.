"use client";

import type JSZipType from "jszip";
import type { Block } from "./document";

/**
 * Translates a .docx *in place*: only the text inside runs is replaced, so styles, fonts,
 * colours, tables, images, headers/footers, numbering and page setup all stay exactly as
 * the author made them.
 *
 * Within a paragraph, consecutive runs with identical formatting are merged into one
 * group; when a paragraph mixes formats (e.g. a bold word), groups are sent to the
 * translator as <r1>…</r1> markers so the formatting lands on the right translated words.
 */
const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

interface RunGroup {
  texts: Element[]; // w:t elements of every run in the group
}

interface ParagraphUnit {
  id: string;
  part: string;
  p: Element;
  groups: RunGroup[];
  source: string; // tagged when groups > 1
  plain: string;
  style: string;
}

export interface DocxProject {
  zip: JSZipType;
  docs: Map<string, Document>;
  units: ParagraphUnit[];
  /** Simplified blocks for the side-by-side preview and clean-layout output. */
  blocks: Block[];
  unitBlockIndex: Map<string, number>;
}

function ownerParagraph(el: Element): Element | null {
  let n: Node | null = el.parentNode;
  while (n && !(n.nodeType === 1 && (n as Element).localName === "p" && (n as Element).namespaceURI === W)) n = n.parentNode;
  return n as Element | null;
}

function child(el: Element, name: string): Element | null {
  for (const c of Array.from(el.childNodes)) if (c.nodeType === 1 && (c as Element).localName === name && (c as Element).namespaceURI === W) return c as Element;
  return null;
}

const ser = () => new XMLSerializer();

function paragraphUnits(doc: Document, part: string, startId: number): ParagraphUnit[] {
  const units: ParagraphUnit[] = [];
  const paragraphs = Array.from(doc.getElementsByTagNameNS(W, "p"));
  paragraphs.forEach((p, i) => {
    const runs = Array.from(p.getElementsByTagNameNS(W, "r")).filter((r) => ownerParagraph(r) === p);
    const groups: (RunGroup & { key: string })[] = [];
    for (const r of runs) {
      const texts = Array.from(r.getElementsByTagNameNS(W, "t")).filter((t) => t.parentNode === r);
      if (!texts.length) continue;
      const rPr = child(r, "rPr");
      const key = rPr ? ser().serializeToString(rPr) : "";
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.texts.push(...texts);
      else groups.push({ key, texts });
    }
    const groupTexts = groups.map((g) => g.texts.map((t) => t.textContent ?? "").join(""));
    const plain = groupTexts.join("");
    if (!plain.trim()) return;
    const pPr = child(p, "pPr");
    const style = (pPr && child(pPr, "pStyle")?.getAttributeNS(W, "val")) || "";
    const meaningful = groups.filter((_, gi) => groupTexts[gi].trim());
    const source =
      meaningful.length > 1 ? groupTexts.map((t, gi) => (t ? `<r${gi + 1}>${t}</r${gi + 1}>` : "")).join("") : plain;
    units.push({ id: `${part}#${startId + i}`, part, p, groups, source, plain, style });
  });
  return units;
}

function setGroupText(g: RunGroup, text: string) {
  g.texts.forEach((t, i) => {
    t.textContent = i === 0 ? text : "";
    if (i === 0) t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");
  });
}

export function applyToUnit(u: ParagraphUnit, translated: string, rtl: boolean) {
  if (u.groups.length <= 1 || !/<r\d+>/.test(translated)) {
    u.groups.forEach((g, i) => setGroupText(g, i === 0 ? translated.replace(/<\/?r\d+>/g, "") : ""));
  } else {
    const assigned = new Map<number, string>();
    let leftovers = "";
    let lastIdx = 0;
    const re = /<r(\d+)>([\s\S]*?)<\/r\1>/g;
    let m: RegExpExecArray | null;
    let cursor = 0;
    while ((m = re.exec(translated))) {
      const between = translated.slice(cursor, m.index).replace(/<\/?r\d+>/g, "");
      const idx = Number(m[1]) - 1;
      if (between) {
        if (lastIdx > 0 || assigned.size) assigned.set(lastIdx, (assigned.get(lastIdx) ?? "") + between);
        else leftovers += between;
      }
      if (idx >= 0 && idx < u.groups.length) {
        assigned.set(idx, (assigned.get(idx) ?? "") + m[2]);
        lastIdx = idx;
      }
      cursor = re.lastIndex;
    }
    const tail = translated.slice(cursor).replace(/<\/?r\d+>/g, "");
    if (tail) assigned.set(lastIdx, (assigned.get(lastIdx) ?? "") + tail);
    u.groups.forEach((g, i) => setGroupText(g, (i === 0 ? leftovers : "") + (assigned.get(i) ?? "")));
  }

  if (rtl) {
    const doc = u.p.ownerDocument;
    let pPr = child(u.p, "pPr");
    if (!pPr) {
      pPr = doc.createElementNS(W, "w:pPr");
      u.p.insertBefore(pPr, u.p.firstChild);
    }
    if (!child(pPr, "bidi")) pPr.appendChild(doc.createElementNS(W, "w:bidi"));
  }
}

const PARTS = /^word\/(document|footnotes|endnotes|header\d*|footer\d*)\.xml$/;

export async function openDocx(file: File): Promise<DocxProject> {
  const JSZip = (await import("jszip")).default;
  let zip: JSZipType;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error(`“${file.name}” isn't a valid .docx file. Older .doc files must be saved as .docx first.`);
  }
  if (!zip.file("word/document.xml")) {
    throw new Error(zip.file("EncryptionInfo") ? "This Word file is password-protected." : `“${file.name}” isn't a valid .docx file.`);
  }

  const docs = new Map<string, Document>();
  const units: ParagraphUnit[] = [];
  const names = Object.keys(zip.files).filter((n) => PARTS.test(n)).sort((a, b) => (a === "word/document.xml" ? -1 : b === "word/document.xml" ? 1 : a.localeCompare(b)));
  for (const name of names) {
    const xml = await zip.file(name)!.async("string");
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) continue;
    docs.set(name, doc);
    units.push(...paragraphUnits(doc, name, units.length));
  }

  // Preview blocks: body paragraphs only, with headings recognised by style name.
  const blocks: Block[] = [];
  const unitBlockIndex = new Map<string, number>();
  for (const u of units) {
    if (u.part !== "word/document.xml") continue;
    const h = /heading\s*([1-3])|^title$/i.exec(u.style);
    const listy = /list/i.test(u.style) || !!child(child(u.p, "pPr") ?? u.p, "numPr");
    unitBlockIndex.set(u.id, blocks.length);
    blocks.push(
      h
        ? { kind: "heading", level: (Number(h[1] ?? 1) as 1 | 2 | 3), text: u.plain }
        : listy
          ? { kind: "list-item", ordered: false, text: u.plain }
          : { kind: "paragraph", text: u.plain }
    );
  }
  return { zip, docs, units, blocks, unitBlockIndex };
}

/** Writes translations into the XML and returns a new .docx. */
export async function buildTranslatedDocx(project: DocxProject, translations: Map<string, string>, rtl: boolean, langTag: string): Promise<Blob> {
  for (const u of project.units) {
    const t = translations.get(u.id);
    if (t !== undefined) applyToUnit(u, t, rtl);
  }
  // Tell Word the document language, which picks correct fonts, hyphenation and spelling.
  for (const doc of project.docs.values()) {
    for (const lang of Array.from(doc.getElementsByTagNameNS(W, "lang"))) {
      lang.setAttributeNS(W, "w:val", langTag);
      lang.setAttributeNS(W, "w:bidi", langTag);
    }
  }
  for (const [name, doc] of project.docs) project.zip.file(name, ser().serializeToString(doc));
  return project.zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    compression: "DEFLATE",
  });
}
