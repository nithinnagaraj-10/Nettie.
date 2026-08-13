"use client";

import React, { useState } from "react";
import { Braces, Copy, Check, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function JsonFormatterTool() {
  const [jsonInput, setJsonInput] = useState<string>(
    JSON.stringify(
      {
        appName: "NETTIE.",
        privacy: true,
        version: "1.0.0",
        tools: ["merge-pdf", "image-compressor", "json-formatter"],
        architecture: { localProcessing: true, serverLogs: false },
      },
      null,
      2
    )
  );

  const [indentSize, setIndentSize] = useState<number>(2);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFormat = () => {
    setErrorDetails(null);
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, indentSize));
    } catch (err: any) {
      setErrorDetails(err.message || "Invalid JSON format syntax.");
    }
  };

  const handleMinify = () => {
    setErrorDetails(null);
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed));
    } catch (err: any) {
      setErrorDetails(err.message || "Invalid JSON format syntax.");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonInput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonInput], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleFormat}>
              <Braces className="w-4 h-4 mr-1.5" /> Format JSON
            </Button>
            <Button variant="outline" size="sm" onClick={handleMinify}>
              Minify
            </Button>
            <select
              value={indentSize}
              onChange={(e) => setIndentSize(Number(e.target.value))}
              className="h-8 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 text-xs"
            >
              <option value={2}>2 Spaces</option>
              <option value={4}>4 Spaces</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4 mr-1 text-[#9E8A63] dark:text-[#D4C39C]" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-1" /> Download
            </Button>
          </div>
        </div>

        {/* Editor */}
        <textarea
          rows={14}
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          className="w-full p-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6] leading-relaxed"
          placeholder="Paste JSON string here..."
        />

        {/* Error message */}
        {errorDetails ? (
          <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>JSON Syntax Error: {errorDetails}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-[#9E8A63] dark:text-[#D4C39C]">
            <CheckCircle2 className="w-4 h-4" />
            <span>Valid JSON payload structure</span>
          </div>
        )}
      </div>
    </div>
  );
}
