"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function TextFormatterTool() {
  const [text, setText] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const applyTransformation = (type: string) => {
    if (!text) return;
    let result = text;

    switch (type) {
      case "uppercase":
        result = text.toUpperCase();
        break;
      case "lowercase":
        result = text.toLowerCase();
        break;
      case "titlecase":
        result = text.replace(
          /\w\S*/g,
          (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
        break;
      case "sentencecase":
        result = text.toLowerCase().replace(/(^\s*\w|[\.\!\?]\s*\w)/g, (c) => c.toUpperCase());
        break;
      case "camelcase":
        result = text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
        break;
      case "kebabcase":
        result = text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
        break;
      case "snakecase":
        result = text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+/g, "_")
          .replace(/^_+|_+$_/g, "");
        break;
      case "trim":
        result = text
          .split("\n")
          .map((line) => line.trim())
          .join("\n");
        break;
      case "dedupe":
        const lines = text.split("\n");
        result = Array.from(new Set(lines)).join("\n");
        break;
      case "sort":
        result = text.split("\n").sort().join("\n");
        break;
      case "stripempty":
        result = text
          .split("\n")
          .filter((line) => line.trim().length > 0)
          .join("\n");
        break;
    }

    setText(result);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setText("");
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        {/* Action Controls */}
        <div>
          <label htmlFor="textformatter-transformations-sanitizers-1" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-2">
            Transformations & Sanitizers
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "uppercase", label: "UPPERCASE" },
              { id: "lowercase", label: "lowercase" },
              { id: "titlecase", label: "Title Case" },
              { id: "sentencecase", label: "Sentence case" },
              { id: "camelcase", label: "camelCase" },
              { id: "kebabcase", label: "kebab-case" },
              { id: "snakecase", label: "snake_case" },
              { id: "trim", label: "Trim Lines" },
              { id: "dedupe", label: "Remove Duplicates" },
              { id: "sort", label: "Sort Alphabetically" },
              { id: "stripempty", label: "Remove Empty Lines" },
            ].map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => applyTransformation(op.id)}
                className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/80 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-ink dark:hover:border-ivory hover:text-ink dark:hover:text-ivory transition-colors"
              >
                {op.label}
              </button>
            ))}
          </div>
        </div>

        {/* Text Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">
              Length: {text.length} characters • {text ? text.trim().split(/\s+/).length : 0} words
            </span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleClear}>
                Clear
              </Button>
              <Button variant="primary" size="sm" onClick={handleCopy} disabled={!text}>
                {copied ? <Check className="w-4 h-4 mr-1 text-gold dark:text-gold-soft" /> : <Copy className="w-4 h-4 mr-1" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>

          <textarea id="textformatter-transformations-sanitizers-1"
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type text to format..."
            className="w-full p-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-ink dark:focus:ring-ivory leading-relaxed font-mono"
          />
        </div>
      </div>
    </div>
  );
}
