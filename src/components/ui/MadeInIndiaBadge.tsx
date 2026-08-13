"use client";

import React from "react";

export function SpinningAshokChakra({ className = "w-4 h-4" }: { className?: string }) {
  // 24 spokes at 15-degree intervals
  const spokes = Array.from({ length: 24 }).map((_, i) => {
    const angle = (i * 15 * Math.PI) / 180;
    const x2 = 12 + 9.5 * Math.cos(angle);
    const y2 = 12 + 9.5 * Math.sin(angle);
    return <line key={i} x1="12" y1="12" x2={x2} y2={y2} stroke="currentColor" strokeWidth="0.85" />;
  });

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`${className} animate-[spin_10s_linear_infinite] shrink-0`}
      aria-label="Ashok Chakra"
    >
      {/* Outer Rim */}
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.3" />
      {/* Inner Hub */}
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      {/* 24 Spokes */}
      {spokes}
    </svg>
  );
}

export function MadeInIndiaBadge() {
  return (
    <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white/80 dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] shadow-2xs backdrop-blur-xs select-none">
      {/* Spinning 24-spoke Ashok Chakra emblem on the LEFT */}
      <div className="p-1 rounded-xl bg-[#F4F0E6] dark:bg-zinc-800/80 flex items-center justify-center border border-[#E2DDD0] dark:border-zinc-700/60">
        <SpinningAshokChakra className="w-3.5 h-3.5 text-[#0038A8] dark:text-[#60A5FA]" />
      </div>

      <div className="inline-flex items-center gap-1.5 font-extrabold tracking-[0.18em] text-xs uppercase">
        {/* Normal website text color for "CRAFTED WITH PRIDE IN" */}
        <span className="text-[#141517] dark:text-[#F4F0E6]">
          Crafted with pride in
        </span>

        {/* ONLY "INDIA" HAS CONTINUOUS FLOWING TRI-COLOR GRADIENT */}
        <span className="animate-flow-tricolor">
          India
        </span>
      </div>
    </div>
  );
}
