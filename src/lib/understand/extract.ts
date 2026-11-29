import "server-only";
import { parseHTML } from "linkedom";
import { Readability } from "@mozilla/readability";
import { UserFacingError } from "@/lib/ai/server";
import { safeFetch } from "./fetchSource";
import { fetchYouTube, youtubeVideoId } from "./youtube";

export type SourceKind = "article" | "webpage" | "pdf" | "youtube" | "text";

export interface SourceDocument {
  kind: SourceKind;
  url?: string;
  title: string;
  siteName?: string;
  byline?: string;
  published?: string;
  /** The main content we send to the model. */
  text: string;
  wordCount: number;
  notes: string[];
}

const MIN_TEXT = 200;

const countWords = (t: string) => (t.match(/\S+/g) ?? []).length;

/** Collapses whitespace but keeps paragraph breaks, which help the model. */
export function normalizeText(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\f\v ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const BLOCK_TAGS = "p|div|h[1-6]|li|tr|br|section|article|blockquote|pre|table|ul|ol|figcaption|dt|dd|header|footer|aside|hr";

/** HTML → plain text that keeps paragraph and list structure (textContent alone glues blocks together). */
export function htmlToText(html: string): string {
  const spaced = html
    .replace(new RegExp(`<(${BLOCK_TAGS})(\\s[^>]*)?>`, "gi"), "\n\n<$1$2>")
    .replace(/<li(\s[^>]*)?>/gi, "\n<li$1>• ")
    .replace(/<(td|th)(\s[^>]*)?>/gi, " | <$1$2>");
  const { document } = parseHTML(`<!doctype html><html><body>${spaced}</body></html>`);
  return normalizeText(document.body?.textContent ?? "");
}

function meta(doc: Document, ...names: string[]): string | undefined {
  for (const n of names) {
    const el = doc.querySelector(`meta[property="${n}"], meta[name="${n}"]`);
    const v = el?.getAttribute("content")?.trim();
    if (v) return v;
  }
  return undefined;
}

function decodeHtml(body: Buffer, contentType: string): string {
  const declared = /charset=([\w-]+)/i.exec(contentType)?.[1];
  const sniff = /<meta[^>]+charset=["']?([\w-]+)/i.exec(body.subarray(0, 2048).toString("latin1"))?.[1];
  try {
    return new TextDecoder(declared || sniff || "utf-8").decode(body);
  } catch {
    return body.toString("utf8");
  }
}

function extractHtml(html: string, url: URL): SourceDocument {
  const { document } = parseHTML(html);
  const doc = document as unknown as Document;
  const title = meta(doc, "og:title", "twitter:title") || doc.querySelector("title")?.textContent?.trim() || url.hostname;
  const siteName = meta(doc, "og:site_name", "application-name") || url.hostname.replace(/^www\./, "");
  const published = meta(doc, "article:published_time", "date", "pubdate", "DC.date.issued", "citation_publication_date");
  const description = meta(doc, "og:description", "description", "twitter:description");

  // Readability mutates the DOM, so run it on its own parse.
  const article = new Readability(parseHTML(html).document as unknown as Document, { charThreshold: 300 }).parse();
  let text = article?.content ? htmlToText(article.content) : "";
  let kind: SourceKind = "article";

  if (countWords(text) < 80) {
    // Not article-shaped (home page, product page…): fall back to visible text.
    doc.querySelectorAll("script,style,noscript,svg,nav,footer,header,form,iframe,template").forEach((n) => n.remove());
    text = normalizeText((doc.body?.textContent ?? "").replace(/\n\s*\n/g, "\n\n"));
    kind = "webpage";
  }

  const notes: string[] = [];
  if (text.length < MIN_TEXT) {
    if (description && description.length > 60) {
      notes.push("Only the page's description could be read; the page may load its content with JavaScript.");
      text = description;
    } else {
      throw new UserFacingError(
        "We couldn't find readable content on that page. It may need JavaScript, a login, or be mostly images. Try “Paste text” instead.",
        422,
        "no_content"
      );
    }
  }

  return {
    kind,
    url: url.href,
    title: article?.title?.trim() || title,
    siteName: article?.siteName || siteName,
    byline: article?.byline?.trim() || meta(doc, "author", "article:author", "citation_author") || undefined,
    published: article?.publishedTime || published,
    text,
    wordCount: countWords(text),
    notes,
  };
}

async function extractPdf(body: Buffer, url: URL): Promise<SourceDocument> {
  const { getDocumentProxy, extractText, getMeta } = await import("unpdf");
  let pdf;
  try {
    pdf = await getDocumentProxy(new Uint8Array(body));
  } catch (err) {
    throw new UserFacingError(
      /password/i.test(String(err)) ? "That PDF is password-protected." : "That PDF couldn't be read; it may be damaged.",
      422,
      "bad_pdf"
    );
  }
  const [{ text, totalPages }, info] = await Promise.all([
    extractText(pdf, { mergePages: true }),
    getMeta(pdf).catch(() => null),
  ]);
  const clean = normalizeText(text);
  if (clean.length < MIN_TEXT) {
    throw new UserFacingError(
      "This PDF has no selectable text (it's probably scanned). Download it and use the Translate tool, which can read scanned pages.",
      422,
      "scanned_pdf"
    );
  }
  const infoTitle = (info?.info as { Title?: string } | undefined)?.Title;
  return {
    kind: "pdf",
    url: url.href,
    title: infoTitle?.trim() || decodeURIComponent(url.pathname.split("/").pop() || "PDF document"),
    siteName: url.hostname.replace(/^www\./, ""),
    text: clean,
    wordCount: countWords(clean),
    notes: [`PDF with ${totalPages} page${totalPages === 1 ? "" : "s"}.`],
  };
}

/** arXiv abstract pages → fetch the full paper PDF instead. */
function rewriteKnownUrls(url: URL): URL {
  if (/(^|\.)arxiv\.org$/.test(url.hostname)) {
    const m = url.pathname.match(/^\/abs\/(.+)$/);
    if (m) return new URL(`https://arxiv.org/pdf/${m[1]}`);
  }
  return url;
}

export function parseUserUrl(raw: string): URL {
  let s = raw.trim();
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    if (!u.hostname.includes(".")) throw new Error();
    return u;
  } catch {
    throw new UserFacingError("That doesn't look like a valid link.", 400, "bad_url");
  }
}

export async function extractFromUrl(raw: string, preferredLang: string): Promise<SourceDocument> {
  const url = rewriteKnownUrls(parseUserUrl(raw));

  const videoId = youtubeVideoId(url);
  if (videoId) {
    const yt = await fetchYouTube(videoId, preferredLang);
    const minutes = Math.round(yt.durationSeconds / 60);
    return {
      kind: "youtube",
      url: `https://www.youtube.com/watch?v=${videoId}`,
      title: yt.title,
      siteName: "YouTube",
      byline: yt.author,
      text: `VIDEO DESCRIPTION (written by the uploader):\n${yt.description.slice(0, 3000)}\n\nTRANSCRIPT:\n${yt.transcript}`,
      wordCount: countWords(yt.transcript),
      notes: [
        `${minutes ? `${minutes}-minute video. ` : ""}Understood from its ${yt.autoGenerated ? "auto-generated " : ""}transcript (${yt.transcriptLanguage}).`,
        ...(yt.autoGenerated ? ["Auto-generated captions can mishear names and numbers."] : []),
      ],
    };
  }

  const res = await safeFetch(url);
  const finalUrl = res.finalUrl;
  if (res.contentType.includes("application/pdf") || res.body.subarray(0, 5).toString() === "%PDF-") {
    return extractPdf(res.body, finalUrl);
  }
  if (res.contentType.startsWith("text/plain") || res.contentType.includes("markdown")) {
    const text = normalizeText(decodeHtml(res.body, res.contentType));
    if (text.length < MIN_TEXT) throw new UserFacingError("That file has almost no text.", 422, "no_content");
    return { kind: "text", url: finalUrl.href, title: finalUrl.pathname.split("/").pop() || finalUrl.hostname, text, wordCount: countWords(text), notes: [] };
  }
  if (res.contentType && !/html|xml/.test(res.contentType)) {
    throw new UserFacingError(
      `That link points to a ${res.contentType.split(";")[0]} file, which isn't supported. Supported: web pages, PDFs, text files and YouTube videos.`,
      415,
      "unsupported_type"
    );
  }
  return extractHtml(decodeHtml(res.body, res.contentType), finalUrl);
}

export function sourceFromText(text: string): SourceDocument {
  const clean = normalizeText(text);
  if (clean.length < 80) throw new UserFacingError("Please paste a bit more text (at least a few sentences).", 400, "too_short");
  const firstLine = clean.split("\n")[0].slice(0, 90);
  return { kind: "text", title: firstLine, text: clean, wordCount: countWords(clean), notes: [] };
}
