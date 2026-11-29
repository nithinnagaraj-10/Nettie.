"use client";

import React, { useId } from "react";
import { ChevronDown, Languages } from "lucide-react";
import { LANGUAGES } from "@/lib/ai/languages";
import { cn } from "@/lib/utils";

/**
 * Native <select> (best accessibility, great on phones) styled to match the site,
 * grouped into Indian and world languages, showing each name in its own script.
 */
export function LanguageSelect({
  label,
  value,
  onChange,
  allowAuto = false,
  autoLabel = "Detect automatically",
  className,
}: {
  label: string;
  value: string;
  onChange: (code: string) => void;
  allowAuto?: boolean;
  autoLabel?: string;
  className?: string;
}) {
  const id = useId();
  const groups: { title: string; items: typeof LANGUAGES }[] = [
    { title: "Indian languages", items: LANGUAGES.filter((l) => l.group === "Indian") },
    { title: "World languages", items: LANGUAGES.filter((l) => l.group === "World") },
  ];
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-[11px] font-bold uppercase tracking-wider text-muted dark:text-zinc-400">
        {label}
      </label>
      <div className="relative">
        <Languages className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold dark:text-gold-soft" aria-hidden="true" />
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-11 appearance-none pl-9 pr-9 rounded-xl border border-line dark:border-line-dark bg-white dark:bg-coal text-sm font-medium text-ink dark:text-ivory hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors cursor-pointer"
        >
          {allowAuto && <option value="auto">{autoLabel}</option>}
          <option value="en">English</option>
          {groups.map((g) => (
            <optgroup key={g.title} label={g.title}>
              {g.items
                .filter((l) => l.code !== "en")
                .map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} · {l.native}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" aria-hidden="true" />
      </div>
    </div>
  );
}

const PREF_KEY = "nettie_ai_language";

export function rememberLanguage(code: string) {
  try {
    localStorage.setItem(PREF_KEY, code);
  } catch {
    /* ignore */
  }
}

export function recallLanguage(): string | null {
  try {
    return localStorage.getItem(PREF_KEY);
  } catch {
    return null;
  }
}
