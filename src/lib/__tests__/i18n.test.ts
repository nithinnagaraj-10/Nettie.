import { describe, expect, it } from "vitest";
import { TOOLS_REGISTRY, CATEGORY_MAP } from "../tools-registry";
import { LOCALES, STRINGS, languageAlternates } from "../i18n/locales";

describe("localized tool pages", () => {
  for (const locale of LOCALES) {
    it(`${locale}: every tool and category has copy`, () => {
      const t = STRINGS[locale];
      for (const tool of TOOLS_REGISTRY) {
        expect(t.tools[tool.slug]?.name, tool.slug).toBeTruthy();
        expect(t.tools[tool.slug]?.description, tool.slug).toBeTruthy();
      }
      for (const cat of Object.keys(CATEGORY_MAP)) expect(t.categories[cat as keyof typeof t.categories]).toBeTruthy();
      expect(Object.keys(t.tools).sort()).toEqual(TOOLS_REGISTRY.map((x) => x.slug).sort());
    });
  }
  it("builds hreflang alternates", () => {
    expect(languageAlternates("/tools/merge-pdf")).toEqual({
      en: "/tools/merge-pdf",
      hi: "/hi/tools/merge-pdf",
      kn: "/kn/tools/merge-pdf",
      "x-default": "/tools/merge-pdf",
    });
  });
});
