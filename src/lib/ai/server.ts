import "server-only";
import { createHash } from "node:crypto";
import { getCache, ipAddress } from "@vercel/functions";
import { checkBotId } from "botid/server";
import { APICallError } from "ai";

/**
 * Shared server plumbing for the AI tools: model selection, abuse protection,
 * per-visitor daily limits, result caching and error mapping.
 *
 * Models go through Vercel AI Gateway. On Vercel deployments the gateway authenticates
 * automatically (OIDC); locally set AI_GATEWAY_API_KEY.
 */
export const MODELS = {
  /**
   * Translation, OCR, final explanations. Gemini 2.5 Flash: strong multilingual + Indic quality,
   * vision for OCR, low cost, and available on AI Gateway's free tier. With paid credits,
   * AI_MODEL_QUALITY=anthropic/claude-sonnet-5.5 gives the highest translation quality.
   */
  quality: process.env.AI_MODEL_QUALITY || "google/gemini-2.5-flash",
  /** Note-taking over very long sources (map step), and the fallback if the main model fails. */
  fast: process.env.AI_MODEL_FAST || "google/gemini-2.5-flash-lite",
} as const;

/**
 * Options for every AI call:
 * - gateway: fall back to the fast model if the main one is unavailable. With paid AI Gateway
 *   credits, set AI_REQUIRE_ZDR=true to route only to providers with zero data retention that
 *   don't train on prompts (this filter isn't available on the free tier);
 * - google: no hidden "thinking" tokens (faster, cheaper; these tasks don't need it).
 */
export const REQUIRE_ZDR = process.env.AI_REQUIRE_ZDR === "true";

export function aiProviderOptions(model: string = MODELS.quality) {
  return {
    gateway: {
      ...(REQUIRE_ZDR ? { zeroDataRetention: true, disallowPromptTraining: true } : {}),
      ...(model !== MODELS.fast ? { models: [MODELS.fast] } : {}),
    },
    google: { thinkingConfig: { thinkingBudget: 0 } },
  };
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.VERCEL);
}

export class UserFacingError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "bad_request"
  ) {
    super(message);
  }
}

export function errorResponse(err: unknown): Response {
  if (err instanceof UserFacingError) {
    return Response.json({ error: err.message, code: err.code }, { status: err.status });
  }
  console.error("[ai]", err);

  // AI SDK errors are often wrapped (retries, stream errors): find the underlying gateway/API error.
  const seen = new Set<unknown>();
  const queue: unknown[] = [err];
  type GatewayLike = { name?: string; type?: string; statusCode?: number; message?: string };
  let gw = null as GatewayLike | null;
  while (queue.length && !gw) {
    const e = queue.shift() as Record<string, unknown> | null;
    if (!e || typeof e !== "object" || seen.has(e)) continue;
    seen.add(e);
    if (typeof e.name === "string" && e.name.startsWith("Gateway")) gw = e as GatewayLike;
    queue.push(e.cause, e.lastError, ...((Array.isArray(e.errors) ? e.errors : []) as unknown[]));
  }
  if (gw) {
    const msg = String(gw.message ?? "");
    const ref = `${gw.name ?? "Gateway"}:${gw.type ?? "?"}:${gw.statusCode ?? "?"}`;
    console.error("[ai] gateway error", ref, msg.slice(0, 300));
    if (gw.statusCode === 401 || gw.type === "authentication_error") {
      return Response.json(
        { error: "The AI service isn't connected yet (AI Gateway authentication failed).", code: "ai_not_configured", ref },
        { status: 503 }
      );
    }
    if (gw.statusCode === 402 || /credit|payment|billing|insufficient|top.?up|free tier/i.test(msg)) {
      return Response.json(
        { error: "The AI service is temporarily unavailable (AI Gateway credits or billing need attention).", code: "ai_not_configured", ref },
        { status: 503 }
      );
    }
    if (gw.statusCode === 429 || gw.type === "rate_limit_exceeded") {
      return Response.json({ error: "The AI service is busy right now. Please try again in a minute.", code: "ai_busy" }, { status: 503 });
    }
    return Response.json(
      { error: "The AI service returned an error. Please try again.", code: `gateway_${gw.type ?? "error"}`, ref },
      { status: 502 }
    );
  }

  if (APICallError.isInstance(err)) {
    if (err.statusCode === 429) {
      return Response.json(
        { error: "The AI service is busy right now. Please try again in a minute.", code: "ai_busy" },
        { status: 503 }
      );
    }
    if (err.statusCode === 401 || err.statusCode === 403) {
      return Response.json(
        { error: "The AI service isn't configured on this server yet.", code: "ai_not_configured" },
        { status: 503 }
      );
    }
  }
  // The error class name (never the message) helps diagnose failures without leaking details.
  const ref = err instanceof Error ? err.name : typeof err;
  return Response.json(
    { error: "Something went wrong while processing. Please try again.", code: "server_error", ref },
    { status: 500 }
  );
}

// ---------- limits ----------

export type LimitBucket = "understand" | "translate_chars" | "ocr_pages";

const DEFAULT_LIMITS: Record<LimitBucket, number> = {
  understand: 30, // links per day
  translate_chars: 400_000, // ≈ 130 pages of text per day
  ocr_pages: 60, // scanned pages / images per day
};

function limitFor(bucket: LimitBucket): number {
  const env = process.env[`AI_DAILY_LIMIT_${bucket.toUpperCase()}`];
  const n = env ? Number(env) : NaN;
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_LIMITS[bucket];
}

const memoryCounters = new Map<string, { value: number; expires: number }>();

function cache() {
  try {
    return getCache({ namespace: "nettie-ai" });
  } catch {
    return null;
  }
}

/** Hash the IP so raw addresses are never stored. */
function visitorKey(request: Request): string {
  const ip = ipAddress(request) || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return createHash("sha256").update(`${ip}|${process.env.AI_LIMIT_SALT ?? "nettie"}`).digest("hex").slice(0, 32);
}

/**
 * Best-effort daily quota (shared across instances via Vercel Runtime Cache, in-memory
 * fallback locally). The AI Gateway monthly budget is the hard backstop.
 */
export async function consumeQuota(request: Request, bucket: LimitBucket, amount: number): Promise<void> {
  const day = new Date().toISOString().slice(0, 10);
  const key = `quota:${bucket}:${day}:${visitorKey(request)}`;
  const max = limitFor(bucket);
  const store = cache();

  let used = 0;
  if (store) {
    const v = await store.get(key).catch(() => null);
    used = typeof v === "number" ? v : 0;
  } else {
    const m = memoryCounters.get(key);
    used = m && m.expires > Date.now() ? m.value : 0;
  }

  if (used + amount > max) {
    throw new UserFacingError(
      bucket === "understand"
        ? `You've reached today's free limit of ${max} links. It resets at midnight UTC.`
        : bucket === "ocr_pages"
          ? `You've reached today's free limit of ${max} scanned pages/images. It resets at midnight UTC.`
          : "You've reached today's free translation limit. It resets at midnight UTC.",
      429,
      "daily_limit"
    );
  }

  const next = used + amount;
  if (store) await store.set(key, next, { ttl: 60 * 60 * 26 }).catch(() => {});
  else memoryCounters.set(key, { value: next, expires: Date.now() + 26 * 3600_000 });
}

/** Same-origin + bot check for every AI endpoint. */
export async function guard(request: Request): Promise<void> {
  if (!isAiConfigured()) {
    throw new UserFacingError(
      "AI features aren't configured on this server. Set AI_GATEWAY_API_KEY (see README).",
      503,
      "ai_not_configured"
    );
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    throw new UserFacingError("Cross-site requests are not allowed.", 403, "forbidden");
  }

  // BotID only works on Vercel; locally it would block or no-op.
  if (process.env.VERCEL) {
    const verdict = await checkBotId();
    if (verdict.isBot) throw new UserFacingError("Automated requests are not allowed.", 403, "bot");
  }
}

// ---------- result cache (public link summaries only — never user documents) ----------

export function hashKey(...parts: string[]): string {
  return createHash("sha256").update(parts.join("\u0000")).digest("hex");
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const store = cache();
  if (!store) return null;
  return ((await store.get(key).catch(() => null)) as T | null) ?? null;
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  const store = cache();
  if (store) await store.set(key, value, { ttl: ttlSeconds }).catch(() => {});
}

/** Runs async tasks with a concurrency cap, preserving order. */
export async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    })
  );
  return out;
}
