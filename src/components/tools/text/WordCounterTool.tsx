"use client";

import React, { useState } from "react";
import { Copy, Check, Clock, MessageSquare, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function WordCounterTool() {
  const [text, setText] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const cleanText = text.trim();
  const words = cleanText ? cleanText.split(/\s+/).length : 0;
  const charsWithSpaces = text.length;
  const charsNoSpaces = text.replace(/\s+/g, "").length;
  const sentences = cleanText ? (text.match(/[^.!?]+[.!?]+/g) || []).length || (cleanText ? 1 : 0) : 0;
  const paragraphs = cleanText ? text.split(/\n+/).filter((p) => p.trim().length > 0).length : 0;

  const readingTimeMinutes = Math.ceil(words / 200);
  const speakingTimeMinutes = Math.ceil(words / 130);

  // Keyword density
  const getWordFrequency = () => {
    if (!cleanText) return [];
    const wordList = cleanText
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2);

    const counts: Record<string, number> = {};
    for (const w of wordList) {
      counts[w] = (counts[w] || 0) + 1;
    }

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  };

  const topKeywords = getWordFrequency();

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Words", value: words.toLocaleString() },
          { label: "Characters", value: charsWithSpaces.toLocaleString() },
          { label: "Chars (No Spaces)", value: charsNoSpaces.toLocaleString() },
          { label: "Sentences", value: sentences.toLocaleString() },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-4 rounded-2xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] shadow-2xs text-center"
          >
            <p className="text-[11px] font-semibold text-[#64676E] dark:text-zinc-400 uppercase tracking-wider">
              {stat.label}
            </p>
            <p className="text-2xl sm:text-3xl font-black text-[#141517] dark:text-[#F4F0E6] mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Main Text Editor */}
      <div className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#141517] dark:text-[#F4F0E6]">
            Type or Paste Text Below
          </label>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setText("")}>
              Clear
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopy} disabled={!text}>
              {copied ? <Check className="w-4 h-4 mr-1 text-[#9E8A63] dark:text-[#D4C39C]" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </div>

        <textarea
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste articles, essays, or document text here for instant analytics..."
          className="w-full p-4 rounded-xl border border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6]/40 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6] leading-relaxed font-sans text-[#141517] dark:text-[#F4F0E6]"
        />

        {/* Read & Speak Times */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
              Reading Time: <strong className="text-zinc-800 dark:text-zinc-200">~{readingTimeMinutes} min</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-zinc-500" />
              Speaking Time: <strong className="text-zinc-800 dark:text-zinc-200">~{speakingTimeMinutes} min</strong>
            </span>
          </div>
          <span>Paragraphs: <strong>{paragraphs}</strong></span>
        </div>
      </div>

      {/* Top Keywords */}
      {topKeywords.length > 0 && (
        <div className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl p-6 shadow-2xs space-y-3">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
            <h4 className="text-xs font-bold text-[#141517] dark:text-[#F4F0E6]">
              Top Keyword Density
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {topKeywords.map(([word, count]) => (
              <span
                key={word}
                className="px-3 py-1 rounded-full text-xs bg-[#F4F0E6] dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium"
              >
                {word} <span className="font-bold text-[#141517] dark:text-[#F4F0E6]">({count})</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
