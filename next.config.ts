import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Everything runs in the browser, so the policy only needs to allow our own origin
// plus blob:/data: URLs that the tools create for previews, downloads and workers.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  // Plagiarism Checker searches short phrases on Wikipedia and OpenAlex (free public APIs).
  "connect-src 'self' blob: data: https://*.wikipedia.org https://api.openalex.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/pdf.worker.min.mjs",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  async redirects() {
    // Accounts and paid checkout were removed; keep old links working.
    return [
      { source: "/login", destination: "/history", permanent: true },
      { source: "/signup", destination: "/history", permanent: true },
      { source: "/account", destination: "/history", permanent: true },
    ];
  },
};

export default nextConfig;
