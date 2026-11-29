import { metric } from "@vercel/functions";
import { cacheGet, cacheSet, consumeQuota, errorResponse, guard, hashKey, UserFacingError } from "@/lib/ai/server";
import { isSupportedLanguage } from "@/lib/ai/languages";
import { extractFromUrl, sourceFromText, type SourceDocument } from "@/lib/understand/extract";
import { prepareSourceForModel, streamUnderstanding } from "@/lib/understand/analyze";
import type { UnderstandEvent, UnderstandMeta, UnderstandResult } from "@/lib/understand/schema";

export const maxDuration = 300;

const MAX_PASTE = 400_000;
const CACHE_TTL = 60 * 60 * 24; // public link summaries: 24 h

function toMeta(src: SourceDocument, extra: Partial<UnderstandMeta> = {}): UnderstandMeta {
  const { kind, url, title, siteName, byline, published, wordCount, notes } = src;
  return { kind, url, title, siteName, byline, published, wordCount, notes, ...extra };
}

export async function POST(request: Request) {
  const started = Date.now();
  let body: { url?: unknown; text?: unknown; language?: unknown };
  try {
    await guard(request);
    body = await request.json();
  } catch (err) {
    return errorResponse(err instanceof SyntaxError ? new UserFacingError("Invalid request.") : err);
  }

  const language = body.language;
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const text = typeof body.text === "string" ? body.text : "";
  if (!isSupportedLanguage(language)) return errorResponse(new UserFacingError("Please choose a supported language."));
  if (!url && !text) return errorResponse(new UserFacingError("Paste a link or some text."));
  if (text.length > MAX_PASTE) return errorResponse(new UserFacingError("That text is too long (max ~60,000 words).", 413));
  if (url.length > 2048) return errorResponse(new UserFacingError("That link is too long."));

  try {
    await consumeQuota(request, "understand", 1);
  } catch (err) {
    return errorResponse(err);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: UnderstandEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      try {
        send({ type: "stage", stage: url ? "fetching" : "reading" });
        const source = url ? await extractFromUrl(url, language) : sourceFromText(text);

        // Only public links are cached (keyed by URL + language); pasted text never is.
        const cacheKey = source.url ? hashKey("understand:v1", source.url, language) : null;
        if (cacheKey) {
          const hit = await cacheGet<{ meta: UnderstandMeta; data: UnderstandResult }>(cacheKey);
          if (hit) {
            send({ type: "meta", meta: { ...hit.meta, cached: true } });
            send({ type: "done", data: hit.data });
            metric("understand.request", 1, { outcome: "cache_hit", kind: source.kind });
            controller.close();
            return;
          }
        }

        send({ type: "stage", stage: "reading" });
        const prepared = await prepareSourceForModel(source, () => send({ type: "stage", stage: "condensing" }));
        const meta = toMeta(source, { condensed: prepared.condensed });
        send({ type: "meta", meta });
        send({ type: "stage", stage: "writing" });

        let streamError: unknown = null;
        const result = streamUnderstanding(source, prepared.body, language, prepared.truncated, (e) => {
          streamError ??= e;
        });
        let last = 0;
        for await (const partial of result.partialOutputStream) {
          const now = Date.now();
          if (now - last > 120) {
            send({ type: "partial", data: partial as Partial<UnderstandResult> });
            last = now;
          }
        }
        let data: UnderstandResult;
        try {
          data = (await result.output) as UnderstandResult;
        } catch (e) {
          // The real cause of a failed stream is only reported through onError.
          throw streamError ?? e;
        }
        send({ type: "done", data });
        if (cacheKey) await cacheSet(cacheKey, { meta, data }, CACHE_TTL);
        metric("understand.request", 1, { outcome: "success", kind: source.kind });
        metric("understand.latency_ms", Date.now() - started, { kind: source.kind });
      } catch (err) {
        const res = errorResponse(err);
        const payload = (await res.json()) as { error: string; code?: string; ref?: string };
        send({ type: "error", error: payload.error, code: payload.code, ...(payload.ref ? { ref: payload.ref } : {}) } as UnderstandEvent);
        metric("understand.request", 1, { outcome: payload.code ?? "error" });
      } finally {
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
