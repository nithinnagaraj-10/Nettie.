"use client";

import React, { useState } from "react";


export function PercentageCalculatorTool() {
  // Mode 1: What is X% of Y?
  const [m1X, setM1X] = useState<number>(15);
  const [m1Y, setM1Y] = useState<number>(250);

  // Mode 2: X is what % of Y?
  const [m2X, setM2X] = useState<number>(45);
  const [m2Y, setM2Y] = useState<number>(180);

  // Mode 3: % Increase/Decrease from X to Y
  const [m3X, setM3X] = useState<number>(100);
  const [m3Y, setM3Y] = useState<number>(125);

  const m1Result = (m1X * m1Y) / 100;
  const m2Result = m2Y !== 0 ? (m2X / m2Y) * 100 : 0;
  const m3Diff = m3Y - m3X;
  const m3Percent = m3X !== 0 ? (m3Diff / m3X) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Mode 1 */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h4 className="text-xs font-bold text-gold dark:text-gold-soft uppercase tracking-wider">
          Mode 1: Calculate Percentage Amount
        </h4>
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
          <span>What is</span>
          <input
            type="number"
            value={m1X}
            aria-label="Percentage"
            onChange={(e) => setM1X(Number(e.target.value))}
            className="w-24 h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-center"
          />
          <span>% of</span>
          <input
            type="number"
            value={m1Y}
            aria-label="Of value"
            onChange={(e) => setM1Y(Number(e.target.value))}
            className="w-32 h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-center"
          />
          <span>?</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-zinc-500">Result:</span>
          <span className="text-2xl font-black text-gold dark:text-gold-soft font-mono">
            {m1Result.toLocaleString(undefined, { maximumFractionDigits: 4 })}
          </span>
        </div>
      </div>

      {/* Mode 2 */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h4 className="text-xs font-bold text-gold dark:text-gold-soft uppercase tracking-wider">
          Mode 2: Calculate Percentage Proportion
        </h4>
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
          <input
            type="number"
            value={m2X}
            aria-label="Part value"
            onChange={(e) => setM2X(Number(e.target.value))}
            className="w-28 h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-center"
          />
          <span>is what percent of</span>
          <input
            type="number"
            value={m2Y}
            aria-label="Whole value"
            onChange={(e) => setM2Y(Number(e.target.value))}
            className="w-32 h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-center"
          />
          <span>?</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-zinc-500">Result:</span>
          <span className="text-2xl font-black text-gold dark:text-gold-soft font-mono">
            {m2Result.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Mode 3 */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h4 className="text-xs font-bold text-gold dark:text-gold-soft uppercase tracking-wider">
          Mode 3: Percentage Increase / Decrease
        </h4>
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
          <span>Percentage change from</span>
          <input
            type="number"
            value={m3X}
            aria-label="Original value"
            onChange={(e) => setM3X(Number(e.target.value))}
            className="w-28 h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-center"
          />
          <span>to</span>
          <input
            type="number"
            value={m3Y}
            aria-label="New value"
            onChange={(e) => setM3Y(Number(e.target.value))}
            className="w-32 h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-center"
          />
          <span>?</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            {m3Percent >= 0 ? "Increase of:" : "Decrease of:"}
          </span>
          <span
            className={`text-2xl font-black font-mono ${
              m3Percent >= 0 ? "text-gold dark:text-gold-soft" : "text-red-500"
            }`}
          >
            {m3Percent >= 0 ? "+" : ""}{m3Percent.toFixed(2)}%
          </span>
        </div>
      </div>
    </div>
  );
}
