"use client";

import { tokenize, type SourceDoc } from "@/lib/similarity";

/**
 * Finds online sources a report may have copied from, using two free, key-less public APIs:
 *  - Wikipedia search (exact-phrase), then the matching articles' full text;
 *  - OpenAlex, an open index of ~250M research papers (titles + abstracts).
 *
 * Only short phrases (8 words) sampled from the report are sent as search queries — never the
 * whole document. Matching itself then runs locally with the similarity engine.
 */

export interface OnlineSource extends SourceDoc {
  url: string;
  kind: "wikipedia" | "paper";
  hits: number;
}

export interface FinderProgress {
  done: number;
  total: number;
}

const PHRASE_WORDS = 8;
const MAX_QUERIES = 120;
const MAX_PAPER_QUERIES = 25;
const MAX_WIKI_PAGES = 12;
const MAX_PAPERS = 12;
const CONCURRENCY = 6;

/** Picks evenly spread, distinctive phrases (8 consecutive words from longer sentences). */
export function samplePhrases(text: string, max = MAX_QUERIES): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?।])\s+/)
    .map((s) => tokenize(s).map((t) => s.slice(t.start, t.end)))
    .filter((w) => w.length >= 12);
  const seen = new Set<string>();
  const phrases: string[] = [];
  for (const words of sentences) {
    const mid = Math.max(0, Math.floor((words.length - PHRASE_WORDS) / 2));
    const phrase = words.slice(mid, mid + PHRASE_WORDS).join(" ");
    const key = phrase.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      phrases.push(phrase);
    }
  }
  if (phrases.length <= max) return phrases;
  const step = phrases.length / max;
  return Array.from({ length: max }, (_, i) => phrases[Math.floor(i * step)]);
}

/** Wikipedia language edition matching the report's main script. */
export function wikiLanguage(text: string): string {
  const sample = text.slice(0, 20000);
  const count = (re: RegExp) => (sample.match(re) ?? []).length;
  const latin = count(/[A-Za-z]/g);
  const kannada = count(/[ಀ-೿]/g);
  const devanagari = count(/[ऀ-ॿ]/g);
  if (kannada > latin && kannada >= devanagari) return "kn";
  if (devanagari > latin) return "hi";
  return "en";
}

async function getJson<T>(url: string, signal?: AbortSignal, onRateLimited?: () => void): Promise<T | null> {
  try {
    const res = await fetch(url, { signal });
    if (res.status === 429) onRateLimited?.();
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    return null;
  }
}

async function runPool<T>(items: T[], fn: (item: T) => Promise<void>, onDone: () => void) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) {
        const item = items[next++];
        await fn(item);
        onDone();
      }
    })
  );
}

function abstractFromIndex(index: Record<string, number[]> | null | undefined): string {
  if (!index) return "";
  const words: string[] = [];
  for (const [word, positions] of Object.entries(index)) for (const p of positions) words[p] = word;
  return words.filter(Boolean).join(" ");
}

/** Drops junk index entries ("Test files", "TTT") and keeps only the original (oldest) of papers sharing an abstract. */
export function dedupePapers(list: OnlineSource[]): OnlineSource[] {
  const year = (s: OnlineSource) => Number(/\((\d{4})\)$/.exec(s.name)?.[1] ?? 9999);
  const title = (s: OnlineSource) => s.name.replace(/\s*\(\d{4}\)$/, "");
  const real = list.filter((s) => {
    const t = title(s).trim();
    return t.split(/\s+/).length >= 3 && !/^(test|untitled|title|abstract|untitled document)\b/i.test(t);
  });
  const byAbstract = new Map<string, OnlineSource>();
  for (const s of real) {
    const key = s.text.slice(title(s).length).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().slice(0, 300);
    const prev = byAbstract.get(key);
    if (!prev) byAbstract.set(key, s);
    else {
      const keep = year(s) < year(prev) ? s : prev;
      keep.hits = prev.hits + s.hits;
      byAbstract.set(key, keep);
    }
  }
  return [...byAbstract.values()];
}

interface WikiSearch {
  query?: { search?: { title: string }[] };
}
interface WikiExtract {
  query?: { pages?: Record<string, { title: string; extract?: string }> };
}
interface OpenAlexResults {
  results?: { id: string; display_name: string; doi?: string | null; publication_year?: number; abstract_inverted_index?: Record<string, number[]> | null }[];
}

export async function findOnlineSources(
  reportText: string,
  onProgress: (p: FinderProgress) => void,
  signal?: AbortSignal
): Promise<{ sources: OnlineSource[]; queried: number; reachable: { wikipedia: boolean; papers: boolean; papersLimited: boolean } }> {
  const phrases = samplePhrases(reportText);
  const lang = wikiLanguage(reportText);
  const wikiApi = `https://${lang}.wikipedia.org/w/api.php`;

  const wikiHits = new Map<string, number>();
  const papers = new Map<string, OnlineSource>();
  let wikiOk = false;
  let papersOk = false;

  // Phase 1: phrase searches (2 per phrase) + phase 2: article downloads.
  const total = phrases.length * 2 + MAX_WIKI_PAGES;
  let done = 0;
  const tick = () => onProgress({ done: Math.min(++done, total), total });
  onProgress({ done, total });

  // OpenAlex's free tier allows ~100 searches per day per network, so only a spread-out
  // subset of phrases is searched there, and searching stops at the first "limit reached".
  const paperPhrases = new Set(samplePhrases(reportText, MAX_PAPER_QUERIES));
  let papersLimited = false;

  await runPool(
    phrases,
    async (phrase) => {
      const quoted = encodeURIComponent(`"${phrase}"`);
      const searchPapers = paperPhrases.has(phrase) && !papersLimited;
      const [wiki, oa] = await Promise.all([
        getJson<WikiSearch>(`${wikiApi}?action=query&list=search&srsearch=${quoted}&srlimit=3&srwhat=text&format=json&origin=*`, signal),
        searchPapers
          ? getJson<OpenAlexResults>(
              `https://api.openalex.org/works?search=${quoted}&per_page=3&select=id,display_name,doi,publication_year,abstract_inverted_index`,
              signal,
              () => (papersLimited = true)
            )
          : Promise.resolve(null),
      ]);
      if (wiki) {
        wikiOk = true;
        for (const s of wiki.query?.search ?? []) wikiHits.set(s.title, (wikiHits.get(s.title) ?? 0) + 1);
      }
      if (oa) {
        papersOk = true;
        for (const w of oa.results ?? []) {
          const abstract = abstractFromIndex(w.abstract_inverted_index);
          if (!abstract) continue;
          const existing = papers.get(w.id);
          if (existing) existing.hits++;
          else
            papers.set(w.id, {
              id: `oa:${w.id}`,
              name: `${w.display_name}${w.publication_year ? ` (${w.publication_year})` : ""}`,
              text: `${w.display_name}. ${abstract}`,
              url: w.doi ?? w.id,
              kind: "paper",
              hits: 1,
            });
        }
      }
      tick();
      tick();
    },
    () => {}
  );

  const topTitles = [...wikiHits.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_WIKI_PAGES);
  const wikiSources: OnlineSource[] = [];
  await runPool(
    topTitles,
    async ([title, hits]) => {
      const data = await getJson<WikiExtract>(
        `${wikiApi}?action=query&prop=extracts&explaintext=1&exlimit=1&titles=${encodeURIComponent(title)}&format=json&origin=*`,
        signal
      );
      const page = data?.query?.pages ? Object.values(data.query.pages)[0] : undefined;
      if (page?.extract) {
        wikiSources.push({
          id: `wiki:${title}`,
          name: `Wikipedia — ${title}`,
          text: page.extract,
          url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
          kind: "wikipedia",
          hits,
        });
      }
    },
    tick
  );
  onProgress({ done: total, total });

  const topPapers = dedupePapers([...papers.values()]).sort((a, b) => b.hits - a.hits).slice(0, MAX_PAPERS);
  return { sources: [...wikiSources, ...topPapers], queried: phrases.length, reachable: { wikipedia: wikiOk, papers: papersOk, papersLimited } };
}
