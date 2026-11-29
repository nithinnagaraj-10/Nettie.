import { z } from "zod";

/** Shape of an Understand result. Shared by the API route and the UI. */
export const understandSchema = z.object({
  contentType: z.string().describe("What kind of content this is, e.g. 'News article', 'Research paper', 'Tutorial video', 'Product page'."),
  title: z.string().describe("The content's title, translated into the output language."),
  about: z.string().describe("2–3 sentences: what this content is about and who it is for."),
  summary: z.string().describe("A concise, accurate summary in 1–3 short paragraphs (separate paragraphs with a blank line)."),
  keyPoints: z.array(z.string()).describe("The 4–8 most important points or facts, most important first."),
  keyDetails: z
    .array(
      z.object({
        kind: z.enum(["person", "organization", "place", "date", "number", "event", "term"]),
        label: z.string().describe("The name, date, figure or term (keep original spelling for proper nouns)."),
        detail: z.string().describe("Why it matters in this content, one short sentence."),
      })
    )
    .describe("Important names, dates, figures, events and terms. 0–10 items, only ones actually in the source."),
  conclusion: z.string().describe("The main conclusion, message or takeaway."),
  simpleExplanation: z.string().describe("Explain the content as you would to a curious 14-year-old, in plain everyday words. 1 short paragraph."),
  sourceLanguage: z.string().describe("The language of the original content, in English (e.g. 'English', 'Hindi')."),
  caveats: z
    .array(z.string())
    .describe("Short notes the reader should know: opinion vs fact, unverified claims, missing parts, outdated info, sponsored content. Empty if none."),
});

export type UnderstandResult = z.infer<typeof understandSchema>;

export interface UnderstandMeta {
  kind: "article" | "webpage" | "pdf" | "youtube" | "text";
  url?: string;
  title: string;
  siteName?: string;
  byline?: string;
  published?: string;
  wordCount: number;
  notes: string[];
  cached?: boolean;
  /** True when a long source was condensed in stages before the final summary. */
  condensed?: boolean;
}

/** NDJSON events streamed from /api/understand. */
export type UnderstandEvent =
  | { type: "stage"; stage: "fetching" | "reading" | "condensing" | "writing" }
  | { type: "meta"; meta: UnderstandMeta }
  | { type: "partial"; data: Partial<UnderstandResult> }
  | { type: "done"; data: UnderstandResult }
  | { type: "error"; error: string; code?: string };
