"use client";

import { extractPdfText } from "@/lib/pdfUtils";

export const TEXT_DOC_ACCEPT = ".pdf,.docx,.txt,.md";

/** Plain text from a PDF, Word (.docx), text or Markdown file — all in the browser. */
export async function extractDocumentText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    let pages;
    try {
      pages = await extractPdfText(file);
    } catch (err) {
      throw new Error(/password/i.test(String(err)) ? `“${file.name}” is password-protected.` : `“${file.name}” couldn't be read as a PDF.`);
    }
    const text = pages
      .map((p) =>
        p.richLines
          .map((l) => (l.gapBefore ? `\n${l.text}` : l.text))
          .join("\n")
      )
      .join("\n\n");
    if (text.replace(/\s/g, "").length < 50) {
      throw new Error(`“${file.name}” has no selectable text (it's probably a scanned PDF).`);
    }
    return text;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    try {
      const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      return value;
    } catch {
      throw new Error(`“${file.name}” isn't a valid .docx file. Save old .doc files as .docx first.`);
    }
  }
  if (name.endsWith(".txt") || name.endsWith(".md")) return file.text();
  throw new Error(`“${file.name}” isn't a supported file type.`);
}
