import type { Metadata, Viewport } from "next";
import { Outfit, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { themeInitScript } from "@/components/layout/ThemeToggle";
import { SITE } from "@/lib/site";

// Self-hosted at build time by next/font: no request to Google from the visitor's browser.
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], display: "swap" });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Free, private online tools for PDFs, images & more`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "merge pdf",
    "compress pdf",
    "pdf to word",
    "image compressor",
    "qr code generator",
    "gst calculator",
    "emi calculator",
    "json formatter",
    "private online tools",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F0E6" },
    { media: "(prefers-color-scheme: dark)", color: "#111215" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${outfit.variable} ${spaceGrotesk.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased bg-nettie-bg text-zinc-900 dark:text-zinc-100 flex flex-col min-h-screen selection:bg-gold selection:text-white">
        <a
          href="#main"
          className="sr-only-focusable fixed top-2 left-2 z-[100] px-4 py-2 rounded-xl bg-ink text-ivory text-xs font-bold"
        >
          Skip to content
        </a>
        <Header />
        <main
          id="main"
          className="flex-1 max-w-[1920px] 2xl:max-w-[2400px] w-full mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 pt-3 sm:pt-6 pb-8 sm:pb-12"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
