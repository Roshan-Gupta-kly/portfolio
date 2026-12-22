"use client";

import { useTheme } from "@/hooks/useTheme";

export function ThemeSwitcher() {
  const { theme, setTheme, mounted } = useTheme();
  const isWine = !mounted || theme === "wine";

  return (
    <div
      className="fixed top-5 right-5 z-50 flex items-center gap-1 rounded-full border border-[#1a1a1a] bg-[#050505]/85 p-1 backdrop-blur-md theme-transition"
      style={{
        boxShadow: "0 0 24px -6px var(--accent-glow)",
      }}
      role="group"
      aria-label="Theme color switcher"
    >
      <button
        type="button"
        onClick={() => setTheme("wine")}
        aria-pressed={isWine}
        aria-label="Switch to Wine Red theme"
        className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase theme-transition cursor-pointer ${
          isWine
            ? "bg-[#B3133A]/20 text-[#F5F2F2] border border-[#B3133A]"
            : "border border-transparent text-[#F5F2F2]/60 hover:text-[#F5F2F2]"
        }`}
      >
        <span
          className="h-2 w-2 rounded-full bg-[#B3133A]"
          style={{
            boxShadow: isWine ? "0 0 8px #B3133A" : "none",
          }}
        />
        <span className="hidden sm:inline">Wine</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme("blue")}
        aria-pressed={!isWine}
        aria-label="Switch to Electric Blue theme"
        className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase theme-transition cursor-pointer ${
          !isWine
            ? "bg-[#287BFF]/20 text-[#F5F2F2] border border-[#287BFF]"
            : "border border-transparent text-[#F5F2F2]/60 hover:text-[#F5F2F2]"
        }`}
      >
        <span
          className="h-2 w-2 rounded-full bg-[#287BFF]"
          style={{
            boxShadow: !isWine ? "0 0 8px #287BFF" : "none",
          }}
        />
        <span className="hidden sm:inline">Blue</span>
      </button>
    </div>
  );
}
