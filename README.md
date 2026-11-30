# NETTIE.

Free, private online tools for everyday digital work — PDFs, images, QR codes, text, calculators and developer
utilities. **Every tool runs entirely in the browser: files are never uploaded**, and there are no accounts,
cookies or analytics.

## Tools

| Category | Tools |
| --- | --- |
| PDF & documents | Merge, Split, Compress (lossless or image-based), PDF → Word, Word → PDF, Image → PDF, PDF → JPG/PNG, JPG → PDF |
| Images | Compressor, Resizer, Background remover (plain backgrounds) |
| QR | Generator (URL, text, Wi-Fi, vCard, email, phone), Scanner (upload or camera) |
| Text | Word counter, Text formatter |
| Calculators | GST, EMI, Percentage, Age, Unit converter |
| Developer | JSON formatter, JSON → CSV, SQL formatter |

## Stack

- [Next.js 16](https://nextjs.org) App Router, React 19, TypeScript (strict), Tailwind CSS 4
- In-browser processing: `pdf-lib`, `pdfjs-dist`, `mammoth`, `docx`, `jszip`, `jsqr`, `qrcode`, `sql-formatter`
- Every tool is a separately code-split chunk (`src/components/tools/ToolResolver.tsx`), so a page only downloads
  the libraries that tool needs
- Unit tests with Vitest for the pure logic in `src/lib`

## Getting started

Requires Node.js 22.13+ (CI uses Node 24).

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest unit tests |

`predev` / `prebuild` run `scripts/sync-static-assets.mjs`, which copies the PDF.js worker and the Liberation Sans
fonts (used by Word → PDF) from `node_modules` into `public/`, so they always match the installed versions.

## Project layout

```
src/
  app/                 routes (home, /tools, /tools/[slug], /history, policy pages, sitemap, robots, OG image)
  components/
    tools/             one component per tool + ToolResolver (lazy loading) + shared cards/filters
    layout/            header, footer, command palette (Ctrl/⌘ K), theme toggle
    ui/                buttons, upload zone, badges
  lib/
    tools-registry.ts  single source of truth for tool metadata, SEO copy and FAQs
    calculators.ts     EMI / GST / age logic (tested)
    csv.ts, qr.ts      JSON→CSV and QR payload builders (tested)
    docxToPdf.ts       Word → PDF layout engine with Unicode support
    image/             background removal (tested)
```

### Hindi and Kannada pages

Every tool also has a Hindi and Kannada landing page (`/hi/tools/<slug>`, `/kn/tools/<slug>`, plus `/hi` and
`/kn` home pages) with native-language titles, descriptions, how-to steps and FAQs, linked to the English page with
hreflang tags and listed in the sitemap. Copy lives in `src/lib/i18n/locales.ts`; a test fails if a tool is missing
a translation. The tool workspaces themselves are shared (their buttons are in English for now).

### Adding a tool

1. Add its metadata to `TOOLS_REGISTRY` in `src/lib/tools-registry.ts`.
2. Create the component in `src/components/tools/<category>/`.
3. Register it in `ToolResolver.tsx` and `preloadTool.ts`.
4. Add its Hindi and Kannada name/description in `src/lib/i18n/locales.ts`. Pages, sitemap and search pick it up automatically.

## Configuration

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used in metadata, sitemap and robots. Optional on Vercel, which provides `VERCEL_PROJECT_PRODUCTION_URL` automatically. |

## Deployment

Deployed on Vercel from the `main` branch. Security headers (CSP, frame and referrer policies, camera permission)
are set in `next.config.ts`. CI (`.github/workflows/ci.yml`) runs lint, type-check, tests, build and a dependency
audit on every push and pull request.
