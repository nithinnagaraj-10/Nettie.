# NETTIE.

Free online tools for everyday digital work — PDFs, images, QR codes, text, calculators and developer utilities —
plus two AI tools: **Translate** (whole documents, 60+ languages) and **Understand** (any link explained in your
language). The 23 everyday tools run entirely in the browser (files are never uploaded); the AI tools are clearly
labelled and store nothing. No accounts, cookies or analytics.

## Tools

| Category | Tools |
| --- | --- |
| **AI** | **Translate** — PDF (incl. scans), Word, images, text → PDF/DOCX/TXT with layout kept · **Understand** — articles, websites, PDFs/research papers, YouTube → summary, key points, names/dates/figures, conclusion, simple explanation |
| PDF & documents | Merge, Split, Compress (lossless or image-based), PDF → Word, Word → PDF, Image → PDF, PDF → JPG/PNG, JPG → PDF |
| Images | Compressor, Resizer, Background remover (plain backgrounds) |
| QR | Generator (URL, text, Wi-Fi, vCard, email, phone), Scanner (upload or camera) |
| Text | Word counter, Text formatter |
| Calculators | GST, EMI, Percentage, Age, Unit converter |
| Developer | JSON formatter, JSON → CSV, SQL formatter |

## Stack

- [Next.js 16](https://nextjs.org) App Router, React 19, TypeScript (strict), Tailwind CSS 4
- In-browser processing: `pdf-lib`, `pdfjs-dist`, `mammoth`, `docx`, `jszip`, `jsqr`, `qrcode`, `sql-formatter`
- AI: [AI SDK 7](https://ai-sdk.dev) through **Vercel AI Gateway** → Google **Gemini 2.5 Flash** (translation, OCR,
  explanations) and **Gemini 2.5 Flash-Lite** (condensing very long sources; automatic fallback). Both work on AI
  Gateway's free tier. Models are configurable (see below). Link extraction: `@mozilla/readability` + `linkedom`,
  `unpdf` for PDFs, YouTube captions via YouTube's player API.
- Abuse protection: Vercel BotID on AI endpoints, per-visitor daily quotas in Vercel Runtime Cache, AI Gateway budget
- Every tool is a separately code-split chunk (`src/components/tools/ToolResolver.tsx`)
- Unit tests with Vitest (+ jsdom for the DOCX engine)

## How the AI tools work

**Translate** (`/tools/translate`) — designed so the original file never leaves the browser and AI calls stay small:

1. **Extract in the browser.** PDFs: text layer with paragraph/heading/list detection and position boxes. Pages
   with no text layer (scans) are rendered to JPEG and sent to `/api/ocr` (Claude vision; handles tables and
   handwriting, flags low-confidence pages). Word: text runs are read straight from the `.docx` XML. Images: OCR.
2. **Analyse once.** `/api/translate` `analyze` reads a sample (start, middle, end) and returns the source language,
   document type, tone and a **glossary** for consistent terminology.
3. **Translate in batches.** Segments are deduplicated (running headers translated once), packed into ~8k-char
   batches and sent 3 at a time, each with the glossary, style brief and the preceding text as context. Inline
   formatting is carried as `<r1>…</r1>` markers. Missing segments are retried automatically.
4. **Rebuild in the browser.** Word input → the original `.docx` with only the words replaced (styles, tables,
   images, headers/footers kept). Text PDFs with *Keep original layout* → the translation is written onto the
   original pages, fitted into each paragraph's box. Otherwise a clean, professionally typeset DOCX/PDF. TXT always.
   Complex scripts (Kannada, Hindi, Tamil…) that the embedded font can't shape are drawn by the browser's text engine.

**Understand** (`/tools/understand`) — `/api/understand` fetches the link server-side (SSRF-protected: public IPs
only, redirects re-validated, 15 MB / 15 s caps), extracts the main content (Readability for pages, `unpdf` for PDFs,
arXiv abstract → full paper, YouTube → transcript), condenses very long sources section-by-section with the fast
model, then streams a structured explanation written directly in the chosen language. Public-link results are cached
for 24 h per URL + language; pasted text is never cached.

## Setup

Requires Node.js 22.13+ (CI uses Node 24).

```bash
npm install
npm run dev        # http://localhost:3000
```

### AI configuration (required for Translate and Understand)

The AI tools use **Vercel AI Gateway**. Everything else works without it.

1. In the Vercel dashboard → the team that owns the project → **AI Gateway**. The default Gemini models work on the
   free tier. For higher volume (or Claude), add credits and **set a monthly budget** — it's the hard cap on spend.
2. **On Vercel deployments nothing else is needed**: the gateway authenticates with the project's OIDC token
   automatically.
3. **Locally**, either run `vercel env pull` (gets a short-lived OIDC token) or create an API key under AI Gateway →
   API Keys and put it in `.env.local`:

```bash
AI_GATEWAY_API_KEY=your_key_here
```

4. Optional: enable **BotID Deep Analysis** under Firewall → Bot Management for stronger bot protection.

| Variable | Default | Purpose |
| --- | --- | --- |
| `AI_GATEWAY_API_KEY` | — | Local development only (Vercel uses OIDC). |
| `AI_MODEL_QUALITY` | `google/gemini-2.5-flash` | Translation, OCR, explanations. With paid credits, `anthropic/claude-sonnet-5.5` gives the best translation quality. |
| `AI_MODEL_FAST` | `google/gemini-2.5-flash-lite` | Condensing very long sources; fallback if the main model fails. |
| `AI_REQUIRE_ZDR` | `false` | `true` routes only to providers with zero data retention that don't train on prompts (paid AI Gateway only). |
| `AI_DAILY_LIMIT_UNDERSTAND` | `30` | Links per visitor per day. |
| `AI_DAILY_LIMIT_TRANSLATE_CHARS` | `400000` | Characters translated per visitor per day (~130 pages). |
| `AI_DAILY_LIMIT_OCR_PAGES` | `60` | Scanned pages/images per visitor per day. |
| `AI_LIMIT_SALT` | `nettie` | Salt for the hashed visitor id used by quotas. Set a random value in production. |
| `NEXT_PUBLIC_SITE_URL` | Vercel production URL | Canonical URL for metadata, sitemap and robots. |

**Approximate cost** with the default Gemini 2.5 Flash (at the time of writing): a 10-page document ≈ ₹1–2 to
translate; a scanned page ≈ ₹0.2; a typical article explanation ≈ ₹0.2–0.5. Cached link explanations are free.
On the free tier, usage is limited by AI Gateway's free allowance.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest unit tests |

`predev` / `prebuild` run `scripts/sync-static-assets.mjs`, which copies the PDF.js worker and the Liberation Sans
fonts (used by Word → PDF and translated PDFs) from `node_modules` into `public/`.

## Known limitations

- **Exact layout for PDFs** is best-effort: translated text is fitted into each original paragraph box (shrinking if
  needed) on a white background, so text over coloured backgrounds or images shows a white patch. Scanned pages
  and images are rebuilt in a clean layout instead.
- Text in complex scripts (Indic, Arabic…) inside generated PDFs is rendered as high-resolution images of text, so
  it isn't selectable in the PDF. The DOCX output contains real, editable text.
- **YouTube**: needs captions/transcripts. YouTube sometimes blocks cloud servers from downloading them; the tool then
  says so and offers "Paste text". It never summarises from the title alone.
- Pages behind logins/paywalls or that render only with JavaScript can't be fetched — use "Paste text".
- Handwriting OCR works for neat handwriting; messy handwriting is flagged as low confidence.
- `.doc` (old Word), `.pptx`, `.xlsx` and HEIC photos aren't supported yet (save as `.docx` / export as PDF / JPG).
- Daily quotas are best-effort per region (Runtime Cache); the AI Gateway budget is the real spend cap.

## Project layout

```
src/
  app/
    api/understand/    link → extraction → streamed structured explanation (NDJSON)
    api/translate/     analyze (language, glossary) + batched contextual translation
    api/ocr/           page image → structured text (vision model)
    …                  pages, sitemap, robots, OG image, policies
  components/
    tools/ai/          TranslateTool, UnderstandTool
    ai/                LanguageSelect
    tools/             every other tool + ToolResolver (lazy loading)
  lib/
    ai/                server plumbing (models, quotas, BotID, cache, errors), client helpers, languages
    understand/        safe fetch, extraction, YouTube, prompts/schema
    translate/         document model, extractors, DOCX in-place engine, output builders, pipeline
    tools-registry.ts  tool metadata, SEO copy, FAQs
```

## Deployment

Deployed on Vercel from `main`. Security headers (CSP, frame and referrer policies, camera permission) are set in
`next.config.ts`, wrapped with `withBotId`. CI (`.github/workflows/ci.yml`) runs lint, type-check, tests, build and
a dependency audit on every push and pull request.
