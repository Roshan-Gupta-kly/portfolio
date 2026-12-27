"use client";

import { ArrowUp } from "lucide-react";
import { PROFILE } from "@/lib/constants";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden border-t border-[var(--accent)]/25 bg-transparent theme-transition">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--accent-bright) 50%, transparent 100%)",
          opacity: 0.32,
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row sm:px-8">
        {/* Left: RG monogram & copyright */}
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 font-[family-name:var(--font-space-grotesk)] text-base font-bold tracking-tight select-none theme-transition"
            style={{ boxShadow: "0 0 18px -6px var(--accent-glow)" }}
          >
            <span className="text-[#F5F2EE]">R</span>
            <span
              className="theme-transition"
              style={{ color: "var(--accent-bright)" }}
            >
              G
            </span>
          </span>
          <p className="text-xs text-[#F5F2EE]/65">{PROFILE.copyright}</p>
        </div>

        {/* Center motto */}
        <p className="text-[11px] font-medium tracking-[0.2em] text-[#F5F2EE]/62 uppercase">
          {PROFILE.footerMotto}
        </p>

        {/* Right: scroll to top */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="group flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-bright)]/50 bg-[var(--accent-soft)]/45 text-[#F5F2EE] theme-transition hover:bg-[var(--accent-bright)] hover:text-[#03060a] cursor-pointer"
          style={{ boxShadow: "0 0 18px -6px var(--accent-glow)" }}
        >
          <ArrowUp
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </footer>
  );
}
