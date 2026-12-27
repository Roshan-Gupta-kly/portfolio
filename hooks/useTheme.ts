"use client";

import { useCallback, useEffect, useState } from "react";
import {
  SURFACE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  THEMES,
  type SurfaceMode,
  type ThemeMode,
  type ThemeTokens,
} from "@/lib/constants";

function applyThemeToDocument(mode: ThemeMode, surface: SurfaceMode) {
  const tokens = THEMES[mode];
  const root = document.documentElement;
  root.setAttribute("data-theme", mode);
  root.setAttribute("data-surface", surface);

  if (surface === "light") {
    root.style.setProperty("--bg-primary", mode === "wine" ? "#fcf8fa" : "#f7f9fc");
    root.style.setProperty("--text-primary", "#0b1220");
  } else {
    root.style.setProperty("--bg-primary", tokens.bgPrimary);
    root.style.setProperty("--text-primary", tokens.textPrimary);
  }

  root.style.setProperty("--accent", tokens.accent);
  root.style.setProperty("--accent-bright", tokens.accentBright);
  root.style.setProperty("--accent-secondary", tokens.accentSecondary);
  root.style.setProperty("--accent-glow", tokens.accentGlow);
  root.style.setProperty("--accent-soft", tokens.accentSoft);
}

export interface UseThemeResult {
  theme: ThemeMode;
  surface: SurfaceMode;
  tokens: ThemeTokens;
  mounted: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  setSurface: (mode: SurfaceMode) => void;
  toggleSurface: () => void;
}

export function useTheme(): UseThemeResult {
  const [theme, setThemeState] = useState<ThemeMode>("blue");
  const [surface, setSurfaceState] = useState<SurfaceMode>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let initialTheme: ThemeMode = "blue";
    let initialSurface: SurfaceMode = "dark";
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "wine" || savedTheme === "blue") {
        initialTheme = savedTheme;
      } else {
        const attr = document.documentElement.getAttribute("data-theme");
        if (attr === "wine" || attr === "blue") {
          initialTheme = attr;
        }
      }

      const savedSurface = window.localStorage.getItem(SURFACE_STORAGE_KEY);
      if (savedSurface === "light" || savedSurface === "dark") {
        initialSurface = savedSurface;
      } else {
        const attrSurface = document.documentElement.getAttribute("data-surface");
        if (attrSurface === "light" || attrSurface === "dark") {
          initialSurface = attrSurface;
        }
      }
    } catch {
      // Ignore storage access errors
    }

    setThemeState(initialTheme);
    setSurfaceState(initialSurface);
    applyThemeToDocument(initialTheme, initialSurface);
    setMounted(true);

    const handleThemeEvent = (e: Event) => {
      const custom = e as CustomEvent<ThemeMode>;
      if (custom.detail === "wine" || custom.detail === "blue") {
        setThemeState(custom.detail);
        const curSurface =
          (document.documentElement.getAttribute("data-surface") as SurfaceMode) === "light"
            ? "light"
            : "dark";
        applyThemeToDocument(custom.detail, curSurface);
      }
    };

    const handleSurfaceEvent = (e: Event) => {
      const custom = e as CustomEvent<SurfaceMode>;
      if (custom.detail === "light" || custom.detail === "dark") {
        setSurfaceState(custom.detail);
        const curTheme =
          (document.documentElement.getAttribute("data-theme") as ThemeMode) === "wine"
            ? "wine"
            : "blue";
        applyThemeToDocument(curTheme, custom.detail);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === "wine" || e.newValue === "blue")) {
        setThemeState(e.newValue);
        const curSurface =
          (document.documentElement.getAttribute("data-surface") as SurfaceMode) === "light"
            ? "light"
            : "dark";
        applyThemeToDocument(e.newValue, curSurface);
      }
      if (e.key === SURFACE_STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        setSurfaceState(e.newValue);
        const curTheme =
          (document.documentElement.getAttribute("data-theme") as ThemeMode) === "wine"
            ? "wine"
            : "blue";
        applyThemeToDocument(curTheme, e.newValue);
      }
    };

    window.addEventListener("rg-theme-change", handleThemeEvent);
    window.addEventListener("rg-surface-change", handleSurfaceEvent);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("rg-theme-change", handleThemeEvent);
      window.removeEventListener("rg-surface-change", handleSurfaceEvent);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const setTheme = useCallback(
    (mode: ThemeMode) => {
      setThemeState(mode);
      applyThemeToDocument(mode, surface);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, mode);
      } catch {
        // Ignore storage access errors
      }
      window.dispatchEvent(new CustomEvent<ThemeMode>("rg-theme-change", { detail: mode }));
    },
    [surface]
  );

  const setSurface = useCallback(
    (mode: SurfaceMode) => {
      setSurfaceState(mode);
      applyThemeToDocument(theme, mode);
      try {
        window.localStorage.setItem(SURFACE_STORAGE_KEY, mode);
      } catch {
        // Ignore storage access errors
      }
      window.dispatchEvent(new CustomEvent<SurfaceMode>("rg-surface-change", { detail: mode }));
    },
    [theme]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "wine" ? "blue" : "wine");
  }, [theme, setTheme]);

  const toggleSurface = useCallback(() => {
    setSurface(surface === "dark" ? "light" : "dark");
  }, [surface, setSurface]);

  return {
    theme,
    surface,
    tokens: THEMES[theme],
    mounted,
    setTheme,
    toggleTheme,
    setSurface,
    toggleSurface,
  };
}
