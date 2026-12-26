"use client";

import { useCallback, useEffect, useState } from "react";
import { THEME_STORAGE_KEY, THEMES, type ThemeMode, type ThemeTokens } from "@/lib/constants";

function applyThemeToDocument(mode: ThemeMode) {
  const tokens = THEMES[mode];
  const root = document.documentElement;
  root.setAttribute("data-theme", mode);
  root.style.setProperty("--bg-primary", tokens.bgPrimary);
  root.style.setProperty("--accent", tokens.accent);
  root.style.setProperty("--accent-bright", tokens.accentBright);
  root.style.setProperty("--accent-secondary", tokens.accentSecondary);
  root.style.setProperty("--accent-glow", tokens.accentGlow);
  root.style.setProperty("--accent-soft", tokens.accentSoft);
  root.style.setProperty("--text-primary", tokens.textPrimary);
}

export interface UseThemeResult {
  theme: ThemeMode;
  tokens: ThemeTokens;
  mounted: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export function useTheme(): UseThemeResult {
  const [theme, setThemeState] = useState<ThemeMode>("blue");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let initial: ThemeMode = "blue";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "wine" || saved === "blue") {
        initial = saved;
      } else {
        const attr = document.documentElement.getAttribute("data-theme");
        if (attr === "wine" || attr === "blue") {
          initial = attr;
        }
      }
    } catch {
      // Ignore storage access errors
    }
    setThemeState(initial);
    applyThemeToDocument(initial);
    setMounted(true);

    const handleThemeEvent = (e: Event) => {
      const custom = e as CustomEvent<ThemeMode>;
      if (custom.detail === "wine" || custom.detail === "blue") {
        setThemeState(custom.detail);
        applyThemeToDocument(custom.detail);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === "wine" || e.newValue === "blue")) {
        setThemeState(e.newValue);
        applyThemeToDocument(e.newValue);
      }
    };

    window.addEventListener("rg-theme-change", handleThemeEvent);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("rg-theme-change", handleThemeEvent);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    applyThemeToDocument(mode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new CustomEvent<ThemeMode>("rg-theme-change", { detail: mode }));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "wine" ? "blue" : "wine");
  }, [theme, setTheme]);

  return {
    theme,
    tokens: THEMES[theme],
    mounted,
    setTheme,
    toggleTheme,
  };
}
