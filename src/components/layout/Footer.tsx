import React from "react";
import Link from "next/link";
import { NettieLogo } from "@/components/ui/NettieLogo";
import { MadeInIndiaBadge } from "@/components/ui/MadeInIndiaBadge";

export function Footer() {
  return (
    <footer className="w-full border-t border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6] dark:bg-[#111215] text-[#64676E] dark:text-zinc-400 text-xs transition-colors">
      <div className="max-w-[1920px] 2xl:max-w-[2400px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <NettieLogo size="sm" />
            </Link>

            <p className="text-[#64676E] dark:text-zinc-400 leading-relaxed max-w-sm font-sans">
              Useful tools without unnecessary friction. Built with privacy and security as product fundamentals. No accounts required, no mandatory cookies, and zero server data retention.
            </p>

            <div className="pt-1">
              <MadeInIndiaBadge />
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-bold text-[#141517] dark:text-[#F4F0E6] text-sm mb-3">
              Tool Categories
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/tools?cat=pdf-documents" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  PDF & Documents
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=images" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Images & Media
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=qr-scanning" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  QR & Barcodes
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=text" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Text & Writing
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=calculators" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Calculators & Finance
                </Link>
              </li>
              <li>
                <Link href="/tools?cat=developer" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Developer Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy & Trust */}
          <div>
            <h4 className="font-bold text-[#141517] dark:text-[#F4F0E6] text-sm mb-3">
              Privacy & Legal
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/privacy" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Privacy Policy & Compliance Matrix
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Honest Business Model
                </Link>
              </li>
              <li>
                <Link href="/acceptable-use" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Acceptable Use & CSAM Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy#who-processes-data" className="hover:text-[#9E8A63] dark:hover:text-[#D4C39C] transition-colors">
                  Third-Party Dependency Registry
                </Link>
              </li>
            </ul>
          </div>

          {/* Standards */}
          <div>
            <h4 className="font-bold text-[#141517] dark:text-[#F4F0E6] text-sm mb-3">
              Global Compliance
            </h4>
            <div className="space-y-2 text-[#64676E] dark:text-zinc-400">
              <p>• GDPR Baseline Compliant</p>
              <p>• CCPA / CPRA Compliant</p>
              <p>• India DPDP Act Ready</p>
              <p>• WCAG 2.1 AA Accessible</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#E2DDD0] dark:border-[#25272D] flex flex-col sm:flex-row items-center justify-between gap-4 text-[#64676E] dark:text-zinc-500">
          <p>© {new Date().getFullYear()} nettie. Platform. Built for privacy, speed, and trust worldwide.</p>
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
