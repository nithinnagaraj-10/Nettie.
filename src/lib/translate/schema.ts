import { z } from "zod";

/** Shared request/response contracts for /api/translate and /api/ocr. */

export const MAX_BATCH_CHARS = 8_000;
export const MAX_BATCH_SEGMENTS = 120;
export const MAX_OCR_BYTES = 4 * 1024 * 1024;

export const analysisSchema = z.object({
  sourceLanguage: z.string().describe("BCP-47 code of the document's main language, e.g. 'en', 'hi', 'kn', 'zh-Hans'."),
  sourceLanguageName: z.string().describe("English name of that language."),
  documentType: z.string().describe("e.g. 'legal contract', 'school circular', 'research paper', 'invoice', 'letter'."),
  domain: z.string().describe("Subject area, e.g. 'medicine', 'property law', 'software'."),
  tone: z.string().describe("Register and tone, e.g. 'formal and official', 'friendly marketing', 'academic'."),
  brief: z.string().describe("1–2 sentences on what the document is about (in English), used as context for translators."),
  glossary: z
    .array(
      z.object({
        source: z.string().describe("Term exactly as in the document."),
        target: z.string().describe("Its best translation in the target language, used consistently."),
        note: z.string().describe("Optional: e.g. 'keep in English', 'proper noun – transliterate'. Empty string if none."),
      })
    )
    .describe("Up to 40 recurring or tricky terms: names, technical terms, defined terms, product names, abbreviations."),
});
export type DocumentAnalysis = z.infer<typeof analysisSchema>;

export const translationBatchSchema = z.object({
  translations: z.array(z.object({ id: z.string(), text: z.string() })),
});

export interface Segment {
  id: string;
  /** May contain inline formatting markers like <r1>…</r1> that must be preserved. */
  text: string;
}

export interface TranslateBatchRequest {
  action: "translate";
  sourceLanguage: string; // code or "auto"
  targetLanguage: string;
  analysis?: Pick<DocumentAnalysis, "documentType" | "domain" | "tone" | "brief" | "glossary">;
  /** The original text just before this batch, for context. */
  previousContext?: string;
  segments: Segment[];
}

export interface AnalyzeRequest {
  action: "analyze";
  targetLanguage: string;
  sourceLanguage?: string; // optional user override
  sample: string;
}

export const ocrSchema = z.object({
  language: z.string().describe("BCP-47 code of the main language of the text."),
  handwriting: z.boolean().describe("True if most of the text is handwritten."),
  confidence: z.enum(["high", "medium", "low"]).describe("How reliably the text could be read."),
  blocks: z
    .array(
      z.object({
        type: z.enum(["heading", "paragraph", "list-item", "table", "footnote", "caption"]),
        level: z.number().describe("Heading level 1–3; 0 for non-headings."),
        ordered: z.boolean().describe("For list items: true if numbered."),
        text: z.string().describe("The text of the block, exactly as written. Empty for tables."),
        rows: z.array(z.array(z.string())).describe("For tables only: rows of cell text. Empty array otherwise."),
      })
    )
    .describe("All readable text in natural reading order (respect columns)."),
});
export type OcrResult = z.infer<typeof ocrSchema>;
