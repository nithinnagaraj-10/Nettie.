"use client";

import React, { useState } from "react";
import { FileSpreadsheet, Download, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { downloadFile } from "@/lib/utils";
import { jsonToCsv } from "@/lib/csv";

export function JsonToCsvTool() {
  const [jsonInput, setJsonInput] = useState<string>(
    JSON.stringify(
      [
        { id: 1, name: "Alice Johnson", role: "Developer", email: "alice@example.com" },
        { id: 2, name: "Bob Smith", role: "Designer", email: "bob@example.com" },
        { id: 3, name: "Carol White", role: "Product", email: "carol@example.com" },
      ],
      null,
      2
    )
  );

  const [csvOutput, setCsvOutput] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleConvert = () => {
    setError(null);
    try {
      setCsvOutput(jsonToCsv(jsonInput).csv);
    } catch (err) {
      setCsvOutput("");
      setError(err instanceof SyntaxError ? `Invalid JSON: ${err.message}` : err instanceof Error ? err.message : "Conversion failed.");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(csvOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob(["﻿" + csvOutput], { type: "text/csv;charset=utf-8;" });
    downloadFile(blob, "data.csv");
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <label htmlFor="jsontocsv-json-data-input-array-of-objec-1" className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
            JSON Data Input (Array of Objects)
          </label>
          <Button variant="primary" size="sm" onClick={handleConvert}>
            <FileSpreadsheet className="w-4 h-4 mr-1.5" /> Convert to CSV
          </Button>
        </div>

        <textarea id="jsontocsv-json-data-input-array-of-objec-1"
          rows={8}
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          className="w-full p-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ink dark:focus:ring-ivory"
          placeholder="Paste JSON array here..."
        />
      </div>

      {csvOutput && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-gold dark:text-gold-soft uppercase tracking-wider">
              Generated CSV Output
            </h4>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="w-4 h-4 mr-1 text-gold dark:text-gold-soft" /> : <Copy className="w-4 h-4 mr-1" />}
                {copied ? "Copied" : "Copy CSV"}
              </Button>
              <Button variant="primary" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-1" /> Download .CSV File
              </Button>
            </div>
          </div>

          <textarea
            rows={8}
            readOnly
            value={csvOutput}
            className="w-full p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-mono text-zinc-800 dark:text-zinc-200"
          />
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 font-medium text-center bg-red-50 dark:bg-red-950/50 p-3 rounded-xl">
          {error}
        </p>
      )}
    </div>
  );
}
