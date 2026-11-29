"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  Copy,
  Download,
  FileText,
  Globe2,
  Hash,
  Info,
  Lightbulb,
  Link2,
  Loader2,
  MapPin,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Tag,
  User,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LanguageSelect, recallLanguage, rememberLanguage } from "@/components/ai/LanguageSelect";
import { ApiError, streamNdjson } from "@/lib/ai/client";
import { guessUserLanguage, LANGUAGE_BY_CODE, languageName } from "@/lib/ai/languages";
import { downloadFile } from "@/lib/utils";
import type { UnderstandEvent, UnderstandMeta, UnderstandResult } from "@/lib/understand/schema";

type Stage = "idle" | "fetching" | "reading" | "condensing" | "writing" | "done" | "error";
type InputMode = "link" | "text";

const STAGES: { id: Exclude<Stage, "idle" | "done" | "error">; label: string }[] = [
  { id: "fetching", label: "Opening the link" },
  { id: "reading", label: "Reading the content" },
  { id: "condensing", label: "Going through a long source" },
  { id: "writing", label: "Writing your explanation" },
];

const KIND_ICON = {
  person: User,
  organization: Building2,
  place: MapPin,
  date: CalendarDays,
  number: Hash,
  event: Zap,
  term: Tag,
} as const;

const SOURCE_ICON = { youtube: PlayCircle, pdf: FileText, article: Globe2, webpage: Globe2, text: FileText } as const;

const EXAMPLES = [
  { label: "A Wikipedia article", url: "https://en.wikipedia.org/wiki/Chandrayaan-3" },
  { label: "A research paper", url: "https://arxiv.org/abs/1706.03762" },
  { label: "A YouTube video", url: "https://www.youtube.com/watch?v=aircAruvnKk" },
];

function toMarkdown(meta: UnderstandMeta | null, r: Partial<UnderstandResult>): string {
  const lines = [
    `# ${r.title ?? meta?.title ?? ""}`,
    meta?.url ? `Source: ${meta.url}` : "",
    "",
    r.about ?? "",
    "",
    "## Summary",
    r.summary ?? "",
    "",
    "## Key points",
    ...(r.keyPoints ?? []).map((p) => `- ${p}`),
    "",
    ...(r.keyDetails?.length ? ["## Key details", ...r.keyDetails.map((d) => `- **${d.label}** — ${d.detail}`), ""] : []),
    "## Conclusion",
    r.conclusion ?? "",
    "",
    "## In simple words",
    r.simpleExplanation ?? "",
    ...(r.caveats?.length ? ["", "## Good to know", ...r.caveats.map((c) => `- ${c}`)] : []),
    "",
    "— Explained by NETTIE. Understand",
  ];
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

function SectionTitle({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-gold dark:text-gold-soft">
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      {children}
    </h3>
  );
}

function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="skeleton h-3.5" style={{ width: `${92 - i * 14}%` }} />
      ))}
    </div>
  );
}

export function UnderstandTool() {
  const [mode, setMode] = useState<InputMode>("link");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [language, setLanguage] = useState(() => recallLanguage() ?? guessUserLanguage());
  const [stage, setStage] = useState<Stage>("idle");
  const [meta, setMeta] = useState<UnderstandMeta | null>(null);
  const [result, setResult] = useState<Partial<UnderstandResult>>({});
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const busy = stage !== "idle" && stage !== "done" && stage !== "error";
  const lang = LANGUAGE_BY_CODE.get(language);
  const canSubmit = mode === "link" ? url.trim().length > 3 : text.trim().length >= 80;

  const run = async (overrideLang?: string) => {
    const target = overrideLang ?? language;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setResult({});
    setMeta(null);
    setStage(mode === "link" ? "fetching" : "reading");
    rememberLanguage(target);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);

    try {
      let finished = false;
      await streamNdjson<UnderstandEvent>(
        "/api/understand",
        mode === "link" ? { url: url.trim(), language: target } : { text, language: target },
        (e) => {
          if (e.type === "stage") setStage(e.stage);
          else if (e.type === "meta") setMeta(e.meta);
          else if (e.type === "partial") setResult(e.data);
          else if (e.type === "done") {
            finished = true;
            setResult(e.data);
            setStage("done");
          } else if (e.type === "error") {
            finished = true;
            setError({ message: e.error, code: e.code });
            setStage("error");
          }
        },
        controller.signal
      );
      if (!finished) throw new ApiError("The connection ended early. Please try again.");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError({ message: err instanceof Error ? err.message : "Something went wrong.", code: err instanceof ApiError ? err.code : undefined });
      setStage("error");
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setStage("idle");
    setResult({});
    setMeta(null);
    setError(null);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(toMarkdown(meta, result)).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const suggestPaste = error?.code && ["blocked", "no_content", "no_transcript", "transcript_blocked", "youtube_unavailable", "fetch_failed"].includes(error.code);
  const SourceIcon = meta ? SOURCE_ICON[meta.kind] : Globe2;
  const activeStageIndex = STAGES.findIndex((s) => s.id === stage);

  return (
    <div className="space-y-6">
      {/* Input card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit && !busy) run();
        }}
        className="rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal p-4 sm:p-6 space-y-5 shadow-2xs"
      >
        <div className="inline-flex p-1 rounded-xl bg-sand dark:bg-zinc-800/70" role="tablist" aria-label="Input type">
          {(
            [
              { id: "link", label: "Paste a link", icon: Link2 },
              { id: "text", label: "Paste text", icon: FileText },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mode === t.id}
              onClick={() => setMode(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mode === t.id ? "bg-white dark:bg-coal text-ink dark:text-ivory shadow-xs" : "text-muted dark:text-zinc-400 hover:text-ink dark:hover:text-ivory"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        {mode === "link" ? (
          <div className="space-y-2">
            <label htmlFor="understand-url" className="sr-only">
              Link to understand
            </label>
            <div className="relative">
              <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold dark:text-gold-soft" aria-hidden="true" />
              <input
                id="understand-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                placeholder="Paste any link — news, article, research paper, YouTube video…"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full h-14 pl-11 pr-4 rounded-xl border border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900 text-sm text-ink dark:text-ivory placeholder:text-zinc-500 focus:border-ink dark:focus:border-zinc-500 transition-colors"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted dark:text-zinc-400">
              <span>Try:</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.url}
                  type="button"
                  onClick={() => setUrl(ex.url)}
                  className="px-2.5 py-1 rounded-full border border-line dark:border-line-dark hover:border-ink dark:hover:border-zinc-500 hover:text-ink dark:hover:text-ivory transition-colors"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label htmlFor="understand-text" className="sr-only">
              Text to understand
            </label>
            <textarea
              id="understand-text"
              rows={8}
              placeholder="Paste an article, transcript, report, email… (at least a few sentences)"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full p-4 rounded-xl border border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900 text-sm leading-relaxed text-ink dark:text-ivory placeholder:text-zinc-500 focus:border-ink dark:focus:border-zinc-500 resize-y"
            />
            <p className="text-[11px] text-muted dark:text-zinc-400 text-right">{text.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <LanguageSelect label="Explain it in" value={language} onChange={setLanguage} className="sm:w-72" />
          <Button type="submit" size="lg" className="sm:ml-auto h-11" disabled={!canSubmit || busy} isLoading={busy}>
            {!busy && <Sparkles className="w-4 h-4" aria-hidden="true" />}
            {busy ? "Working…" : "Understand"}
          </Button>
        </div>
      </form>

      {/* Results */}
      <div ref={resultRef} className="scroll-mt-24">
        {busy && (
          <ol className="flex flex-wrap gap-x-5 gap-y-2 mb-4 text-xs fade-up" aria-live="polite">
            {STAGES.filter((s) => s.id !== "condensing" || stage === "condensing").map((s) => {
              const idx = STAGES.findIndex((x) => x.id === s.id);
              const state = idx < activeStageIndex ? "done" : idx === activeStageIndex ? "active" : "todo";
              return (
                <li key={s.id} className={`flex items-center gap-1.5 ${state === "todo" ? "text-zinc-400" : "text-ink dark:text-ivory"}`}>
                  {state === "done" ? (
                    <Check className="w-3.5 h-3.5 text-gold dark:text-gold-soft" aria-hidden="true" />
                  ) : state === "active" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full border border-current opacity-50" aria-hidden="true" />
                  )}
                  <span className={state === "active" ? "font-bold" : ""}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        )}

        {error && (
          <div role="alert" className="fade-up rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-5 space-y-3">
            <p className="text-sm font-semibold text-red-700 dark:text-red-300 flex items-start gap-2">
              <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              {error.message}
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestPaste && mode === "link" && (
                <Button size="sm" variant="primary" onClick={() => setMode("text")}>
                  Paste text instead
                </Button>
              )}
              {error.code !== "daily_limit" && error.code !== "ai_not_configured" && (
                <Button size="sm" variant="outline" onClick={() => run()}>
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Try again
                </Button>
              )}
            </div>
          </div>
        )}

        {(busy || stage === "done") && !error && (
          <article
            lang={language}
            dir={lang?.rtl ? "rtl" : "ltr"}
            className="fade-up rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-coal overflow-hidden shadow-2xs"
            aria-busy={busy}
          >
            {/* Source bar */}
            <div dir="ltr" className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 sm:px-7 py-3 border-b border-line dark:border-line-dark bg-ivory/50 dark:bg-zinc-900/60 text-[11px] text-muted dark:text-zinc-400">
              <SourceIcon className="w-3.5 h-3.5 text-gold dark:text-gold-soft" aria-hidden="true" />
              {meta ? (
                <>
                  <span className="font-semibold text-ink dark:text-ivory truncate max-w-[60ch]">{meta.siteName ?? meta.title}</span>
                  {meta.byline && <span>· {meta.byline}</span>}
                  <span>· {meta.wordCount.toLocaleString()} words</span>
                  {result.sourceLanguage && <span>· Original in {result.sourceLanguage}</span>}
                  {meta.cached && <span>· Instant (recently explained)</span>}
                  {meta.url && (
                    <a href={meta.url} target="_blank" rel="noopener noreferrer nofollow" className="ml-auto font-semibold text-ink dark:text-ivory hover:underline inline-flex items-center gap-1">
                      Open original <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </>
              ) : (
                <span className="skeleton h-3 w-48" />
              )}
            </div>

            <div className="p-5 sm:p-7 space-y-7">
              <header className="space-y-2">
                {result.contentType ? (
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-sand dark:bg-zinc-800 text-ink dark:text-ivory">
                    {result.contentType}
                  </span>
                ) : null}
                {result.title ? (
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-ink dark:text-ivory leading-tight">{result.title}</h2>
                ) : (
                  <div className="skeleton h-7 w-3/4" />
                )}
                {result.about ? <p className="text-base leading-relaxed text-zinc-700 dark:text-zinc-300">{result.about}</p> : <Skeleton lines={2} />}
              </header>

              <section className="space-y-2.5">
                <SectionTitle icon={FileText}>Summary</SectionTitle>
                {result.summary ? (
                  <div className="space-y-3 text-[15px] leading-7 text-zinc-800 dark:text-zinc-200">
                    {result.summary.split(/\n{2,}/).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                ) : (
                  <Skeleton lines={4} />
                )}
              </section>

              {(result.keyPoints?.length ?? 0) > 0 && (
                <section className="space-y-3">
                  <SectionTitle icon={Sparkles}>Key points</SectionTitle>
                  <ol className="space-y-2.5">
                    {result.keyPoints!.map((p, i) => (
                      <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-zinc-800 dark:text-zinc-200 fade-up">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-ink dark:bg-ivory text-ivory dark:text-ink text-[11px] font-bold flex items-center justify-center mt-0.5" aria-hidden="true">
                          {i + 1}
                        </span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {(result.keyDetails?.length ?? 0) > 0 && (
                <section className="space-y-3">
                  <SectionTitle icon={Tag}>Names, dates & figures</SectionTitle>
                  <ul className="grid sm:grid-cols-2 gap-2.5">
                    {result.keyDetails!
                      .filter((d) => d?.label)
                      .map((d, i) => {
                        const Icon = KIND_ICON[d.kind as keyof typeof KIND_ICON] ?? Tag;
                        return (
                          <li key={i} className="flex gap-3 p-3 rounded-xl bg-ivory/60 dark:bg-zinc-900 border border-line/70 dark:border-line-dark fade-up">
                            <Icon className="w-4 h-4 mt-0.5 shrink-0 text-gold dark:text-gold-soft" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-ink dark:text-ivory break-words">{d.label}</p>
                              {d.detail && <p className="text-xs leading-relaxed text-muted dark:text-zinc-400">{d.detail}</p>}
                            </div>
                          </li>
                        );
                      })}
                  </ul>
                </section>
              )}

              {result.conclusion && (
                <section className="space-y-2 fade-up">
                  <SectionTitle icon={ArrowRight}>Main message</SectionTitle>
                  <p className="text-[15px] leading-7 font-medium text-ink dark:text-ivory">{result.conclusion}</p>
                </section>
              )}

              {result.simpleExplanation && (
                <section className="space-y-2 rounded-xl p-4 sm:p-5 bg-sand/70 dark:bg-zinc-800/60 fade-up">
                  <SectionTitle icon={Lightbulb}>In simple words</SectionTitle>
                  <p className="text-[15px] leading-7 text-zinc-800 dark:text-zinc-200">{result.simpleExplanation}</p>
                </section>
              )}

              {(result.caveats?.length ?? 0) > 0 && (
                <section className="space-y-2 fade-up">
                  <SectionTitle icon={Info}>Good to know</SectionTitle>
                  <ul className="space-y-1.5 text-sm text-muted dark:text-zinc-400 list-disc ps-5">
                    {result.caveats!.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </section>
              )}

              {meta?.notes.length ? (
                <p dir="ltr" className="text-[11px] text-muted dark:text-zinc-500">
                  {meta.notes.join(" ")}
                  {meta.condensed ? " Long source: condensed section by section first, then summarised." : ""}
                </p>
              ) : null}
            </div>

            {stage === "done" && (
              <div dir="ltr" className="flex flex-wrap items-center gap-2 px-5 sm:px-7 py-4 border-t border-line dark:border-line-dark bg-ivory/40 dark:bg-zinc-900/40">
                <Button size="sm" variant="outline" onClick={copy}>
                  {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    downloadFile(
                      new Blob([toMarkdown(meta, result)], { type: "text/markdown;charset=utf-8" }),
                      `${(result.title ?? "summary").slice(0, 60).replace(/[\\/:*?"<>|]+/g, "")}.md`
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" /> Download
                </Button>
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-[11px] text-muted dark:text-zinc-400 hidden sm:inline">Read it in another language:</span>
                  <select
                    aria-label="Explain again in another language"
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setLanguage(e.target.value);
                      run(e.target.value);
                    }}
                    className="h-8 px-2 rounded-lg border border-line dark:border-line-dark bg-white dark:bg-coal text-xs"
                  >
                    <option value="">{languageName(language)} ▾</option>
                    {["en", "hi", "kn", "ta", "te", "ml", "mr", "bn", "gu"]
                      .filter((c) => c !== language)
                      .map((c) => (
                        <option key={c} value={c}>
                          {LANGUAGE_BY_CODE.get(c)?.native}
                        </option>
                      ))}
                  </select>
                  <Button size="sm" variant="ghost" onClick={reset}>
                    New
                  </Button>
                </div>
              </div>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
