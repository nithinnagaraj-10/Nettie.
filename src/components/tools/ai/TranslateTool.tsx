"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Columns2,
  Download,
  FileImage,
  FileText,
  FileType2,
  Languages,
  LayoutTemplate,
  Loader2,
  Package,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { LanguageSelect, recallLanguage, rememberLanguage } from "@/components/ai/LanguageSelect";
import { ApiError, postForm, withRetry } from "@/lib/ai/client";
import { guessUserLanguage, LANGUAGE_BY_CODE, languageName } from "@/lib/ai/languages";
import { baseName, downloadFile, formatBytes } from "@/lib/utils";
import { applyTranslations, collectSegments, hasText, type Block, type SegmentRef } from "@/lib/translate/document";
import { analyzeDocument, translateSegments } from "@/lib/translate/pipeline";
import type { DocumentAnalysis, OcrResult } from "@/lib/translate/schema";

type Kind = "pdf" | "docx" | "image" | "text";
type Status = "queued" | "reading" | "ocr" | "analyzing" | "translating" | "building" | "done" | "error" | "cancelled";
type Layout = "original" | "clean";

interface Outputs {
  pdf: Blob;
  docx: Blob;
  txt: Blob;
  pdfMode: "overlay" | "clean";
}

interface Job {
  id: string;
  file: File;
  kind: Kind;
  status: Status;
  progress: number;
  detail: string;
  sourceBlocks?: Block[];
  translatedBlocks?: Block[];
  analysis?: DocumentAnalysis;
  outputs?: Outputs;
  notes: string[];
  error?: string;
}

const ACCEPT = ".pdf,.docx,.txt,.md,.jpg,.jpeg,.png,.webp,.gif,.bmp";
const MAX_FILES = 10;

function kindOf(file: File): Kind | null {
  const n = file.name.toLowerCase();
  if (n.endsWith(".pdf")) return "pdf";
  if (n.endsWith(".docx")) return "docx";
  if (/\.(txt|md)$/.test(n)) return "text";
  if (/\.(jpe?g|png|webp|gif|bmp)$/.test(n)) return "image";
  return null;
}

const KIND_ICON = { pdf: FileText, docx: FileType2, image: FileImage, text: FileText };

const STATUS_LABEL: Record<Status, string> = {
  queued: "Waiting",
  reading: "Reading the document",
  ocr: "Recognising text (OCR)",
  analyzing: "Understanding the document",
  translating: "Translating",
  building: "Typesetting the translation",
  done: "Done",
  error: "Failed",
  cancelled: "Cancelled",
};

async function ocrImage(blob: Blob, languageHint: string, signal: AbortSignal): Promise<OcrResult> {
  const form = new FormData();
  form.append("image", blob, "page.jpg");
  form.append("languageHint", languageHint);
  const { ocr } = await withRetry(() => postForm<{ ocr: OcrResult }>("/api/ocr", form, signal));
  return ocr;
}

export function TranslateTool() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [target, setTarget] = useState(() => recallLanguage() ?? guessUserLanguage());
  const [source, setSource] = useState("auto");
  const [layout, setLayout] = useState<Layout>("original");
  const [running, setRunning] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"side" | "original" | "translated">("side");
  const abortRef = useRef<AbortController | null>(null);
  const targetLang = LANGUAGE_BY_CODE.get(target);

  const update = (id: string, patch: Partial<Job> | ((j: Job) => Partial<Job>)) =>
    setJobs((all) => all.map((j) => (j.id === id ? { ...j, ...(typeof patch === "function" ? patch(j) : patch) } : j)));

  const addFiles = (files: File[]) => {
    const rejected: string[] = [];
    const next: Job[] = [];
    for (const f of files) {
      const kind = kindOf(f);
      if (!kind) {
        rejected.push(f.name);
        continue;
      }
      next.push({ id: `${f.name}-${f.size}-${f.lastModified}-${Math.random().toString(36).slice(2, 7)}`, file: f, kind, status: "queued", progress: 0, detail: "", notes: [] });
    }
    setJobs((all) => [...all, ...next].slice(0, MAX_FILES));
    setNotice(
      rejected.length
        ? `Not supported: ${rejected.join(", ")}.`
        : jobs.length + next.length > MAX_FILES
          ? `Up to ${MAX_FILES} files at a time; extra files were skipped.`
          : null
    );
  };

  async function processJob(job: Job, signal: AbortSignal) {
    const lang = LANGUAGE_BY_CODE.get(target)!;
    const title = `${baseName(job.file.name)} (${lang.name})`;
    const notes: string[] = [];
    let blocks: Block[] = [];
    let segments: SegmentRef[] = [];
    let pdfBytes: ArrayBuffer | null = null;
    let ocrUsed = false;
    let docxProject: Awaited<ReturnType<typeof import("@/lib/translate/docxInPlace").openDocx>> | null = null;

    // 1 — Read
    update(job.id, { status: "reading", progress: 0.02, detail: "" });
    const ex = await import("@/lib/translate/extractors");
    if (job.kind === "pdf") {
      const { pages, bytes } = await ex.extractPdf(job.file, (d, t) => update(job.id, { progress: 0.02 + 0.08 * (d / t), detail: `Page ${d} of ${t}` }));
      pdfBytes = bytes;
      const scanned = pages.filter((p) => p.needsOcr);
      if (scanned.length) {
        ocrUsed = true;
        let done = 0;
        update(job.id, { status: "ocr", detail: `0 of ${scanned.length} scanned pages` });
        const queue = [...scanned];
        await Promise.all(
          Array.from({ length: Math.min(2, queue.length) }, async () => {
            while (queue.length) {
              const page = queue.shift()!;
              const img = await ex.renderPdfPageForOcr(bytes, page.index);
              const ocr = await ocrImage(img, source, signal);
              page.blocks = ex.ocrToBlocks(ocr);
              if (ocr.confidence === "low") notes.push(`Page ${page.index} was hard to read${ocr.handwriting ? " (handwriting)" : ""}; check it carefully.`);
              done++;
              update(job.id, { progress: 0.1 + 0.25 * (done / scanned.length), detail: `${done} of ${scanned.length} scanned pages` });
            }
          })
        );
      }
      blocks = pages.flatMap((p, i) => (i > 0 ? [{ kind: "page-break" } as Block, ...p.blocks] : p.blocks));
    } else if (job.kind === "image") {
      ocrUsed = true;
      update(job.id, { status: "ocr", detail: "Reading the image" });
      const ocr = await ocrImage(await ex.prepareImageForOcr(job.file), source, signal);
      blocks = ex.ocrToBlocks(ocr);
      if (ocr.confidence !== "high") notes.push(`Parts of this image were hard to read${ocr.handwriting ? " (handwriting)" : ""}; check the result carefully.`);
    } else if (job.kind === "docx") {
      const { openDocx } = await import("@/lib/translate/docxInPlace");
      docxProject = await openDocx(job.file);
      blocks = docxProject.blocks;
    } else {
      blocks = ex.textToBlocks(await job.file.text());
    }

    segments = docxProject ? docxProject.units.map((u) => ({ id: u.id, text: u.source })) : collectSegments(blocks);
    segments = segments.filter((s) => s.text.trim());
    if (segments.length === 0) {
      throw new Error(ocrUsed ? "No readable text was found in this file." : "This file has no text to translate.");
    }
    update(job.id, { sourceBlocks: blocks });

    // 2 — Analyse (language, glossary, tone)
    update(job.id, { status: "analyzing", progress: 0.38, detail: "" });
    const analysis = await analyzeDocument(segments, target, source, signal);
    const detected = analysis.sourceLanguage?.split("-")[0];
    if (detected && detected === target.split("-")[0] && source === "auto") {
      notes.push(`This document already seems to be in ${lang.name}.`);
    }
    update(job.id, { analysis });

    // 3 — Translate
    update(job.id, { status: "translating", progress: 0.4 });
    const translations = await translateSegments(segments, {
      targetLanguage: target,
      sourceLanguage: source === "auto" ? analysis.sourceLanguage || "auto" : source,
      analysis,
      signal,
      onProgress: ({ doneChars, totalChars }) =>
        update(job.id, { progress: 0.4 + 0.5 * (totalChars ? doneChars / totalChars : 1), detail: `${Math.round((doneChars / Math.max(totalChars, 1)) * 100)}%` }),
    });

    // 4 — Build outputs
    update(job.id, { status: "building", progress: 0.92, detail: "" });
    const builders = await import("@/lib/translate/builders");
    let translatedBlocks: Block[];
    let docx: Blob;
    let pdf: Blob;
    let pdfMode: Outputs["pdfMode"] = "clean";

    if (docxProject) {
      const strip = (s: string) => s.replace(/<\/?r\d+>/g, "");
      translatedBlocks = docxProject.blocks.map((b) => ({ ...b }));
      for (const u of docxProject.units) {
        const bi = docxProject.unitBlockIndex.get(u.id);
        const t = translations.get(u.id);
        if (bi !== undefined && t !== undefined && hasText(translatedBlocks[bi])) (translatedBlocks[bi] as { text: string }).text = strip(t);
      }
      if (layout === "original") {
        const { buildTranslatedDocx } = await import("@/lib/translate/docxInPlace");
        docx = await buildTranslatedDocx(docxProject, translations, !!lang.rtl, target);
      } else {
        docx = await builders.buildCleanDocx(translatedBlocks, { title, rtl: !!lang.rtl, langTag: target });
      }
      pdf = await builders.docxToPdfBlob(docx, title);
    } else {
      translatedBlocks = applyTranslations(blocks, translations);
      docx = await builders.buildCleanDocx(translatedBlocks, { title, rtl: !!lang.rtl, langTag: target });
      if (job.kind === "pdf" && layout === "original" && pdfBytes && !ocrUsed) {
        const overlay = await builders.buildOverlayPdf(pdfBytes, blocks, translatedBlocks, { rtl: !!lang.rtl, title });
        pdf = overlay.blob;
        pdfMode = "overlay";
      } else {
        if (job.kind === "pdf" && layout === "original" && ocrUsed) {
          notes.push("Scanned pages can't keep their exact layout, so the PDF uses a clean layout.");
        }
        pdf = await builders.docxToPdfBlob(docx, title);
      }
    }

    update(job.id, {
      status: "done",
      progress: 1,
      detail: "",
      translatedBlocks,
      notes,
      outputs: { pdf, docx, txt: builders.buildTxt(translatedBlocks), pdfMode },
    });
    setPreviewId((p) => p ?? job.id);
  }

  const start = async () => {
    const pending = jobs.filter((j) => j.status === "queued" || j.status === "error" || j.status === "cancelled");
    if (!pending.length) return;
    rememberLanguage(target);
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    for (const job of pending) {
      if (controller.signal.aborted) break;
      update(job.id, { status: "reading", error: undefined, notes: [], outputs: undefined, translatedBlocks: undefined });
      try {
        await processJob(job, controller.signal);
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          update(job.id, { status: "cancelled", detail: "" });
          break;
        }
        console.error(err);
        update(job.id, { status: "error", error: err instanceof ApiError || err instanceof Error ? err.message : "Translation failed." });
        if (err instanceof ApiError && (err.code === "daily_limit" || err.code === "ai_not_configured")) break;
      }
    }
    setRunning(false);
  };

  const cancel = () => abortRef.current?.abort();

  const doneJobs = jobs.filter((j) => j.status === "done" && j.outputs);
  const preview = jobs.find((j) => j.id === previewId && j.translatedBlocks);
  const hasPdf = jobs.some((j) => j.kind === "pdf" || j.kind === "docx");

  const downloadAll = async () => {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    for (const j of doneJobs) {
      const name = `${baseName(j.file.name)}.${target}`;
      zip.file(`${name}.pdf`, j.outputs!.pdf);
      zip.file(`${name}.docx`, j.outputs!.docx);
    }
    downloadFile(await zip.generateAsync({ type: "blob" }), `translated-${target}.zip`);
  };

  const previewRows = useMemo(() => {
    if (!preview?.sourceBlocks || !preview.translatedBlocks) return [];
    return preview.sourceBlocks
      .map((b, i) => ({ src: b, dst: preview.translatedBlocks![i] }))
      .filter((r) => r.src.kind !== "page-break")
      .slice(0, 250);
  }, [preview]);

  return (
    <div className="space-y-6">
      {/* Settings */}
      <div className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-4 sm:p-6 space-y-5 shadow-2xs">
        <div className="grid sm:grid-cols-[1fr_auto_1fr] items-end gap-3">
          <LanguageSelect label="From" value={source} onChange={setSource} allowAuto />
          <ArrowRight className="hidden sm:block w-4 h-4 mb-3.5 text-muted" aria-hidden="true" />
          <LanguageSelect label="Translate to" value={target} onChange={setTarget} />
        </div>

        {hasPdf && (
          <fieldset className="space-y-2">
            <legend className="text-[11px] font-bold uppercase tracking-wider text-muted dark:text-zinc-400">Layout</legend>
            <div className="grid sm:grid-cols-2 gap-2">
              {(
                [
                  { id: "original", icon: LayoutTemplate, title: "Keep original layout", desc: "Same pages, fonts and formatting. Best for forms, letters and designed documents." },
                  { id: "clean", icon: Sparkles, title: "Clean professional layout", desc: "Freshly typeset for easy reading. Best when the translation is much longer." },
                ] as const
              ).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={layout === o.id}
                  onClick={() => setLayout(o.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    layout === o.id ? "border-ink dark:border-ivory bg-ivory/70 dark:bg-zinc-800 ring-1 ring-ink dark:ring-ivory" : "border-line dark:border-line-dark hover:border-zinc-400"
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-bold text-ink dark:text-ivory">
                    <o.icon className="w-4 h-4 text-gold dark:text-gold-soft" aria-hidden="true" /> {o.title}
                  </span>
                  <span className="block mt-1 text-xs text-muted dark:text-zinc-400 leading-relaxed">{o.desc}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <UploadZone
          accept={ACCEPT}
          multiple
          maxSizeMB={50}
          onFilesSelected={addFiles}
          label={jobs.length ? "Add more files" : "Drop documents or images to translate"}
          sublabel="PDF (including scans), Word, photos, screenshots and text files. Up to 10 at once."
        />
        {notice && (
          <p role="alert" className="text-xs text-amber-700 dark:text-amber-300">
            {notice}
          </p>
        )}
      </div>

      {/* Queue */}
      {jobs.length > 0 && (
        <section aria-label="Files" className="space-y-3">
          <ul className="space-y-2">
            {jobs.map((j) => {
              const Icon = KIND_ICON[j.kind];
              const active = !["queued", "done", "error", "cancelled"].includes(j.status);
              return (
                <li key={j.id} className="fade-up rounded-xl border border-line dark:border-line-dark bg-white dark:bg-coal p-3.5 sm:p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-ivory dark:bg-zinc-800 shrink-0">
                      <Icon className="w-5 h-5 text-ink dark:text-ivory" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink dark:text-ivory truncate">{j.file.name}</p>
                      <p className="text-xs text-muted dark:text-zinc-400 flex items-center gap-1.5" aria-live="polite">
                        {active && <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />}
                        {j.status === "done" && <Check className="w-3 h-3 text-gold dark:text-gold-soft" aria-hidden="true" />}
                        {j.status === "error" ? <span className="text-red-600 dark:text-red-400">{j.error}</span> : STATUS_LABEL[j.status]}
                        {j.detail && active ? ` · ${j.detail}` : ""}
                        {j.status === "queued" ? ` · ${formatBytes(j.file.size)}` : ""}
                        {j.analysis && j.status === "done" ? ` · from ${j.analysis.sourceLanguageName || languageName(j.analysis.sourceLanguage)}` : ""}
                      </p>
                    </div>
                    {!running && j.status !== "done" && (
                      <button type="button" aria-label={`Remove ${j.file.name}`} onClick={() => setJobs((all) => all.filter((x) => x.id !== j.id))} className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {active && (
                    <div className="mt-3 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden" role="progressbar" aria-valuenow={Math.round(j.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full bg-ink dark:bg-ivory transition-[width] duration-500 ease-out" style={{ width: `${Math.max(3, j.progress * 100)}%` }} />
                    </div>
                  )}

                  {j.status === "done" && j.outputs && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Button size="sm" onClick={() => downloadFile(j.outputs!.pdf, `${baseName(j.file.name)}.${target}.pdf`)}>
                        <Download className="w-3.5 h-3.5" aria-hidden="true" /> PDF
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => downloadFile(j.outputs!.docx, `${baseName(j.file.name)}.${target}.docx`)}>
                        Word
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => downloadFile(j.outputs!.txt, `${baseName(j.file.name)}.${target}.txt`)}>
                        Text
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setPreviewId(j.id)} aria-pressed={previewId === j.id}>
                        <Columns2 className="w-3.5 h-3.5" aria-hidden="true" /> Compare
                      </Button>
                      {j.outputs.pdfMode === "overlay" && <span className="text-[11px] text-muted dark:text-zinc-400">PDF keeps the original layout</span>}
                    </div>
                  )}
                  {j.notes.length > 0 && j.status === "done" && (
                    <ul className="mt-2 space-y-1">
                      {j.notes.map((n) => (
                        <li key={n} className="text-[11px] text-amber-700 dark:text-amber-300 flex gap-1.5">
                          <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" /> {n}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            {running ? (
              <Button variant="outline" onClick={cancel}>
                <X className="w-4 h-4" aria-hidden="true" /> Stop
              </Button>
            ) : (
              jobs.some((j) => ["queued", "error", "cancelled"].includes(j.status)) && (
                <Button size="lg" onClick={start}>
                  <Languages className="w-4 h-4" aria-hidden="true" />
                  {jobs.some((j) => j.status === "error") ? "Retry" : "Translate"} to {targetLang?.name}
                </Button>
              )
            )}
            {doneJobs.length > 1 && (
              <Button variant="outline" onClick={downloadAll}>
                <Package className="w-4 h-4" aria-hidden="true" /> Download all (ZIP)
              </Button>
            )}
            {!running && doneJobs.length > 0 && (
              <Button
                variant="ghost"
                onClick={() => {
                  setJobs([]);
                  setPreviewId(null);
                }}
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" /> Start over
              </Button>
            )}
          </div>
        </section>
      )}

      {/* Side-by-side preview */}
      {preview && previewRows.length > 0 && (
        <section aria-label="Compare original and translation" className="fade-up rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-line dark:border-line-dark bg-ivory/50 dark:bg-zinc-900/60">
            <p className="text-xs font-bold text-ink dark:text-ivory truncate">{preview.file.name}</p>
            <div className="inline-flex p-0.5 rounded-lg bg-sand dark:bg-zinc-800 text-[11px] font-bold" role="group" aria-label="Preview mode">
              {(["side", "original", "translated"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={previewMode === m}
                  onClick={() => setPreviewMode(m)}
                  className={`px-2.5 py-1 rounded-md ${previewMode === m ? "bg-white dark:bg-coal text-ink dark:text-ivory shadow-xs" : "text-muted"} ${m === "side" ? "hidden md:inline" : ""}`}
                >
                  {m === "side" ? "Side by side" : m === "original" ? "Original" : "Translation"}
                </button>
              ))}
            </div>
          </div>
          <div className="max-h-[70vh] overflow-y-auto divide-y divide-line/60 dark:divide-line-dark/60">
            {previewRows.map(({ src, dst }, i) => (
              <div key={i} className={`grid gap-4 px-4 sm:px-6 py-3 ${previewMode === "side" ? "md:grid-cols-2" : ""}`}>
                {(previewMode !== "translated") && <PreviewBlock block={src} className={previewMode === "side" ? "hidden md:block text-muted dark:text-zinc-400" : ""} />}
                {(previewMode !== "original") && <PreviewBlock block={dst} lang={target} rtl={!!targetLang?.rtl} />}
              </div>
            ))}
          </div>
          {preview.sourceBlocks && preview.sourceBlocks.length > 250 && (
            <p className="px-6 py-3 text-[11px] text-muted border-t border-line dark:border-line-dark">Showing the first 250 sections. Download the file for the full translation.</p>
          )}
        </section>
      )}
    </div>
  );
}

function PreviewBlock({ block, lang, rtl, className = "" }: { block: Block; lang?: string; rtl?: boolean; className?: string }) {
  const common = { lang, dir: rtl ? "rtl" : undefined, className: `min-w-0 break-words ${className}` };
  switch (block.kind) {
    case "heading":
      return <p {...common} className={`${common.className} font-bold ${block.level === 1 ? "text-lg" : "text-base"} text-ink dark:text-ivory`}>{block.text}</p>;
    case "list-item":
      return <p {...common} className={`${common.className} text-sm leading-relaxed ps-4 relative before:content-['•'] before:absolute before:start-0`}>{block.text}</p>;
    case "table":
      return (
        <div {...common}>
          <table className="w-full text-xs border-collapse">
            <tbody>
              {block.rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className={`border border-line dark:border-line-dark px-2 py-1 align-top ${ri === 0 ? "font-semibold" : ""}`}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "page-break":
      return null;
    default:
      return <p {...common} className={`${common.className} text-sm leading-relaxed ${block.kind !== "paragraph" ? "text-xs italic" : ""}`}>{block.text}</p>;
  }
}
