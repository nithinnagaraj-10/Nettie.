/** Browser helpers for talking to the AI API routes. */

export class ApiError extends Error {
  constructor(
    message: string,
    public code?: string,
    public status?: number
  ) {
    super(message);
  }
}

async function errorFrom(res: Response): Promise<ApiError> {
  try {
    const j = (await res.json()) as { error?: string; code?: string };
    return new ApiError(j.error ?? `Request failed (${res.status}).`, j.code, res.status);
  } catch {
    if (res.status === 413) return new ApiError("That request was too large.", "too_large", 413);
    if (res.status === 504) return new ApiError("The server took too long. Try a smaller file or try again.", "timeout", 504);
    return new ApiError(`Request failed (${res.status}). Please try again.`, undefined, res.status);
  }
}

export async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError("Network error — check your connection and try again.", "network");
  }
  if (!res.ok) throw await errorFrom(res);
  return (await res.json()) as T;
}

export async function postForm<T>(url: string, form: FormData, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", body: form, signal });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError("Network error — check your connection and try again.", "network");
  }
  if (!res.ok) throw await errorFrom(res);
  return (await res.json()) as T;
}

/** Streams newline-delimited JSON events from a POST endpoint. */
export async function streamNdjson<E>(url: string, body: unknown, onEvent: (e: E) => void, signal?: AbortSignal): Promise<void> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError("Network error — check your connection and try again.", "network");
  }
  if (!res.ok || !res.body) throw await errorFrom(res);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    buf += decoder.decode(value ?? new Uint8Array(), { stream: !done });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line) onEvent(JSON.parse(line) as E);
    }
    if (done) break;
  }
  if (buf.trim()) onEvent(JSON.parse(buf) as E);
}

/** Retries transient failures (network, busy, 5xx) with backoff; never retries user errors. */
export async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const permanent = err instanceof ApiError && ["ai_not_configured", "daily_limit", "bot", "forbidden"].includes(err.code ?? "");
      const transient =
        !permanent &&
        err instanceof ApiError &&
        (err.code === "network" || err.code === "ai_busy" || err.code === "server_error" || (err.status ?? 0) >= 500);
      if (!transient || i === attempts - 1 || (err as Error).name === "AbortError") throw err;
      await new Promise((r) => setTimeout(r, 1200 * 2 ** i));
    }
  }
  throw lastErr;
}
