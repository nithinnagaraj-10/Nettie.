"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { CommandPalette } from "./CommandPalette";
import { NettieLogo } from "@/components/ui/NettieLogo";

export function Header() {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      } else if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6]/90 dark:bg-[#111215]/90 backdrop-blur-md transition-colors">
        <div className="max-w-[1920px] 2xl:max-w-[2400px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <NettieLogo size="md" />
          </Link>

          {/* Right Navigation & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/tools"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl text-xs font-semibold text-[#141517] dark:text-[#F4F0E6] hover:bg-[#EFEBE0] dark:hover:bg-zinc-800 transition-colors"
            >
              All Tools
            </Link>
            <Link
              href="/privacy"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl text-xs font-semibold text-[#141517] dark:text-[#F4F0E6] hover:bg-[#EFEBE0] dark:hover:bg-zinc-800 transition-colors"
            >
              Privacy Policy
            </Link>

            {/* Auth / Account Links */}
            <Link
              href="/login"
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#141517] dark:text-[#F4F0E6] hover:bg-[#EFEBE0] dark:hover:bg-zinc-800 transition-colors"
            >
              Login
            </Link>

            <Link
              href="/signup"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#D33833] hover:bg-[#B82B27] text-white shadow-xs transition-colors cursor-pointer"
            >
              Sign up
            </Link>

            <ThemeToggle />

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="sm:hidden p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-[#EFEBE0] dark:hover:bg-zinc-800"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="sm:hidden border-t border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6] dark:bg-[#111215] px-4 py-4 space-y-2">
            <Link
              href="/tools"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl bg-[#EFEBE0] dark:bg-[#18191D] text-xs font-semibold text-center text-[#141517] dark:text-[#F4F0E6]"
            >
              All Tools
            </Link>
            <Link
              href="/privacy"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl bg-[#EFEBE0] dark:bg-[#18191D] text-xs font-semibold text-center text-[#141517] dark:text-[#F4F0E6]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl bg-[#EFEBE0] dark:bg-[#18191D] text-xs font-semibold text-center text-[#141517] dark:text-[#F4F0E6]"
            >
              Login
            </Link>
            <Link
              href="/signup"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl bg-[#D33833] text-white text-xs font-bold text-center"
            >
              Sign up
            </Link>
          </div>
        )}
      </header>

      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
    </>
  );
}
