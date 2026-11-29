import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { UserFacingError } from "@/lib/ai/server";

/**
 * Fetches a public URL safely:
 * - http/https only, standard ports
 * - every hop's hostname is resolved and rejected if it points at a private,
 *   loopback, link-local or otherwise reserved address (SSRF protection)
 * - redirects are followed manually (max 5) and re-validated
 * - hard timeout and response-size cap
 */
const MAX_BYTES = 15 * 1024 * 1024;
const TIMEOUT_MS = 15_000;
export const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

function ipv4ToInt(ip: string) {
  return ip.split(".").reduce((acc, o) => (acc << 8) + Number(o), 0) >>> 0;
}

const BLOCKED_V4: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

export function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 4) {
    const n = ipv4ToInt(ip);
    return BLOCKED_V4.some(([base, bits]) => {
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      return (n & mask) === (ipv4ToInt(base) & mask);
    });
  }
  const v6 = ip.toLowerCase();
  if (v6 === "::" || v6 === "::1") return true;
  const mapped = v6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateAddress(mapped[1]);
  // NAT64 (64:ff9b::/96) wraps an IPv4 address in the last 32 bits: judge that address.
  const nat64 = v6.match(/^64:ff9b::(?:([0-9a-f]{1,4}):([0-9a-f]{1,4})|(\d+\.\d+\.\d+\.\d+))$/);
  if (nat64) {
    if (nat64[3]) return isPrivateAddress(nat64[3]);
    const hi = parseInt(nat64[1], 16);
    const lo = parseInt(nat64[2], 16);
    return isPrivateAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
  }
  return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(v6) || v6.startsWith("64:ff9b:") || v6.startsWith("2001:db8");
}

async function assertPublicUrl(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UserFacingError("Only http:// and https:// links are supported.", 400, "bad_url");
  }
  if (url.username || url.password) throw new UserFacingError("Links with embedded credentials aren't allowed.", 400, "bad_url");
  if (url.port && !["80", "443"].includes(url.port)) {
    throw new UserFacingError("Links on non-standard ports aren't supported.", 400, "bad_url");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal|.*\.localhost)$/i.test(host)) {
    throw new UserFacingError("That address isn't publicly accessible.", 400, "private_url");
  }
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (addrs.length === 0) throw new UserFacingError("That website couldn't be found. Check the link.", 400, "dns");
  if (addrs.some((a) => isPrivateAddress(a.address))) {
    throw new UserFacingError("That address isn't publicly accessible.", 400, "private_url");
  }
}

export interface FetchedResource {
  finalUrl: URL;
  contentType: string;
  body: Buffer;
}

export async function safeFetch(
  input: string | URL,
  init: { method?: string; headers?: Record<string, string>; body?: string; accept?: string } = {}
): Promise<FetchedResource> {
  let url = new URL(input);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    for (let hop = 0; hop <= 5; hop++) {
      await assertPublicUrl(url);
      const res = await fetch(url, {
        method: init.method ?? "GET",
        body: init.body,
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "user-agent": BROWSER_UA,
          accept: init.accept ?? "text/html,application/xhtml+xml,application/pdf;q=0.9,text/plain;q=0.8,*/*;q=0.5",
          "accept-language": "en-US,en;q=0.9",
          ...init.headers,
        },
      });

      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        url = new URL(res.headers.get("location")!, url);
        continue;
      }
      if (res.status === 401 || res.status === 403) {
        throw new UserFacingError(
          "This site blocked automated access or requires a login. Copy the text and use “Paste text” instead.",
          422,
          "blocked"
        );
      }
      if (res.status === 404 || res.status === 410) throw new UserFacingError("That page doesn't exist (404).", 422, "not_found");
      if (res.status === 429) throw new UserFacingError("That site is rate-limiting requests. Try again later.", 422, "rate_limited");
      if (!res.ok) throw new UserFacingError(`The site returned an error (${res.status}).`, 422, "http_error");

      const declared = Number(res.headers.get("content-length") ?? 0);
      if (declared > MAX_BYTES) throw new UserFacingError("That page is too large to process (over 15 MB).", 413, "too_large");

      const reader = res.body?.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      if (reader) {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          total += value.byteLength;
          if (total > MAX_BYTES) {
            await reader.cancel();
            throw new UserFacingError("That page is too large to process (over 15 MB).", 413, "too_large");
          }
          chunks.push(value);
        }
      }
      return { finalUrl: url, contentType: (res.headers.get("content-type") ?? "").toLowerCase(), body: Buffer.concat(chunks) };
    }
    throw new UserFacingError("Too many redirects.", 422, "redirects");
  } catch (err) {
    if (err instanceof UserFacingError) throw err;
    if ((err as Error)?.name === "AbortError") throw new UserFacingError("The site took too long to respond.", 504, "timeout");
    throw new UserFacingError("Couldn't reach that link. Check it and try again.", 422, "fetch_failed");
  } finally {
    clearTimeout(timer);
  }
}
