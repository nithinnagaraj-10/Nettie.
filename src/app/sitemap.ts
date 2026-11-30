import type { MetadataRoute } from "next";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";
import { SITE } from "@/lib/site";
import { LOCALES } from "@/lib/i18n/locales";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE.url}/pricing`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE.url}/acceptable-use`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
  const langs = (path: string) => ({
    languages: Object.fromEntries([["en", `${SITE.url}${path || "/"}`], ...LOCALES.map((l) => [l, `${SITE.url}/${l}${path}`])]),
  });
  const localizedHomes = LOCALES.map((l) => ({
    url: `${SITE.url}/${l}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.9,
    alternates: langs(""),
  }));
  const toolPages = TOOLS_REGISTRY.flatMap((t) =>
    ["", ...LOCALES.map((l) => `/${l}`)].map((prefix) => ({
      url: `${SITE.url}${prefix}/tools/${t.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: prefix ? 0.6 : t.popular ? 0.8 : 0.7,
      alternates: langs(`/tools/${t.slug}`),
    }))
  );
  return [...pages, ...localizedHomes, ...toolPages];
}
