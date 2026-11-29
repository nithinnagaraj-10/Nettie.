// Copies assets that must be served as static files from installed packages into /public:
//  - the PDF.js worker, so the library and its worker can never drift apart;
//  - Liberation Sans (SIL OFL), a Unicode font embedded by the Word → PDF tool.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = require.resolve("pdfjs-dist/build/pdf.worker.min.mjs");
const destDir = join(root, "public");
mkdirSync(destDir, { recursive: true });
copyFileSync(src, join(destDir, "pdf.worker.min.mjs"));
const fontsSrc = join(dirname(require.resolve("pdfjs-dist/package.json")), "standard_fonts");
const fontsDest = join(destDir, "fonts");
mkdirSync(fontsDest, { recursive: true });
for (const f of [
  "LiberationSans-Regular.ttf",
  "LiberationSans-Bold.ttf",
  "LiberationSans-Italic.ttf",
  "LiberationSans-BoldItalic.ttf",
  "LICENSE_LIBERATION",
]) {
  copyFileSync(join(fontsSrc, f), join(fontsDest, f));
}
console.log(`[sync-static-assets] copied pdfjs-dist ${require("pdfjs-dist/package.json").version} worker`);
