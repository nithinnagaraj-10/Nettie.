/** Canonical site settings shared by metadata, sitemap and robots. */
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  // Set automatically by Vercel for every deployment.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const SITE = {
  name: "NETTIE.",
  url: resolveSiteUrl(),
  tagline: "Useful tools. Nothing unnecessary. Private by design.",
  description:
    "Free, private online tools for PDFs, images, QR codes, text, calculators and code — plus AI document translation and link explanations in 60+ languages, including all major Indian languages.",
  contactEmail: "support@nettie.app",
} as const;
