"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, ArrowRight, Lock, Zap, CheckCircle2 } from "lucide-react";
import { CATEGORY_MAP, ToolCategory, TOOLS_REGISTRY } from "@/lib/tools-registry";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { NettieToolmark } from "@/components/ui/NettieToolmark";

export default function HomePage() {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | "all">("all");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const searchPlaceholders = [
    "Compress a PDF",
    "Convert an image to PDF",
    "Create a QR code",
    "Format JSON data",
    "Calculate EMI loan",
    "Remove image background",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % searchPlaceholders.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [searchPlaceholders.length]);

  const categories: (ToolCategory | "all")[] = [
    "all",
    "pdf-documents",
    "images",
    "qr-scanning",
    "text",
    "calculators",
    "developer",
  ];

  const filteredTools = TOOLS_REGISTRY.filter((tool) => {
    return selectedCategory === "all" || tool.category === selectedCategory;
  });

  return (
    <div className="space-y-12 sm:space-y-16 w-full">
      {/* Hero Section */}
      <section className="text-center space-y-5 pt-2 sm:pt-4">
        <div className="space-y-3">
          <p className="text-xs uppercase font-extrabold tracking-widest text-[#9E8A63] dark:text-[#D4C39C]">
            Little things, handled.
          </p>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#141517] dark:text-[#F4F0E6] leading-[1.08] max-w-3xl mx-auto">
            Simple tools for everyday digital work.
          </h1>
        </div>

        <p className="text-sm sm:text-base text-[#64676E] dark:text-zinc-400 max-w-lg mx-auto leading-relaxed font-sans">
          Convert, compress, calculate, format and create — without unnecessary hassle or forced accounts.
        </p>

        {/* Search Field */}
        <div className="max-w-xl mx-auto pt-2">
          <div
            onClick={() => setIsPaletteOpen(true)}
            className="w-full flex items-center justify-between px-5 py-4 rounded-2xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] shadow-xs text-zinc-500 dark:text-zinc-400 text-sm font-medium hover:border-[#141517] dark:hover:border-zinc-500 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <Search className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] group-hover:scale-110 transition-transform" />
              <span className="text-zinc-700 dark:text-zinc-300 font-sans">
                What do you need to do?{" "}
                <span className="text-zinc-400 text-xs font-normal italic ml-1">
                  e.g. {searchPlaceholders[placeholderIndex]}
                </span>
              </span>
            </div>
            <kbd className="font-mono text-[11px] bg-[#F4F0E6] dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-400 border border-[#E2DDD0] dark:border-zinc-700">
              ⌘K / /
            </kbd>
          </div>
        </div>
      </section>

      {/* SINGLE UNIFIED UTILITY CATALOG SECTION */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#E2DDD0] dark:border-[#25272D] pb-3 flex-wrap gap-3">
          <h2 className="text-xs uppercase font-extrabold tracking-wider text-[#141517] dark:text-[#F4F0E6]">
            Tools
          </h2>

          <div className="flex items-center gap-1 overflow-x-auto py-1">
            {categories.map((cat) => {
              const label = cat === "all" ? "All Tools" : CATEGORY_MAP[cat as ToolCategory].name;
              const isSelected = selectedCategory === cat;

              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    isSelected
                      ? "bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517]"
                      : "text-[#64676E] dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-5">
          {filteredTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.slug}`}
              className="group p-5 rounded-2xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] hover:border-[#141517] dark:hover:border-zinc-500 shadow-2xs hover:shadow-xs transition-all duration-150 flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* NETTIE TOOLMARK + Status Indicator */}
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-[#F4F0E6] dark:bg-zinc-800/80">
                    <NettieToolmark slug={tool.slug} size="md" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#64676E] dark:text-zinc-400">
                    {tool.processingMode === "local" ? "ON DEVICE" : "LOCAL-FIRST"}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-[#141517] dark:text-[#F4F0E6] group-hover:text-[#9E8A63] dark:group-hover:text-[#D4C39C] transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-[#64676E] dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-3 flex items-center justify-between border-t border-[#F4F0E6] dark:border-zinc-800/80 text-xs font-semibold text-[#141517] dark:text-[#F4F0E6]">
                <span>Use tool</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-[#9E8A63] dark:text-[#D4C39C]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PRIVATE BY DESIGN */}
      <section className="p-8 sm:p-10 rounded-2xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] space-y-6">
        <div className="space-y-2">
          <p className="text-xs uppercase font-extrabold tracking-wider text-[#9E8A63] dark:text-[#D4C39C]">
            Private by Design
          </p>
          <h3 className="text-2xl font-black text-[#141517] dark:text-[#F4F0E6] tracking-tight">
            Your files are processed on your device whenever possible.
          </h3>
          <p className="text-sm text-[#64676E] dark:text-zinc-400 leading-relaxed max-w-2xl font-sans">
            No mandatory account required for normal tool usage. No forced signups, no tracking cookies, and zero server data retention for local WASM jobs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#F4F0E6] dark:border-zinc-800/80 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-[#141517] dark:text-[#F4F0E6] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> On-Device Processing
            </div>
            <p className="text-[#64676E] dark:text-zinc-400 leading-relaxed">
              Files process directly in your browser memory using WebAssembly & Workers.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-[#141517] dark:text-[#F4F0E6] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> Zero Latency
            </div>
            <p className="text-[#64676E] dark:text-zinc-400 leading-relaxed">
              No waiting for slow server uploads, remote cloud processing, or queue delays.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-[#141517] dark:text-[#F4F0E6] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> No Forced Accounts
            </div>
            <p className="text-[#64676E] dark:text-zinc-400 leading-relaxed">
              Open nettie, fix your task, download your file, and leave.
            </p>
          </div>
        </div>
      </section>

      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
    </div>
  );
}
