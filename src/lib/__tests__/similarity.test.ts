import { describe, expect, it } from "vitest";
import { compareTexts, findReferencesStart, quotedRanges, tokenize } from "../similarity";

const source = {
  id: "s1",
  name: "Paper",
  text: "Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed. It is widely used in recommendation systems.",
};

describe("tokenize", () => {
  it("keeps positions and handles Indian scripts", () => {
    const t = tokenize("Hello, ಕನ್ನಡ ಭಾಷೆ! हिन्दी.");
    expect(t.map((x) => x.word)).toEqual(["hello", "ಕನ್ನಡ", "ಭಾಷೆ", "हिन्दी"]);
    expect("Hello, ಕನ್ನಡ ಭಾಷೆ! हिन्दी.".slice(t[1].start, t[1].end)).toBe("ಕನ್ನಡ");
  });
});

describe("compareTexts", () => {
  it("is 0% for unrelated text", () => {
    const r = compareTexts("Our project builds a mobile app for booking bus tickets in rural Karnataka using offline maps.", [source]);
    expect(r.percent).toBe(0);
    expect(r.passages).toHaveLength(0);
  });

  it("is 100% for a verbatim copy, ignoring case and punctuation", () => {
    const r = compareTexts(source.text.toUpperCase().replace(/\./g, "!"), [source]);
    expect(r.percent).toBe(100);
    expect(r.passages[0].sourceExcerpt.startsWith("Machine learning")).toBe(true);
  });

  it("finds a copied sentence inside original writing", () => {
    const report =
      "In this report we describe our attendance system. Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed. We trained a small model on classroom photos.";
    const r = compareTexts(report, [source]);
    expect(r.passages).toHaveLength(1);
    const p = r.passages[0];
    expect(report.slice(p.start, p.end)).toBe("Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed");
    expect(r.percent).toBeGreaterThan(40);
    expect(r.percent).toBeLessThan(60);
    expect(p.cited).toBe(false);
    expect(r.uncitedPercent).toBe(r.percent);
  });

  it("recognises citations and quotes", () => {
    const cited = compareTexts(
      "Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed [3]. More text follows here.",
      [source]
    );
    expect(cited.passages[0].cited).toBe(true);
    expect(cited.uncitedPercent).toBe(0);

    const authorYear = compareTexts(
      "As noted, machine learning is a field of study that gives computers the ability to learn (Samuel, 1959).",
      [source]
    );
    expect(authorYear.passages[0].cited).toBe(true);

    const quoted = compareTexts(
      'Samuel said "machine learning is a field of study that gives computers the ability to learn without being explicitly programmed" long ago.',
      [source],
      { excludeQuotes: true }
    );
    expect(quoted.passages[0].quoted).toBe(true);
    expect(quoted.percent).toBe(0);
  });

  it("ignores the references section when asked", () => {
    const report = `${"Original sentence about our own project work. ".repeat(10)}\nReferences\n[1] Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed.`;
    expect(compareTexts(report, [source]).percent).toBeGreaterThan(0);
    const r = compareTexts(report, [source], { excludeReferences: true });
    expect(r.percent).toBe(0);
    expect(r.referencesStart).not.toBeNull();
  });

  it("reports per-source percentages", () => {
    const other = { id: "s2", name: "Blog", text: "Bus ticket booking apps help rural travellers plan journeys without internet access at all." };
    const report = `${source.text} ${other.text}`;
    const r = compareTexts(report, [source, other]);
    expect(r.sources.map((s) => s.sourceId).sort()).toEqual(["s1", "s2"]);
    expect(r.percent).toBe(100);
    expect(r.sources.every((s) => s.percent > 0)).toBe(true);
  });

  it("does not flag short common phrases with the default length", () => {
    const r = compareTexts("It is widely used in many places.", [source]);
    expect(r.percent).toBe(0);
  });
});

describe("helpers", () => {
  it("finds the references heading near the end only", () => {
    const text = `References\nintro ${"words ".repeat(200)}\nReferences\n[1] A.`;
    expect(findReferencesStart(text)).toBeGreaterThan(100);
    expect(findReferencesStart("References\nshort")).toBeNull();
  });
  it("finds quoted ranges of 3+ words", () => {
    expect(quotedRanges('He said "this is quoted text" and "no".')).toHaveLength(1);
  });
});
