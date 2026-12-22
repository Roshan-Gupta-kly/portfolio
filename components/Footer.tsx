"use client";

import { ArrowUp } from "lucide-react";
import { PROFILE } from "@/lib/constants";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-[#1a1a1a] bg-[#050505]">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row sm:px-8">
        {/* Left: RG monogram & copyright */}
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight select-none"
          >
            <span className="text-[#F5F2F2]">R</span>
            <span className="text-[var(--accent)] theme-transition">G</span>
          </span>
          <p className="text-xs text-[#F5F2F2]/65">{PROFILE.copyright}</p>
        </div>

        {/* Center motto */}
        <p className="text-xs font-medium tracking-[0.16em] text-[#F5F2F2]/65 uppercase">
          {PROFILE.footerMotto}
        </p>

        {/* Right: scroll to top */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent)]/60 text-[#F5F2F2] theme-transition hover:bg-[var(--accent)] cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
