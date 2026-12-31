"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

export function ThemeSwitcher() {
  const { theme, surface, setTheme, toggleSurface, mounted } = useTheme();
  const isBlue = !mounted || theme === "blue";
  const isLight = mounted && surface === "light";

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2 sm:top-5 sm:right-6">
      {/* Dark / White background surface toggle */}
      <button
        type="button"
        onClick={toggleSurface}
        aria-pressed={isLight}
        aria-label={isLight ? "Switch to dark background" : "Switch to white background"}
        title={isLight ? "Switch to dark background" : "Switch to white background"}
        className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-xl theme-transition cursor-pointer ${
          isLight
            ? "border-[var(--accent)]/45 bg-white/85 text-[#0b1220] hover:border-[var(--accent)]"
            : "border-[var(--accent)]/25 bg-[#04070c]/80 text-[#F5F2EE] hover:border-[var(--accent)]/60"
        }`}
        style={{
          boxShadow: "0 0 24px -8px var(--accent-glow), inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      >
        {isLight ? (
          <Moon className="h-4 w-4 text-[var(--accent)] theme-transition" aria-hidden="true" />
        ) : (
          <Sun className="h-4 w-4 text-[var(--accent-bright)] theme-transition" aria-hidden="true" />
        )}
      </button>

      {/* Electric Blue / Burgundy accent switcher */}
      <div
        className={`flex items-center gap-1 rounded-full border p-1 backdrop-blur-xl theme-transition ${
          isLight
            ? "border-[var(--accent)]/35 bg-white/85"
            : "border-[var(--accent)]/25 bg-[#04070c]/80"
        }`}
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
              ? isLight
                ? "border border-[#0EA5FF]/70 bg-[#0EA5FF]/15 text-[#0b1220]"
                : "border border-[#0EA5FF]/70 bg-[#0EA5FF]/18 text-[#F5F2EE]"
              : isLight
                ? "border border-transparent text-[#0b1220]/55 hover:text-[#0b1220]"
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
          <span className="hidden lg:inline">Electric Blue</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme("wine")}
          aria-pressed={!isBlue}
          aria-label="Switch to Burgundy theme"
          className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase theme-transition cursor-pointer ${
            !isBlue
              ? isLight
                ? "border border-[#660033]/80 bg-[#660033]/14 text-[#0b1220]"
                : "border border-[#660033]/90 bg-[#660033]/30 text-[#F5F2EE]"
              : isLight
                ? "border border-transparent text-[#0b1220]/55 hover:text-[#0b1220]"
                : "border border-transparent text-[#F5F2EE]/55 hover:text-[#F5F2EE]"
          }`}
          style={{
            boxShadow: !isBlue ? "0 0 14px -4px rgba(102, 0, 51, 0.85)" : "none",
          }}
        >
          <span
            className="h-2 w-2 rounded-full bg-[#660033] ring-1 ring-[#991F5C]/70"
            style={{
              boxShadow: !isBlue ? "0 0 8px #991F5C" : "none",
            }}
          />
          <span className="hidden lg:inline">Burgundy</span>
        </button>
      </div>
    </div>
  );
}
