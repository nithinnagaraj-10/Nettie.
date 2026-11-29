"use client";

import { postJson, withRetry } from "@/lib/ai/client";
import { makeBatches, splitLongSegment, type SegmentRef } from "./document";
import { MAX_BATCH_CHARS, MAX_BATCH_SEGMENTS, type DocumentAnalysis, type Segment } from "./schema";

export interface TranslateProgress {
  doneChars: number;
  totalChars: number;
}

const CONCURRENCY = 3;

/**
 * Translates segments with the server API:
 *  1. one "analyze" call builds a glossary + style brief from a sample of the document;
 *  2. identical strings (running headers, repeated labels) are translated once;
 *  3. batches of ~8k chars run 3 at a time, each with the original text just before it
 *     as context, plus the shared glossary for consistent terminology.
 */
export async function analyzeDocument(
  segments: SegmentRef[],
  targetLanguage: string,
  sourceLanguage: string,
  signal?: AbortSignal
): Promise<DocumentAnalysis> {
  // Sample from the start, middle and end so the glossary covers the whole document.
  const texts = segments.map((s) => s.text);
  const third = Math.floor(texts.length / 3);
  const sample = [texts.slice(0, 60), texts.slice(third, third + 25), texts.slice(-15)]
    .flat()
    .join("\n")
    .slice(0, 12_000);
  const { analysis } = await withRetry(() =>
    postJson<{ analysis: DocumentAnalysis }>(
      "/api/translate",
      { action: "analyze", targetLanguage, sourceLanguage: sourceLanguage === "auto" ? undefined : sourceLanguage, sample },
      signal
    )
  );
  return analysis;
}

export async function translateSegments(
  segments: SegmentRef[],
  opts: {
    targetLanguage: string;
    sourceLanguage: string;
    analysis: DocumentAnalysis;
    signal?: AbortSignal;
    onProgress?: (p: TranslateProgress) => void;
  }
): Promise<Map<string, string>> {
  // Dedupe identical strings.
  const unique = new Map<string, string>(); // text -> canonical id
  for (const s of segments) if (!unique.has(s.text)) unique.set(s.text, s.id);

  // Split any oversized segment into parts so every batch fits the server limits.
  const parts: (Segment & { parent: string; index: number })[] = [];
  for (const [text, id] of unique) {
    splitLongSegment(text, MAX_BATCH_CHARS * 0.8).forEach((piece, index) => parts.push({ id: `${id}~${index}`, text: piece, parent: id, index }));
  }

  const batches = makeBatches(parts, MAX_BATCH_CHARS, MAX_BATCH_SEGMENTS);
  const totalChars = parts.reduce((n, p) => n + p.text.length, 0);
  let doneChars = 0;
  opts.onProgress?.({ doneChars, totalChars });

  const translatedParts = new Map<string, string>();
  const analysis = {
    documentType: opts.analysis.documentType,
    domain: opts.analysis.domain,
    tone: opts.analysis.tone,
    brief: opts.analysis.brief,
    glossary: opts.analysis.glossary,
  };

  let next = 0;
  const worker = async () => {
    while (next < batches.length) {
      const i = next++;
      const batch = batches[i];
      const previousContext = i > 0 ? batches[i - 1].map((p) => p.text).join("\n").slice(-1200) : undefined;
      const { translations } = await withRetry(() =>
        postJson<{ translations: { id: string; text: string }[] }>(
          "/api/translate",
          {
            action: "translate",
            sourceLanguage: opts.sourceLanguage,
            targetLanguage: opts.targetLanguage,
            analysis,
            previousContext,
            segments: batch.map(({ id, text }) => ({ id, text })),
          },
          opts.signal
        )
      );
      for (const t of translations) translatedParts.set(t.id, t.text);
      doneChars += batch.reduce((n, p) => n + p.text.length, 0);
      opts.onProgress?.({ doneChars, totalChars });
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, batches.length) }, worker));

  // Reassemble split segments, then fan out to every duplicate id.
  const byParent = new Map<string, string[]>();
  for (const p of parts) {
    const arr = byParent.get(p.parent) ?? [];
    arr[p.index] = translatedParts.get(p.id) ?? p.text;
    byParent.set(p.parent, arr);
  }
  const byText = new Map<string, string>();
  for (const [text, id] of unique) byText.set(text, (byParent.get(id) ?? [text]).join(" ").replace(/\s{2,}/g, " ").trim());

  return new Map(segments.map((s) => [s.id, byText.get(s.text) ?? s.text]));
}
