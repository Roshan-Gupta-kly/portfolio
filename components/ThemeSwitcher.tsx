"use client";

import { useTheme } from "@/hooks/useTheme";

export function ThemeSwitcher() {
  const { theme, setTheme, mounted } = useTheme();
  const isBlue = !mounted || theme === "blue";

  return (
    <div
      className="fixed top-4 right-4 z-50 flex items-center gap-1 rounded-full border border-[var(--accent)]/25 bg-[#04070c]/80 p-1 backdrop-blur-xl theme-transition sm:top-5 sm:right-6"
      style={{
        boxShadow: "0 0 28px -8px var(--accent-glow), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
      role="group"
      aria-label="Theme color switcher"
    >
      <button
        type="button"
        onClick={() => setTheme("blue")}
        aria-pressed={isBlue}
        aria-label="Switch to Electric Blue theme"
        className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase theme-transition cursor-pointer ${
          isBlue
            ? "border border-[#0EA5FF]/70 bg-[#0EA5FF]/18 text-[#F5F2EE]"
            : "border border-transparent text-[#F5F2EE]/55 hover:text-[#F5F2EE]"
        }`}
        style={{
          boxShadow: isBlue ? "0 0 14px -4px rgba(56, 228, 255, 0.55)" : "none",
        }}
      >
        <span
          className="h-2 w-2 rounded-full bg-[#38E4FF]"
          style={{
            boxShadow: isBlue ? "0 0 8px #38E4FF" : "none",
          }}
        />
        <span className="hidden sm:inline">Electric Blue</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme("wine")}
        aria-pressed={!isBlue}
        aria-label="Switch to Burgundy theme"
        className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase theme-transition cursor-pointer ${
          !isBlue
            ? "border border-[#8C1D40]/85 bg-[#8C1D40]/26 text-[#F5F2EE]"
            : "border border-transparent text-[#F5F2EE]/55 hover:text-[#F5F2EE]"
        }`}
        style={{
          boxShadow: !isBlue ? "0 0 14px -4px rgba(184, 59, 94, 0.6)" : "none",
        }}
      >
        <span
          className="h-2 w-2 rounded-full bg-[#B83B5E]"
          style={{
            boxShadow: !isBlue ? "0 0 8px #B83B5E" : "none",
          }}
        />
        <span className="hidden sm:inline">Burgundy</span>
      </button>
    </div>
  );
}
