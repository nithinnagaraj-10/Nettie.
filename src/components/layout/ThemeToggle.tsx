"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "nettie_theme";
const ORDER: ThemePreference[] = ["system", "light", "dark"];

/**
 * Runs before first paint (inlined in <head>) so the page never flashes the wrong theme.
 * Keep in sync with applyTheme() below.
 */
export const themeInitScript = `(function(){try{var p=localStorage.getItem("${STORAGE_KEY}")||"system";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

function applyTheme(pref: ThemePreference) {
  const dark =
    pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

function readPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function ThemeToggle() {
  // null until mounted, so server and client render the same markup.
  const [pref, setPref] = useState<ThemePreference | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setPref(readPreference());
    sync();
    const onSystemChange = () => {
      if (readPreference() === "system") applyTheme("system");
    };
    media.addEventListener("change", onSystemChange);
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(pref ?? "system") + 1) % ORDER.length];
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable: still apply for this visit */
    }
    applyTheme(next);
    setPref(next);
  };

  const current = pref ?? "system";
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;
  const label = `Theme: ${current}. Switch theme`;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={label}
      title={label}
      className="p-2 rounded-xl text-ink dark:text-ivory hover:bg-sand dark:hover:bg-zinc-800 transition-colors"
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}
