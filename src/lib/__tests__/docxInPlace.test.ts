// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell } from "docx";
import JSZip from "jszip";
import { buildTranslatedDocx, openDocx } from "../translate/docxInPlace";

async function sampleDocx(): Promise<File> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Quarterly Report")] }),
          new Paragraph({ children: [new TextRun("Total due: "), new TextRun({ text: "₹1,250", bold: true }), new TextRun(" by Friday.")] }),
          new Table({ rows: [new TableRow({ children: [new TableCell({ children: [new Paragraph("Item")] }), new TableCell({ children: [new Paragraph("Price")] })] })] }),
        ],
      },
    ],
  });
  const buf = await Packer.toBuffer(doc);
  return new File([new Uint8Array(buf)], "report.docx");
}

describe("docx in-place translation", () => {
  it("extracts paragraphs with formatting markers", async () => {
    const project = await openDocx(await sampleDocx());
    const sources = project.units.map((u) => u.source);
    expect(sources).toContain("Quarterly Report");
    expect(sources).toContain("<r1>Total due: </r1><r2>₹1,250</r2><r3> by Friday.</r3>");
    expect(sources).toContain("Item");
    expect(project.blocks[0]).toMatchObject({ kind: "heading", text: "Quarterly Report" });
  });

  it("writes translations back while keeping run formatting, tables and styles", async () => {
    const project = await openDocx(await sampleDocx());
    const t = new Map<string, string>();
    for (const u of project.units) {
      if (u.plain === "Quarterly Report") t.set(u.id, "ತ್ರೈಮಾಸಿಕ ವರದಿ");
      else if (u.plain.startsWith("Total due")) t.set(u.id, "<r1>ಒಟ್ಟು ಬಾಕಿ: </r1><r2>₹1,250</r2><r3> ಶುಕ್ರವಾರದೊಳಗೆ.</r3>");
      else if (u.plain === "Item") t.set(u.id, "ವಸ್ತು");
    }
    const blob = await buildTranslatedDocx(project, t, false, "kn");
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    const xml = await zip.file("word/document.xml")!.async("string");

    expect(xml).toContain("ತ್ರೈಮಾಸಿಕ ವರದಿ");
    expect(xml).toContain("ವಸ್ತು");
    expect(xml).toContain("Price"); // untranslated cell untouched
    // The bold run still holds the amount; the translated words are in the plain runs.
    expect(xml).toMatch(/<w:b\/>[\s\S]*?<w:t[^>]*>₹1,250<\/w:t>/);
    expect(xml).toContain("ಒಟ್ಟು ಬಾಕಿ: ");
    expect(xml).toContain("<w:tbl>");
    expect(xml).not.toContain("<r1>");
  });

  it("falls back gracefully when the model drops the markers", async () => {
    const project = await openDocx(await sampleDocx());
    const unit = project.units.find((u) => u.plain.startsWith("Total due"))!;
    const blob = await buildTranslatedDocx(project, new Map([[unit.id, "ಒಟ್ಟು ಬಾಕಿ ₹1,250 ಶುಕ್ರವಾರದೊಳಗೆ."]]), true, "ur");
    const xml = await (await JSZip.loadAsync(await blob.arrayBuffer())).file("word/document.xml")!.async("string");
    expect(xml).toContain("ಒಟ್ಟು ಬಾಕಿ ₹1,250 ಶುಕ್ರವಾರದೊಳಗೆ.");
    expect(xml).toContain("<w:bidi/>");
  });

  it("rejects files that aren't .docx", async () => {
    await expect(openDocx(new File(["hello"], "fake.docx"))).rejects.toThrow(/isn't a valid .docx/);
  });
});
