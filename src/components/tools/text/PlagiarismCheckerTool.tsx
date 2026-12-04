"use client";

import React, { useMemo, useState } from "react";
import { Download, FileText, Plus, RotateCcw, Trash2 } from "lucide-react";
import { UploadZone } from "@/components/ui/UploadZone";
import { Button } from "@/components/ui/Button";
import { extractDocumentText, TEXT_DOC_ACCEPT } from "@/lib/extractDocumentText";
import { compareTexts, type SimilarityResult, type SourceDoc } from "@/lib/similarity";
import { baseName, downloadFile } from "@/lib/utils";

interface NamedText {
  id: string;
  name: string;
  text: string;
}

const MAX_SOURCES = 20;
const COLORS = ["#F5D0A9", "#BFDBFE", "#C7E9C0", "#E9D5FF", "#FECACA", "#FDE68A", "#A7F3D0", "#DDD6FE"];
const SENSITIVITY = [
  { value: 5, label: "Strict — 5-word matches" },
  { value: 7, label: "Standard — 7-word matches" },
  { value: 10, label: "Lenient — 10-word matches" },
];

const words = (t: string) => (t.match(/\S+/g) ?? []).length;
const uid = () => Math.random().toString(36).slice(2, 10);

function band(percent: number) {
  if (percent < 10) return { label: "Low similarity", cls: "text-emerald-700 dark:text-emerald-400", bar: "bg-emerald-600" };
  if (percent < 25) return { label: "Moderate similarity", cls: "text-amber-700 dark:text-amber-400", bar: "bg-amber-500" };
  return { label: "High similarity", cls: "text-red-700 dark:text-red-400", bar: "bg-red-600" };
}

async function buildPdfReport(report: NamedText, sources: NamedText[], r: SimilarityResult): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import("docx");
  const nameOf = (id: string) => sources.find((s) => s.id === id)?.name ?? "Source";
  const children = [
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Similarity report")] }),
    new Paragraph({ children: [new TextRun({ text: `Document: ${report.name}`, bold: true })] }),
    new Paragraph({ children: [new TextRun(`Checked on ${new Date().toLocaleString()} with NETTIE. Plagiarism Checker`)] }),
    new Paragraph({ children: [new TextRun(`Words checked: ${r.totalWords.toLocaleString()} · Sources compared: ${sources.length}`)] }),
    new Paragraph({ children: [new TextRun({ text: `Overall similarity: ${r.percent}%`, bold: true, size: 28 })] }),
    new Paragraph({ children: [new TextRun(`Matching text without quotation marks or citation: ${r.uncitedPercent}%`)] }),
    new Paragraph({
      children: [
        new TextRun({
          text: "This report only compares the document with the sources listed below. It does not search the internet or other databases.",
          italics: true,
        }),
      ],
    }),
    new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Sources")] }),
    ...r.sources.map((s) => new Paragraph({ text: `${s.name} — ${s.percent}% (${s.matchedWords} words)`, bullet: { level: 0 } })),
    new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Matching passages")] }),
    ...(r.passages.length
      ? r.passages.flatMap((p, i) => [
          new Paragraph({
            children: [
              new TextRun({ text: `${i + 1}. ${nameOf(p.sourceId)} · ${p.wordCount} words · `, bold: true }),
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
  const [report, setReport] = useState<NamedText | null>(null);
  const [reportMode, setReportMode] = useState<"file" | "paste">("file");
  const [reportPaste, setReportPaste] = useState("");
  const [sources, setSources] = useState<NamedText[]>([]);
  const [pasteName, setPasteName] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [shingle, setShingle] = useState(7);
  const [excludeQuotes, setExcludeQuotes] = useState(true);
  const [excludeRefs, setExcludeRefs] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimilarityResult | null>(null);
  const [view, setView] = useState<"document" | "passages">("document");

  const colorOf = useMemo(() => new Map(sources.map((s, i) => [s.id, COLORS[i % COLORS.length]])), [sources]);
  const nameOf = (id: string) => sources.find((s) => s.id === id)?.name ?? "Source";

  const readReport = async (files: File[]) => {
    setError(null);
    setBusy("Reading your report…");
    try {
      const text = await extractDocumentText(files[0]);
      setReport({ id: "report", name: files[0].name, text });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that file.");
    } finally {
      setBusy(null);
    }
  };

  const addSourceFiles = async (files: File[]) => {
    setError(null);
    const room = MAX_SOURCES - sources.length;
    const added: NamedText[] = [];
    const problems: string[] = [];
    for (const f of files.slice(0, room)) {
      setBusy(`Reading ${f.name}…`);
      try {
        added.push({ id: uid(), name: f.name, text: await extractDocumentText(f) });
      } catch (e) {
        problems.push(e instanceof Error ? e.message : `Couldn't read ${f.name}.`);
      }
    }
    if (files.length > room) problems.push(`Up to ${MAX_SOURCES} sources; extra files were skipped.`);
    setSources((s) => [...s, ...added]);
    setResult(null);
    setBusy(null);
    if (problems.length) setError(problems.join(" "));
  };

  const addPasted = () => {
    if (words(pasteText) < 10) return setError("Paste at least a couple of sentences as a source.");
    setSources((s) => [...s, { id: uid(), name: pasteName.trim() || `Pasted text ${s.length + 1}`, text: pasteText }]);
    setPasteName("");
    setPasteText("");
    setResult(null);
    setError(null);
  };

  const run = () => {
    if (!report || !sources.length) return;
    setBusy("Comparing…");
    setError(null);
    // Let the "Comparing…" state paint before the CPU work.
    setTimeout(() => {
      try {
        setResult(compareTexts(report.text, sources as SourceDoc[], { shingleSize: shingle, excludeQuotes, excludeReferences: excludeRefs }));
        setView("document");
      } catch {
        setError("Something went wrong while comparing. Try fewer or smaller sources.");
      } finally {
        setBusy(null);
      }
    }, 30);
  };

  const reset = () => {
    setReport(null);
    setSources([]);
    setResult(null);
    setError(null);
    setReportPaste("");
  };

  // Report text with matched passages highlighted.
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
          title={`${nameOf(p.sourceId)} — ${p.quoted ? "quoted" : p.cited ? "cited" : "needs citation"}`}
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report, result, colorOf]);

  const b = result ? band(result.percent) : null;

  return (
    <div className="space-y-6">
      {/* Step 1 — report */}
      <section className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-ink dark:text-ivory">1. Your report</h2>
          {!report && (
            <div className="inline-flex p-0.5 rounded-lg bg-sand dark:bg-zinc-800 text-xs font-semibold" role="group" aria-label="Report input">
              {(["file", "paste"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={reportMode === m}
                  onClick={() => setReportMode(m)}
                  className={`px-3 py-1 rounded-md ${reportMode === m ? "bg-white dark:bg-coal text-ink dark:text-ivory shadow-xs" : "text-muted"}`}
                >
                  {m === "file" ? "Upload file" : "Paste text"}
                </button>
              ))}
            </div>
          )}
        </div>
        {report ? (
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-ivory/60 dark:bg-zinc-800/60">
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="w-5 h-5 text-gold dark:text-gold-soft shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink dark:text-ivory truncate">{report.name}</p>
                <p className="text-xs text-muted dark:text-zinc-400">{words(report.text).toLocaleString()} words</p>
              </div>
            </div>
            <Button size="sm" variant="ghost" onClick={reset}>
              Change
            </Button>
          </div>
        ) : reportMode === "file" ? (
          <UploadZone
            accept={TEXT_DOC_ACCEPT}
            maxSizeMB={50}
            onFilesSelected={readReport}
            label="Drop your project report"
            sublabel="Your mini or major project report. Read on your device, never uploaded."
          />
        ) : (
          <div className="space-y-2">
            <textarea
              rows={8}
              value={reportPaste}
              onChange={(e) => setReportPaste(e.target.value)}
              aria-label="Report text"
              placeholder="Paste the text of your report…"
              className="w-full p-3 rounded-xl border border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900 text-sm leading-relaxed"
            />
            <Button
              size="sm"
              disabled={words(reportPaste) < 20}
              onClick={() => setReport({ id: "report", name: "Pasted report", text: reportPaste })}
            >
              Use this text
            </Button>
          </div>
        )}
      </section>

      {/* Step 2 — sources */}
      {report && (
        <section className="fade-up rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-ink dark:text-ivory">2. Sources to compare against</h2>
            <p className="text-xs text-muted dark:text-zinc-400 mt-1">
              Reference papers, websites (save as PDF or paste the text), seniors&apos; old reports, or a classmate&apos;s report.
            </p>
          </div>

          {sources.length > 0 && (
            <ul className="space-y-1.5">
              {sources.map((s) => (
                <li key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-line dark:border-line-dark">
                  <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: colorOf.get(s.id) }} aria-hidden="true" />
                  <span className="text-sm text-ink dark:text-ivory truncate flex-1">{s.name}</span>
                  <span className="text-xs text-muted dark:text-zinc-400 shrink-0">{words(s.text).toLocaleString()} words</span>
                  <button
                    type="button"
                    aria-label={`Remove ${s.name}`}
                    onClick={() => {
                      setSources((all) => all.filter((x) => x.id !== s.id));
                      setResult(null);
                    }}
                    className="p-1 text-zinc-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {sources.length < MAX_SOURCES && (
            <div className="grid lg:grid-cols-2 gap-4">
              <UploadZone
                accept={TEXT_DOC_ACCEPT}
                multiple
                maxSizeMB={50}
                onFilesSelected={addSourceFiles}
                label="Add source files"
                sublabel="PDF, Word or text."
              />
              <div className="space-y-2">
                <input
                  value={pasteName}
                  onChange={(e) => setPasteName(e.target.value)}
                  aria-label="Source name"
                  placeholder="Source name or website (optional)"
                  className="w-full h-10 px-3 rounded-xl border border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900 text-sm"
                />
                <textarea
                  rows={5}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  aria-label="Source text"
                  placeholder="…or paste the text of a web page or article"
                  className="w-full p-3 rounded-xl border border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900 text-sm leading-relaxed"
                />
                <Button size="sm" variant="outline" onClick={addPasted} disabled={!pasteText.trim()}>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add pasted source
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1 text-xs text-ink dark:text-ivory">
            <label className="flex items-center gap-2">
              <span className="text-muted dark:text-zinc-400">Sensitivity</span>
              <select
                value={shingle}
                onChange={(e) => {
                  setShingle(Number(e.target.value));
                  setResult(null);
                }}
                className="h-8 px-2 rounded-lg border border-line dark:border-line-dark bg-white dark:bg-coal"
              >
                {SENSITIVITY.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={excludeQuotes} onChange={(e) => (setExcludeQuotes(e.target.checked), setResult(null))} />
              Don&apos;t count quoted text
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={excludeRefs} onChange={(e) => (setExcludeRefs(e.target.checked), setResult(null))} />
              Ignore the references section
            </label>
          </div>

          <Button size="lg" className="w-full sm:w-auto" disabled={!sources.length || !!busy} onClick={run} isLoading={busy === "Comparing…"}>
            Check similarity
          </Button>
        </section>
      )}

      {busy && busy !== "Comparing…" && (
        <p role="status" className="text-xs text-muted">
          {busy}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
          {error}
        </p>
      )}

      {/* Results */}
      {result && report && b && (
        <section aria-label="Results" className="fade-up space-y-5">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1 rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-5">
              <p className="text-xs text-muted dark:text-zinc-400">Overall similarity</p>
              <p className={`text-4xl font-bold mt-1 ${b.cls}`}>{result.percent}%</p>
              <p className={`text-xs font-semibold ${b.cls}`}>{b.label}</p>
              <p className="text-xs text-muted dark:text-zinc-400 mt-3">
                {result.matchedWords.toLocaleString()} of {result.totalWords.toLocaleString()} words match
              </p>
              <p className="text-xs text-ink dark:text-ivory mt-1">
                <span className="font-semibold">{result.uncitedPercent}%</span> matches without quotes or a citation
              </p>
            </div>
            <div className="sm:col-span-2 rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-5 space-y-3">
              <p className="text-xs text-muted dark:text-zinc-400">By source</p>
              <ul className="space-y-2.5">
                {result.sources.map((s) => (
                  <li key={s.sourceId} className="space-y-1">
                    <div className="flex justify-between gap-3 text-xs">
                      <span className="flex items-center gap-2 min-w-0 text-ink dark:text-ivory">
                        <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: colorOf.get(s.sourceId) }} aria-hidden="true" />
                        <span className="truncate">{s.name}</span>
                      </span>
                      <span className="font-semibold text-ink dark:text-ivory">{s.percent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, s.percent)}%`, backgroundColor: "#7A6642" }} />
                    </div>
                  </li>
                ))}
              </ul>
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
              onClick={async () => {
                setBusy("Preparing PDF…");
                try {
                  downloadFile(await buildPdfReport(report, sources, result), `${baseName(report.name)}-similarity-report.pdf`);
                } catch {
                  setError("Couldn't create the PDF report.");
                } finally {
                  setBusy(null);
                }
              }}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" /> Download PDF report
            </Button>
            <Button size="sm" variant="ghost" onClick={reset}>
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> New check
            </Button>
          </div>

          {view === "document" ? (
            <div className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-5 sm:p-7 max-h-[70vh] overflow-y-auto">
              <p className="text-[11px] text-muted dark:text-zinc-400 mb-4">
                Highlight colour = source. <span className="underline decoration-red-600 decoration-2 underline-offset-4">Red underline</span> = no quotes or citation
                nearby — quote it and cite the source, or rewrite it in your own words and cite it.
              </p>
              <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-800 dark:text-zinc-200">{highlighted}</div>
            </div>
          ) : (
            <ul className="space-y-3">
              {result.passages.length === 0 && <li className="text-sm text-muted">No matching passages were found.</li>}
              {result.passages.map((p, i) => (
                <li key={i} className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colorOf.get(p.sourceId) }} aria-hidden="true" />
                    <span className="font-semibold text-ink dark:text-ivory">{nameOf(p.sourceId)}</span>
                    <span className="text-muted">· {p.wordCount} words</span>
                    <span
                      className={`ml-auto font-semibold ${p.quoted || p.cited ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}
                    >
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
              ))}
            </ul>
          )}

          <p className="text-[11px] text-muted dark:text-zinc-400">
            This compares your report only with the sources you added — it does not search the internet or paid databases
            like Turnitin, so your college&apos;s score may differ.
          </p>
        </section>
      )}
    </div>
  );
}
