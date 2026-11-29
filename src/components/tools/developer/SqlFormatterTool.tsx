"use client";

import React, { useState } from "react";
import { format as formatSql, type SqlLanguage } from "sql-formatter";
import { Database, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function SqlFormatterTool() {
  const [sqlInput, setSqlInput] = useState<string>(
    "SELECT u.id, u.name, u.email, count(o.id) as total_orders FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE u.status = 'active' GROUP BY u.id HAVING total_orders > 5 ORDER BY total_orders DESC LIMIT 10;"
  );
  const [dialect, setDialect] = useState<SqlLanguage>("sql");
  const [keywordCase, setKeywordCase] = useState<"upper" | "lower">("upper");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormat = () => {
    setError(null);
    try {
      const formatted = formatSql(sqlInput, {
        language: dialect,
        keywordCase: keywordCase,
      });
      setSqlInput(formatted);
    } catch {
      setError("Failed to format SQL statement. Check query syntax.");
    }
  };

  const handleMinify = () => {
    setError(null);
    try {
      const minified = sqlInput.replace(/\s+/g, " ").trim();
      setSqlInput(minified);
    } catch {
      setError("Failed to minify SQL.");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlInput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleFormat}>
              <Database className="w-4 h-4 mr-1.5" /> Format SQL
            </Button>
            <Button variant="outline" size="sm" onClick={handleMinify}>
              Minify
            </Button>
            <select
              value={dialect}
              onChange={(e) => setDialect(e.target.value as SqlLanguage)}
              className="h-8 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 text-xs font-medium"
            >
              <option value="sql">Standard SQL</option>
              <option value="mysql">MySQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="sqlite">SQLite</option>
              <option value="tsql">T-SQL (SQL Server)</option>
            </select>
            <select
              value={keywordCase}
              onChange={(e) => setKeywordCase(e.target.value as "upper" | "lower")}
              className="h-8 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 text-xs font-medium"
            >
              <option value="upper">UPPERCASE Keywords</option>
              <option value="lower">lowercase Keywords</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4 mr-1 text-gold dark:text-gold-soft" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "Copied" : "Copy Query"}
            </Button>
          </div>
        </div>

        {/* Editor */}
        <textarea
          rows={12}
          value={sqlInput}
          onChange={(e) => setSqlInput(e.target.value)}
          className="w-full p-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ink dark:focus:ring-ivory leading-relaxed"
          placeholder="Paste SQL queries here..."
        />

        {error && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
