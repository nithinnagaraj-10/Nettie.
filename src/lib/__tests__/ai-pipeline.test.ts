import { describe, expect, it } from "vitest";
import {
  applyTranslations,
  blocksToPlainText,
  collectSegments,
  isUntranslatable,
  makeBatches,
  splitLongSegment,
  type Block,
} from "../translate/document";
import { isPrivateAddress } from "../understand/fetchSource";
import { chunkText } from "../understand/analyze";
import { pickTrack, youtubeVideoId } from "../understand/youtube";
import { htmlToText, parseUserUrl, sourceFromText } from "../understand/extract";
import { guessUserLanguage, isSupportedLanguage, LANGUAGES } from "../ai/languages";

describe("translation document model", () => {
  const blocks: Block[] = [
    { kind: "heading", level: 1, text: "Annual Report" },
    { kind: "paragraph", text: "Revenue grew strongly." },
    { kind: "paragraph", text: "2024" },
    { kind: "page-break" },
    { kind: "table", rows: [["Item", "Price"], ["Tea", "₹20"]] },
  ];

  it("collects only translatable text, with stable ids", () => {
    expect(collectSegments(blocks)).toEqual([
      { id: "b0", text: "Annual Report" },
      { id: "b1", text: "Revenue grew strongly." },
      { id: "b4r0c0", text: "Item" },
      { id: "b4r0c1", text: "Price" },
      { id: "b4r1c0", text: "Tea" },
    ]);
  });

  it("applies translations and leaves the rest untouched", () => {
    const out = applyTranslations(blocks, new Map([["b0", "ವಾರ್ಷಿಕ ವರದಿ"], ["b4r1c0", "ಚಹಾ"]]));
    expect(out[0]).toMatchObject({ text: "ವಾರ್ಷಿಕ ವರದಿ" });
    expect(out[2]).toMatchObject({ text: "2024" });
    expect(out[4]).toMatchObject({ rows: [["Item", "Price"], ["ಚಹಾ", "₹20"]] });
    expect(blocksToPlainText(out)).toContain("ಚಹಾ\t₹20");
  });

  it("skips numbers, URLs and emails", () => {
    expect(isUntranslatable(" 12.5% ")).toBe(true);
    expect(isUntranslatable("https://example.com/a")).toBe(true);
    expect(isUntranslatable("a@b.co")).toBe(true);
    expect(isUntranslatable("Total")).toBe(false);
  });

  it("batches without exceeding limits", () => {
    const segs = Array.from({ length: 10 }, (_, i) => ({ id: String(i), text: "x".repeat(300) }));
    const batches = makeBatches(segs, 1000, 100);
    expect(batches.map((b) => b.length)).toEqual([3, 3, 3, 1]);
    expect(makeBatches(segs, 10_000, 4).map((b) => b.length)).toEqual([4, 4, 2]);
  });

  it("splits huge segments on sentence boundaries", () => {
    const text = "One sentence here. ".repeat(100);
    const parts = splitLongSegment(text, 200);
    expect(parts.every((p) => p.length <= 200)).toBe(true);
    expect(parts.join("")).toBe(text);
  });
});

describe("SSRF protection", () => {
  it("blocks private, loopback and metadata addresses", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "192.168.0.10", "172.20.0.1", "169.254.169.254", "0.0.0.0", "::1", "fd00::1", "::ffff:10.0.0.1", "64:ff9b::a00:1"]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
  });
  it("allows public addresses, including NAT64-wrapped ones", () => {
    for (const ip of ["151.101.3.42", "142.251.154.4", "2001:4860:482c:400::", "64:ff9b::9765:32a"]) {
      expect(isPrivateAddress(ip), ip).toBe(false);
    }
  });
  it("normalises user links and rejects junk", () => {
    expect(parseUserUrl("example.com/news").href).toBe("https://example.com/news");
    expect(() => parseUserUrl("not a link")).toThrow();
  });
});

describe("understand helpers", () => {
  it("chunks long text on paragraph boundaries", () => {
    const text = Array.from({ length: 50 }, (_, i) => `Paragraph ${i} `.repeat(20)).join("\n\n");
    const chunks = chunkText(text, 2000);
    expect(chunks.length).toBeGreaterThan(5);
    expect(chunks.every((c) => c.length <= 2000)).toBe(true);
  });

  it("parses YouTube URLs", () => {
    expect(youtubeVideoId(new URL("https://www.youtube.com/watch?v=aircAruvnKk&t=10"))).toBe("aircAruvnKk");
    expect(youtubeVideoId(new URL("https://youtu.be/aircAruvnKk"))).toBe("aircAruvnKk");
    expect(youtubeVideoId(new URL("https://m.youtube.com/shorts/abcdef123"))).toBe("abcdef123");
    expect(youtubeVideoId(new URL("https://example.com/watch?v=x"))).toBeNull();
  });

  it("prefers human captions in the spoken language", () => {
    const tracks = [
      { baseUrl: "a", languageCode: "ar" },
      { baseUrl: "b", languageCode: "en", kind: "asr" },
      { baseUrl: "c", languageCode: "en-GB" },
    ];
    expect(pickTrack(tracks, "kn").baseUrl).toBe("c");
    expect(pickTrack([{ baseUrl: "x", languageCode: "hi", kind: "asr" }], "en").baseUrl).toBe("x");
  });

  it("keeps paragraph structure when converting HTML", () => {
    const text = htmlToText("<h1>Title</h1><p>First para.</p><ul><li>One</li><li>Two</li></ul><script>x()</script>");
    expect(text).toContain("Title\n\nFirst para.");
    expect(text).toContain("• One");
  });

  it("rejects pasted text that is too short", () => {
    expect(() => sourceFromText("hi")).toThrow();
    expect(sourceFromText("A sentence. ".repeat(20)).wordCount).toBe(40);
  });
});

describe("languages", () => {
  it("includes all 22 scheduled Indian languages and unique codes", () => {
    expect(LANGUAGES.filter((l) => l.group === "Indian").length).toBeGreaterThanOrEqual(22);
    expect(new Set(LANGUAGES.map((l) => l.code)).size).toBe(LANGUAGES.length);
    expect(isSupportedLanguage("kn")).toBe(true);
    expect(isSupportedLanguage("xx")).toBe(false);
    expect(guessUserLanguage()).toBe("en"); // no navigator in Node
  });
});
