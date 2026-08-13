import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NETTIE. — Premium Privacy-First Online Utility Platform",
  description:
    "Useful digital tools without unnecessary friction. Process PDF files, images, QR codes, finance calculators, and code 100% locally in your browser with complete privacy.",
  keywords: [
    "privacy utility",
    "merge pdf online",
    "compress image private",
    "background remover WASM",
    "gst calculator",
    "emi calculator",
    "json formatter online",
    "qr code generator free",
  ],
  authors: [{ name: "NETTIE. Team" }],
  openGraph: {
    title: "NETTIE. — Useful tools. Nothing unnecessary. Private by design.",
    description:
      "Everyday digital tools for PDFs, images, text, and code. Zero tracking, no accounts required, 100% browser processing.",
    type: "website",
    locale: "en_US",
    siteName: "NETTIE.",
  },
  robots: "index, follow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-nettie-bg text-zinc-900 dark:text-zinc-100 flex flex-col min-h-screen selection:bg-[#9E8A63] selection:text-white`}
      >
        <Header />
        <main className="flex-1 max-w-[1920px] 2xl:max-w-[2400px] w-full mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 pt-3 sm:pt-6 pb-8 sm:pb-12">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
