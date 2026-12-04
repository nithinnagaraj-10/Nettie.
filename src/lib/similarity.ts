/**
 * Text similarity engine for the Plagiarism Checker. Pure and browser-free so it can be tested.
 *
 * Method: both texts are split into words (keeping each word's character position in the
 * original), normalised (lower case, punctuation removed, works for Indian scripts too), and
 * cut into overlapping runs of N words ("shingles"). Every word of the report that sits inside
 * a shingle also found in a source is marked as matching. Adjacent matched words are merged
 * into passages, each traced back to where it appears in the source.
 */

export interface Token {
  word: string; // normalised
  start: number; // char offset in original text
  end: number;
}

export interface SourceDoc {
  id: string;
  name: string;
  text: string;
}

export interface MatchPassage {
  sourceId: string;
  /** Character range in the report text. */
  start: number;
  end: number;
  wordCount: number;
  /** The matching excerpt as it appears in the source. */
  sourceExcerpt: string;
  /** Enclosed in quotation marks in the report. */
  quoted: boolean;
  /** A citation marker ([3], (Sharma, 2021), et al.) appears right after it. */
  cited: boolean;
}

export interface SourceResult {
  sourceId: string;
  name: string;
  matchedWords: number;
  percent: number;
}

export interface SimilarityResult {
  totalWords: number;
  matchedWords: number;
  /** Share of the report's words found in at least one source. */
  percent: number;
  /** Share of words in matches that are neither quoted nor cited. */
  uncitedPercent: number;
  sources: SourceResult[];
  passages: MatchPassage[];
  /** Character offset where the references section starts (if excluded), else null. */
  referencesStart: number | null;
}

export interface SimilarityOptions {
  /** Words per shingle. Smaller finds more (and more coincidental) matches. */
  shingleSize?: number;
  /** Ignore everything after a "References"/"Bibliography" heading in the report. */
  excludeReferences?: boolean;
  /** Don't count passages inside quotation marks. */
  excludeQuotes?: boolean;
}

// Letters and digits in any script (incl. Devanagari/Kannada vowel signs, which are \p{M}).
const WORD_RE = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)*/gu;

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  for (const m of text.matchAll(WORD_RE)) {
    tokens.push({ word: m[0].toLowerCase().replace(/’/g, "'"), start: m.index!, end: m.index! + m[0].length });
  }
  return tokens;
}

/** Finds the start of a trailing References/Bibliography section, if any. */
export function findReferencesStart(text: string): number | null {
  const re = /^\s*(?:\d+[.)]?\s*)?(references|bibliography|works cited|reference list|literature cited)\s*:?\s*$/gim;
  let last: number | null = null;
  for (const m of text.matchAll(re)) last = m.index!;
  // Only treat it as the references section if it's in the last 40% of the document.
  return last !== null && last > text.length * 0.6 ? last : null;
}

/** Character ranges inside quotation marks ("…", “…”, ‘…’ with at least 3 words). */
export function quotedRanges(text: string): [number, number][] {
  const ranges: [number, number][] = [];
  // A real quotation stays within one paragraph and is reasonably short.
  for (const m of text.matchAll(/["“]([^"“”\n]{10,600}?)["”]/g)) {
    if ((m[1].match(/\S+/g) ?? []).length >= 3) ranges.push([m.index!, m.index! + m[0].length]);
  }
  return ranges;
}

const CITATION_AFTER = /^[\s,.;:]*(\[\d+(?:\s*[-–,]\s*\d+)*\]|\([^()]{0,80}?\b(?:1[89]|20)\d{2}[a-z]?\)|\(\s*\d+\s*\)|et al\.)/i;

function hasCitationAfter(text: string, end: number): boolean {
  return CITATION_AFTER.test(text.slice(end, end + 120));
}

function shingleKeys(tokens: Token[], n: number): string[] {
  const keys: string[] = [];
  for (let i = 0; i + n <= tokens.length; i++) {
    let k = tokens[i].word;
    for (let j = 1; j < n; j++) k += " " + tokens[i + j].word;
    keys.push(k);
  }
  return keys;
}

export function compareTexts(report: string, sources: SourceDoc[], options: SimilarityOptions = {}): SimilarityResult {
  const n = Math.max(3, options.shingleSize ?? 7);
  const referencesStart = options.excludeReferences ? findReferencesStart(report) : null;
  const body = referencesStart !== null ? report.slice(0, referencesStart) : report;
  const tokens = tokenize(body);
  const quotes = quotedRanges(body);
  const inQuote = (pos: number) => quotes.some(([a, b]) => pos >= a && pos < b);

  const reportKeys = shingleKeys(tokens, n);
  // For each report word: which source (first found) covers it, and from which source shingle.
  const owner = new Array<number>(tokens.length).fill(-1);
  const ownerSrcPos = new Array<number>(tokens.length).fill(-1);
  const perSourceCovered = sources.map(() => new Uint8Array(tokens.length));
  const sourceTokens = sources.map((s) => tokenize(s.text));

  sources.forEach((src, si) => {
    const sTokens = sourceTokens[si];
    const index = new Map<string, number>();
    shingleKeys(sTokens, n).forEach((k, pos) => {
      if (!index.has(k)) index.set(k, pos);
    });
    reportKeys.forEach((k, i) => {
      const pos = index.get(k);
      if (pos === undefined) return;
      for (let j = 0; j < n; j++) {
        perSourceCovered[si][i + j] = 1;
        if (owner[i + j] === -1) {
          owner[i + j] = si;
          ownerSrcPos[i + j] = pos + j;
        }
      }
    });
  });

  // Quoted words can optionally be excluded from the score.
  const counted = (i: number) => !(options.excludeQuotes && inQuote(tokens[i].start));

  // Merge consecutive words owned by the same source into passages.
  const passages: MatchPassage[] = [];
  const passageRanges: [number, number][] = [];
  for (let i = 0; i < tokens.length; ) {
    if (owner[i] === -1) {
      i++;
      continue;
    }
    const si = owner[i];
    let j = i;
    while (j + 1 < tokens.length && owner[j + 1] === si && ownerSrcPos[j + 1] - ownerSrcPos[j] >= 0 && ownerSrcPos[j + 1] - ownerSrcPos[j] <= 3) j++;
    const start = tokens[i].start;
    const end = tokens[j].end;
    const sTok = sourceTokens[si];
    const a = sTok[Math.max(0, ownerSrcPos[i])];
    const b = sTok[Math.min(sTok.length - 1, ownerSrcPos[j])];
    const quoted = inQuote(start) && inQuote(end - 1);
    passages.push({
      sourceId: sources[si].id,
      start,
      end,
      wordCount: j - i + 1,
      sourceExcerpt: a && b && b.end > a.start ? sources[si].text.slice(a.start, b.end) : "",
      quoted,
      cited: hasCitationAfter(body, end) || quoted,
    });
    passageRanges.push([i, j]);
    i = j + 1;
  }

  const total = tokens.filter((_, i) => counted(i)).length;
  const matched = tokens.filter((_, i) => owner[i] !== -1 && counted(i)).length;
  // Count uncited words token by token, so excluded (quoted) words never inflate it past the total.
  const passageTokenRanges = passageRanges;
  let uncitedWords = 0;
  passages.forEach((p, pi) => {
    if (p.cited) return;
    const [a, b] = passageTokenRanges[pi];
    for (let k = a; k <= b; k++) if (counted(k)) uncitedWords++;
  });
  const pct = (x: number) => (total ? Math.round((x / total) * 1000) / 10 : 0);

  return {
    totalWords: total,
    matchedWords: matched,
    percent: pct(matched),
    uncitedPercent: pct(uncitedWords),
    sources: sources
      .map((s, si) => {
        const words = perSourceCovered[si].reduce((sum, v, i) => sum + (v && counted(i) ? 1 : 0), 0);
        return { sourceId: s.id, name: s.name, matchedWords: words, percent: pct(words) };
      })
      .sort((x, y) => y.percent - x.percent),
    passages,
    referencesStart,
  };
}
