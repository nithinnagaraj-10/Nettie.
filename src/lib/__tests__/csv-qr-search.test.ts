import { describe, expect, it } from "vitest";
import { csvCell, flattenObject, jsonToCsv } from "../csv";
import { buildQrPayload, escapeWifi } from "../qr";
import { searchTools, TOOLS_REGISTRY } from "../tools-registry";
import { fileMatchesAccept, formatBytes, baseName } from "../utils";

describe("csv", () => {
  it("flattens nested objects and arrays", () => {
    expect(flattenObject({ a: { b: 1 }, tags: ["x", "y"], list: [{ id: 1 }] })).toEqual({
      "a.b": 1,
      tags: "x; y",
      "list.0.id": 1,
    });
  });

  it("quotes only when needed", () => {
    expect(csvCell("plain")).toBe("plain");
    expect(csvCell('say "hi", ok')).toBe('"say ""hi"", ok"');
    expect(csvCell(null)).toBe("");
  });

  it("neutralises spreadsheet formulas but keeps negative numbers", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvCell("-42")).toBe("-42");
  });

  it("converts an array with differing keys", () => {
    const { csv, rows, columns } = jsonToCsv('[{"a":1},{"b":2}]');
    expect(csv).toBe("a,b\r\n1,\r\n,2");
    expect(rows).toBe(2);
    expect(columns).toBe(2);
  });

  it("throws on invalid JSON", () => {
    expect(() => jsonToCsv("{oops")).toThrow(SyntaxError);
  });
});

describe("qr payloads", () => {
  const base = { content: "", wifiSsid: "", wifiPass: "", wifiEnc: "WPA" as const, cardName: "", cardPhone: "", cardEmail: "" };

  it("escapes special characters in Wi-Fi codes", () => {
    expect(escapeWifi('a;b,c:d"e\\f')).toBe('a\\;b\\,c\\:d\\"e\\\\f');
    expect(buildQrPayload("wifi", { ...base, wifiSsid: "Home;Net", wifiPass: "p:w" })).toBe("WIFI:T:WPA;S:Home\\;Net;P:p\\:w;;");
  });

  it("omits the password for open networks", () => {
    expect(buildQrPayload("wifi", { ...base, wifiSsid: "Cafe", wifiEnc: "nopass", wifiPass: "x" })).toBe("WIFI:T:nopass;S:Cafe;;");
  });

  it("returns empty for incomplete input", () => {
    expect(buildQrPayload("wifi", base)).toBe("");
    expect(buildQrPayload("email", base)).toBe("");
  });

  it("builds a valid vCard", () => {
    const v = buildQrPayload("vcard", { ...base, cardName: "Asha Rao", cardPhone: "+91 98765-43210" });
    expect(v).toContain("FN:Asha Rao");
    expect(v).toContain("TEL;TYPE=CELL:+919876543210");
  });
});

describe("tool search", () => {
  it("matches aliases and requires all words", () => {
    expect(searchTools("shrink pdf").map((t) => t.slug)).toContain("compress-pdf");
    expect(searchTools("loan").map((t) => t.slug)).toEqual(["emi-calculator"]);
    expect(searchTools("")).toHaveLength(TOOLS_REGISTRY.length);
    expect(searchTools("zzzz")).toHaveLength(0);
  });

  it("has unique slugs and valid related links", () => {
    const slugs = new Set(TOOLS_REGISTRY.map((t) => t.slug));
    expect(slugs.size).toBe(TOOLS_REGISTRY.length);
    for (const t of TOOLS_REGISTRY) for (const r of t.relatedSlugs) expect(slugs.has(r)).toBe(true);
  });
});

describe("utils", () => {
  const file = (name: string, type: string) => ({ name, type }) as File;

  it("checks accept strings by extension and mime", () => {
    expect(fileMatchesAccept(file("a.PDF", ""), ".pdf")).toBe(true);
    expect(fileMatchesAccept(file("a.png", "image/png"), "image/*")).toBe(true);
    expect(fileMatchesAccept(file("a.exe", "application/x-msdownload"), ".pdf,.docx")).toBe(false);
    expect(fileMatchesAccept(file("anything", ""), undefined)).toBe(true);
  });

  it("formats bytes and strips extensions", () => {
    expect(formatBytes(0)).toBe("0 Bytes");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(baseName("report.final.pdf")).toBe("report.final");
    expect(baseName(".env")).toBe(".env");
  });
});
