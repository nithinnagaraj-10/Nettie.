import React from "react";
import Link from "next/link";
import { NettieLogo } from "@/components/ui/NettieLogo";
import { MadeInIndiaBadge } from "@/components/ui/MadeInIndiaBadge";

export function Footer() {
  return (
    <footer className="w-full border-t border-line dark:border-line-dark bg-ivory dark:bg-night text-muted dark:text-zinc-400 text-xs transition-colors">
      <div className="max-w-[1920px] 2xl:max-w-[2400px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2" aria-label="NETTIE. home">
              <NettieLogo size="sm" />
            </Link>

            <p className="text-muted dark:text-zinc-400 leading-relaxed max-w-sm font-sans">
              Useful tools without unnecessary friction. Free, no account, no cookies, no analytics. Everyday tools run on your device; AI tools are clearly labelled.
            </p>

            <div className="pt-1">
              <MadeInIndiaBadge />
            </div>
          </div>

          {/* Categories */}
          <div>
            <h2 className="font-bold text-ink dark:text-ivory text-sm mb-3">Tool categories</h2>
            <ul className="space-y-2">
              <li>
                <Link href="/tools?cat=pdf-documents" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  PDF & Documents
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=images" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Images & Media
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=qr-scanning" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  QR & Barcodes
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=text" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Text & Writing
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=calculators" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Calculators & Finance
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=developer" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Developer Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy & Trust */}
          <div>
            <h2 className="font-bold text-ink dark:text-ivory text-sm mb-3">Privacy & legal</h2>
            <ul className="space-y-2">
              <li>
                <Link href="/privacy" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Terms of use
                </Link>
              </li>
              <li>
                <Link href="/acceptable-use" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Acceptable use
                </Link>
              </li>
              <li>
                <Link href="/privacy#who-processes-data" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Third parties
                </Link>
              </li>
            </ul>
          </div>

          {/* Product */}
          <div>
            <h2 className="font-bold text-ink dark:text-ivory text-sm mb-3">NETTIE.</h2>
            <ul className="space-y-2">
              <li>
                <Link href="/tools" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  All tools
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Free forever
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-gold dark:hover:text-gold-soft transition-colors">
                  Your history
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-line dark:border-line-dark flex flex-col sm:flex-row items-center justify-between gap-4 text-muted dark:text-zinc-500">
          <p>© {new Date().getFullYear()} NETTIE. Non-AI tools process files on your device; AI tools never store your content.</p>
          <div className="flex items-center gap-4">
            <span>No Ads</span>
            <span>•</span>
            <span>No Tracking</span>
            <span>•</span>
            <span>No Account Required</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
