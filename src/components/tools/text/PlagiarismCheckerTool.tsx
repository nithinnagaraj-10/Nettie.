"use client";

import React, { useMemo, useRef, useState } from "react";
import { Download, ExternalLink, FileText, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { extractDocumentText, TEXT_DOC_ACCEPT } from "@/lib/extractDocumentText";
import { compareTexts, type SimilarityResult } from "@/lib/similarity";
import { findOnlineSources, type OnlineSource } from "@/lib/onlineSources";
import { baseName, downloadFile } from "@/lib/utils";

interface Source {
  id: string;
  name: string;
  text: string;
  url?: string;
  kind: "wikipedia" | "paper" | "own";
}

interface Report {
  name: string;
  text: string;
}

type Phase = "idle" | "reading" | "searching" | "done";

const COLORS = ["#F5D0A9", "#BFDBFE", "#C7E9C0", "#E9D5FF", "#FECACA", "#FDE68A", "#A7F3D0", "#DDD6FE", "#FBCFE8", "#BAE6FD"];
// Fixed, sensible defaults: 7-word matches, quotes and the references section don't count.
const OPTIONS = { shingleSize: 7, excludeQuotes: true, excludeReferences: true };

const words = (t: string) => (t.match(/\S+/g) ?? []).length;
const uid = () => Math.random().toString(36).slice(2, 10);

function band(percent: number) {
  if (percent < 10) return { label: "Low similarity", cls: "text-emerald-700 dark:text-emerald-400" };
  if (percent < 25) return { label: "Moderate similarity", cls: "text-amber-700 dark:text-amber-400" };
  return { label: "High similarity", cls: "text-red-700 dark:text-red-400" };
}

async function buildPdfReport(report: Report, sources: Source[], r: SimilarityResult, queried: number): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import("docx");
  const byId = new Map(sources.map((s) => [s.id, s]));
  const matched = r.sources.filter((s) => s.percent > 0);
  const children = [
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Similarity report")] }),
    new Paragraph({ children: [new TextRun({ text: `Document: ${report.name}`, bold: true })] }),
    new Paragraph({ children: [new TextRun(`Checked on ${new Date().toLocaleString()} with NETTIE. Plagiarism Checker`)] }),
    new Paragraph({ children: [new TextRun(`Words checked: ${r.totalWords.toLocaleString()}`)] }),
    new Paragraph({ children: [new TextRun({ text: `Overall similarity: ${r.percent}%`, bold: true, size: 28 })] }),
    new Paragraph({ children: [new TextRun(`Matching text without quotation marks or citation: ${r.uncitedPercent}%`)] }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Searched Wikipedia and the OpenAlex research-paper index for ${queried} sentences from the document${
            sources.some((s) => s.kind === "own") ? ", and compared it with the files you added" : ""
          }. Other websites, full-text papers and private databases (like Turnitin's) are not covered.`,
          italics: true,
        }),
      ],
    }),
    new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Matching sources")] }),
    ...(matched.length
      ? matched.map((s) => new Paragraph({ text: `${s.name} — ${s.percent}%${byId.get(s.sourceId)?.url ? ` — ${byId.get(s.sourceId)!.url}` : ""}`, bullet: { level: 0 } }))
      : [new Paragraph("No matching sources were found.")]),
    new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Matching passages")] }),
    ...(r.passages.length
      ? r.passages.flatMap((p, i) => [
          new Paragraph({
            children: [
              new TextRun({ text: `${i + 1}. ${byId.get(p.sourceId)?.name ?? "Source"} · ${p.wordCount} words · `, bold: true }),
              new TextRun({ text: p.quoted ? "Quoted" : p.cited ? "Cited" : "Needs citation or rewriting", bold: true }),
            ],
          }),
          new Paragraph({ children: [new TextRun({ text: report.text.slice(p.start, p.end), italics: true })] }),
        ])
      : [new Paragraph("No matching passages were found.")]),
  ];
  const doc = new Document({ creator: "NETTIE.", title: `Similarity report — ${report.name}`, sections: [{ children }] });
  const docx = await Packer.toBlob(doc);
  const { convertDocxToPdf } = await import("@/lib/docxToPdf");
  const { bytes } = await convertDocxToPdf(await docx.arrayBuffer(), `Similarity report — ${report.name}`);
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

export function PlagiarismCheckerTool() {
  const [report, setReport] = useState<Report | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [paste, setPaste] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [online, setOnline] = useState<Source[]>([]);
  const [own, setOwn] = useState<Source[]>([]);
  const [queried, setQueried] = useState(0);
  const [offline, setOffline] = useState(false);
  const [papersLimited, setPapersLimited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"document" | "passages">("document");
  const [ownName, setOwnName] = useState("");
  const [ownText, setOwnText] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const allSources = useMemo(() => [...online, ...own], [online, own]);
  const result = useMemo<SimilarityResult | null>(
    () => (report && phase === "done" ? compareTexts(report.text, allSources, OPTIONS) : null),
    [report, phase, allSources]
  );
  const colorOf = useMemo(() => {
    const map = new Map<string, string>();
    (result?.sources ?? []).filter((s) => s.percent > 0).forEach((s, i) => map.set(s.sourceId, COLORS[i % COLORS.length]));
    return map;
  }, [result]);
  const sourceById = useMemo(() => new Map(allSources.map((s) => [s.id, s])), [allSources]);

  const check = async (r: Report) => {
    setReport(r);
    setError(null);
    setOnline([]);
    setOffline(false);
    setPhase("searching");
    setProgress(0);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const found = await findOnlineSources(r.text, (p) => setProgress(p.total ? p.done / p.total : 1), controller.signal);
      setOnline(found.sources.map((s: OnlineSource) => ({ id: s.id, name: s.name, text: s.text, url: s.url, kind: s.kind })));
      setQueried(found.queried);
      setOffline(!found.reachable.wikipedia && !found.reachable.papers && !found.reachable.papersLimited);
      setPapersLimited(found.reachable.papersLimited);
      setPhase("done");
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError("The online search failed. Check your internet connection and try again.");
      setPhase("done");
    }
  };

  const readReport = async (files: File[]) => {
    setError(null);
    setPhase("reading");
    try {
      const text = await extractDocumentText(files[0]);
      if (words(text) < 20) throw new Error("This file has almost no text to check.");
      await check({ name: files[0].name, text });
    } catch (e) {
      setPhase("idle");
      setError(e instanceof Error ? e.message : "Couldn't read that file.");
    }
  };

  const addOwnFiles = async (files: File[]) => {
    setError(null);
    const added: Source[] = [];
    for (const f of files) {
      try {
        added.push({ id: uid(), name: f.name, text: await extractDocumentText(f), kind: "own" });
      } catch (e) {
        setError(e instanceof Error ? e.message : `Couldn't read ${f.name}.`);
      }
    }
    setOwn((s) => [...s, ...added]);
  };

  const reset = () => {
    abortRef.current?.abort();
    setReport(null);
    setOnline([]);
    setOwn([]);
    setPhase("idle");
    setError(null);
    setPaste("");
  };

  const highlighted = useMemo(() => {
    if (!report || !result) return null;
    const body = result.referencesStart !== null ? report.text.slice(0, result.referencesStart) : report.text;
    const out: React.ReactNode[] = [];
    let cursor = 0;
    result.passages.forEach((p, i) => {
      if (p.start > cursor) out.push(body.slice(cursor, p.start));
      out.push(
        <mark
          key={i}
          title={`${sourceById.get(p.sourceId)?.name ?? "Source"} — ${p.quoted ? "quoted" : p.cited ? "cited" : "needs citation"}`}
          style={{ backgroundColor: colorOf.get(p.sourceId) }}
          className={`rounded-sm px-0.5 text-ink ${p.cited ? "" : "underline decoration-red-600 decoration-2 underline-offset-4"}`}
        >
          {body.slice(p.start, p.end)}
        </mark>
      );
      cursor = p.end;
    });
    out.push(body.slice(cursor));
    if (result.referencesStart !== null) {
      out.push(
        <span key="refs" className="opacity-50">
          {report.text.slice(result.referencesStart)}
        </span>
      );
    }
    return out;
  }, [report, result, colorOf, sourceById]);

  const b = result ? band(result.percent) : null;
  const matchedSources = result?.sources.filter((s) => s.percent > 0) ?? [];

  // ---- Upload ----
  if (!report || phase === "reading") {
    return (
      <div className="space-y-4">
        {pasteMode ? (
          <div className="space-y-2">
            <textarea
              rows={10}
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
              aria-label="Report text"
              placeholder="Paste the text of your report…"
              className="w-full p-3 rounded-xl border border-line dark:border-line-dark bg-white dark:bg-coal text-sm leading-relaxed"
            />
            <div className="flex gap-2">
              <Button disabled={words(paste) < 20} onClick={() => check({ name: "Pasted text", text: paste })}>
                Check for plagiarism
              </Button>
              <Button variant="ghost" onClick={() => setPasteMode(false)}>
                Upload a file instead
              </Button>
            </div>
          </div>
        ) : (
          <>
            <UploadZone
              accept={TEXT_DOC_ACCEPT}
              maxSizeMB={200}
              onFilesSelected={readReport}
              label={phase === "reading" ? "Reading your report…" : "Drop your project report to check it"}
              sublabel="Mini or major project report, thesis or assignment. Checking starts right away."
            />
            <button type="button" onClick={() => setPasteMode(true)} className="text-xs text-muted dark:text-zinc-400 underline underline-offset-4">
              Or paste text instead
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
            {error}
          </p>
        )}
      </div>
    );
  }

  // ---- Checking / results ----
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-coal border border-line dark:border-line-dark">
        <div className="flex items-center gap-3 min-w-0">
          <FileText className="w-5 h-5 text-gold dark:text-gold-soft shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink dark:text-ivory truncate">{report.name}</p>
            <p className="text-xs text-muted dark:text-zinc-400">{words(report.text).toLocaleString()} words</p>
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={reset}>
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> New check
        </Button>
      </div>

      {phase === "searching" && (
        <div role="status" className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-6 space-y-3">
          <p className="text-sm font-semibold text-ink dark:text-ivory flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            Searching Wikipedia and research papers…
          </p>
          <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-ink dark:bg-ivory transition-[width] duration-300" style={{ width: `${Math.max(4, progress * 100)}%` }} />
          </div>
          <p className="text-xs text-muted dark:text-zinc-400">Usually under a minute. Only short phrases are searched — your report itself isn&apos;t uploaded.</p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
          {error}
        </p>
      )}

      {result && b && (
        <section aria-label="Results" className="fade-up space-y-5">
          {offline && (
            <p role="alert" className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl">
              Couldn&apos;t reach Wikipedia or the research-paper index, so only your own files (if any) were checked.
            </p>
          )}
          {papersLimited && !offline && (
            <p role="status" className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl">
              The research-paper search reached its free daily limit for your internet connection, so papers were only
              partly checked. Wikipedia was checked fully. Try again tomorrow for a full paper check.
            </p>
          )}
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-5">
              <p className="text-xs text-muted dark:text-zinc-400">Overall similarity</p>
              <p className={`text-4xl font-bold mt-1 ${b.cls}`}>{result.percent}%</p>
              <p className={`text-xs font-semibold ${b.cls}`}>{b.label}</p>
              <p className="text-xs text-muted dark:text-zinc-400 mt-3">
                {result.matchedWords.toLocaleString()} of {result.totalWords.toLocaleString()} words match
              </p>
              <p className="text-xs text-ink dark:text-ivory mt-1">
                <span className="font-semibold">{result.uncitedPercent}%</span> without quotes or a citation
              </p>
            </div>
            <div className="sm:col-span-2 rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-5 space-y-3">
              <p className="text-xs text-muted dark:text-zinc-400">Matching sources</p>
              {matchedSources.length === 0 ? (
                <p className="text-sm text-ink dark:text-ivory">No copied text found in the sources searched.</p>
              ) : (
                <ul className="space-y-2.5">
                  {matchedSources.map((s) => {
                    const src = sourceById.get(s.sourceId);
                    return (
                      <li key={s.sourceId} className="space-y-1">
                        <div className="flex justify-between gap-3 text-xs">
                          <span className="flex items-center gap-2 min-w-0 text-ink dark:text-ivory">
                            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: colorOf.get(s.sourceId) }} aria-hidden="true" />
                            {src?.url ? (
                              <a href={src.url} target="_blank" rel="noopener noreferrer nofollow" className="truncate hover:underline inline-flex items-center gap-1">
                                {s.name} <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="truncate">{s.name}</span>
                            )}
                          </span>
                          <span className="font-semibold text-ink dark:text-ivory">{s.percent}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                          <div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, s.percent)}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-lg bg-sand dark:bg-zinc-800 text-xs font-semibold" role="group" aria-label="Result view">
              {(["document", "passages"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1 rounded-md ${view === v ? "bg-white dark:bg-coal text-ink dark:text-ivory shadow-xs" : "text-muted"}`}
                >
                  {v === "document" ? "Highlighted report" : `Matches (${result.passages.length})`}
                </button>
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="ml-auto"
              isLoading={pdfBusy}
              onClick={async () => {
                setPdfBusy(true);
                try {
                  downloadFile(await buildPdfReport(report, allSources, result, queried), `${baseName(report.name)}-similarity-report.pdf`);
                } catch {
                  setError("Couldn't create the PDF report.");
                } finally {
                  setPdfBusy(false);
                }
              }}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" /> Download PDF report
            </Button>
          </div>

          {view === "document" ? (
            <div className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-5 sm:p-7 max-h-[70vh] overflow-y-auto">
              <p className="text-[11px] text-muted dark:text-zinc-400 mb-4">
                Highlight colour = source.{" "}
                <span className="underline decoration-red-600 decoration-2 underline-offset-4">Red underline</span> = no quotes or citation —
                quote it and cite the source, or rewrite it in your own words and cite it.
              </p>
              <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-800 dark:text-zinc-200">{highlighted}</div>
            </div>
          ) : (
            <ul className="space-y-3">
              {result.passages.length === 0 && <li className="text-sm text-muted">No matching passages were found.</li>}
              {result.passages.map((p, i) => {
                const src = sourceById.get(p.sourceId);
                return (
                  <li key={i} className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-4 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colorOf.get(p.sourceId) }} aria-hidden="true" />
                      <span className="font-semibold text-ink dark:text-ivory">{src?.name ?? "Source"}</span>
                      <span className="text-muted">· {p.wordCount} words</span>
                      <span className={`ml-auto font-semibold ${p.quoted || p.cited ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>
                        {p.quoted ? "Quoted" : p.cited ? "Cited" : "Needs citation or rewriting"}
                      </span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-3 text-sm leading-relaxed">
                      <div>
                        <p className="text-[11px] text-muted mb-1">In your report</p>
                        <p className="text-zinc-800 dark:text-zinc-200">{report.text.slice(p.start, p.end)}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-muted mb-1">In the source</p>
                        <p className="text-zinc-600 dark:text-zinc-400">{p.sourceExcerpt}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <details className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-4 group">
            <summary className="cursor-pointer text-sm font-semibold text-ink dark:text-ivory list-none flex items-center gap-2">
              <Plus className="w-4 h-4 transition-transform group-open:rotate-45" aria-hidden="true" />
              Also compare with your own files (optional)
            </summary>
            <div className="mt-4 space-y-3">
              <p className="text-xs text-muted dark:text-zinc-400">
                Add seniors&apos; reports, a classmate&apos;s report, or a website&apos;s text that the online search doesn&apos;t cover. Results update instantly.
              </p>
              {own.length > 0 && (
                <ul className="space-y-1.5">
                  {own.map((s) => (
                    <li key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-line dark:border-line-dark text-sm">
                      <span className="truncate flex-1 text-ink dark:text-ivory">{s.name}</span>
                      <button type="button" aria-label={`Remove ${s.name}`} onClick={() => setOwn((all) => all.filter((x) => x.id !== s.id))} className="p-1 text-zinc-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid lg:grid-cols-2 gap-4">
                <UploadZone accept={TEXT_DOC_ACCEPT} multiple maxSizeMB={200} onFilesSelected={addOwnFiles} label="Add files to compare" sublabel="PDF, Word or text." />
                <div className="space-y-2">
                  <input
                    value={ownName}
                    onChange={(e) => setOwnName(e.target.value)}
                    aria-label="Source name"
                    placeholder="Source name or website (optional)"
                    className="w-full h-10 px-3 rounded-xl border border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900 text-sm"
                  />
                  <textarea
                    rows={4}
                    value={ownText}
                    onChange={(e) => setOwnText(e.target.value)}
                    aria-label="Source text"
                    placeholder="…or paste text from a web page"
                    className="w-full p-3 rounded-xl border border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900 text-sm"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={words(ownText) < 10}
                    onClick={() => {
                      setOwn((s) => [...s, { id: uid(), name: ownName.trim() || `Pasted text ${s.length + 1}`, text: ownText, kind: "own" }]);
                      setOwnName("");
                      setOwnText("");
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add pasted text
                  </Button>
                </div>
              </div>
            </div>
          </details>

          <p className="text-[11px] text-muted dark:text-zinc-400">
            Checked {queried} sentences against Wikipedia and the abstracts of ~250 million research papers (OpenAlex)
            {own.length ? `, plus ${own.length} file${own.length === 1 ? "" : "s"} you added` : ""}. Other websites, full-text papers and
            Turnitin&apos;s private database aren&apos;t covered, so your college&apos;s score may differ. Quoted text and the references section aren&apos;t counted.
          </p>
        </section>
      )}
    </div>
  );
}
