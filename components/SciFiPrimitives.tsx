"use client";

interface SectionHeaderProps {
  primary: string;
  accent: string;
  subtitle?: string;
}

export function SectionHeader({ primary, accent, subtitle }: SectionHeaderProps) {
  return (
    <div className="mb-10 sm:mb-12">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="h-[2px] w-9 shrink-0 rounded-full theme-transition sm:w-11"
          style={{
            background: "linear-gradient(90deg, var(--accent) 0%, var(--accent-bright) 100%)",
            boxShadow: "0 0 12px var(--accent-glow)",
          }}
        />
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-[0.07em] uppercase sm:text-[2.1rem]">
          <span className="text-[#F5F2EE]">{primary} </span>
          <span
            className="theme-transition"
            style={{
              color: "var(--accent-bright)",
              textShadow: "0 0 22px var(--accent-glow)",
            }}
          >
            {accent}
          </span>
        </h2>
        <span
          aria-hidden="true"
          className="hidden h-px flex-1 bg-gradient-to-r from-[var(--accent)]/35 via-[var(--accent)]/10 to-transparent sm:block theme-transition"
        />
      </div>
      {subtitle && (
        <p className="mt-3 max-w-2xl pl-[52px] text-sm text-[#F5F2EE]/60 sm:pl-[60px]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/**
 * Subtle sweeping glowing wave separator placed between major sections
 * to echo the cosmic energy arcs in the reference visual without heavy neon.
 */
export function SectionWaveArc({ flip = false }: { flip?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto h-14 w-full max-w-7xl overflow-hidden opacity-75"
    >
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className={`h-full w-full ${flip ? "-scale-x-100" : ""}`}
        fill="none"
      >
        <defs>
          <linearGradient id={`wave-grad-${flip ? "b" : "a"}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
            <stop offset="35%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="52%" stopColor="var(--accent-bright)" stopOpacity="0.58" />
            <stop offset="72%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 0 64 Q 360 12 720 42 T 1440 24"
          stroke={`url(#wave-grad-${flip ? "b" : "a"})`}
          strokeWidth="1.25"
        />
        <path
          d="M 0 72 Q 420 28 840 50 T 1440 38"
          stroke={`url(#wave-grad-${flip ? "b" : "a"})`}
          strokeWidth="0.7"
          opacity="0.5"
        />
      </svg>
    </div>
  );
}

/**
 * Subtle circuit-board trace ornament anchored in section corners.
 */
export function CircuitBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Faded architectural grid */}
      <div
        className="hud-grid-bg absolute inset-0 opacity-45"
        style={{
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, black 0%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, black 0%, transparent 82%)",
        }}
      />
      {/* Left circuit trace */}
      <svg
        viewBox="0 0 260 220"
        className="absolute top-12 left-0 hidden h-52 w-64 opacity-20 lg:block"
        fill="none"
      >
        <path
          d="M 0 36 H 68 L 96 64 H 168 L 194 90 H 238"
          stroke="var(--accent-bright)"
          strokeWidth="1"
        />
        <path
          d="M 0 58 H 52 L 82 88 H 146"
          stroke="var(--accent)"
          strokeWidth="0.9"
        />
        <circle cx="238" cy="90" r="2.8" fill="var(--accent-bright)" />
        <circle cx="146" cy="88" r="2.4" fill="var(--accent)" />
        <path
          d="M 0 148 H 46 L 76 178 H 132"
          stroke="var(--accent)"
          strokeWidth="0.8"
          opacity="0.7"
        />
        <circle cx="132" cy="178" r="2.2" fill="var(--accent-bright)" />
      </svg>
      {/* Right circuit trace */}
      <svg
        viewBox="0 0 260 220"
        className="absolute right-0 bottom-10 hidden h-52 w-64 -scale-x-100 opacity-20 lg:block"
        fill="none"
      >
        <path
          d="M 0 42 H 72 L 106 76 H 184 L 210 102 H 244"
          stroke="var(--accent-bright)"
          strokeWidth="1"
        />
        <path
          d="M 0 120 H 58 L 90 152 H 162"
          stroke="var(--accent)"
          strokeWidth="0.85"
        />
        <circle cx="244" cy="102" r="2.6" fill="var(--accent-bright)" />
        <circle cx="162" cy="152" r="2.2" fill="var(--accent)" />
      </svg>
    </div>
  );
}

/**
 * Tiny L-shaped HUD corner brackets for futuristic framing.
 */
export function HudCorners({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <span className="absolute top-0 left-0 h-3 w-3 rounded-tl-xl border-t border-l border-[var(--accent-bright)]/55 theme-transition" />
      <span className="absolute top-0 right-0 h-3 w-3 rounded-tr-xl border-t border-r border-[var(--accent-bright)]/55 theme-transition" />
      <span className="absolute bottom-0 left-0 h-3 w-3 rounded-bl-xl border-b border-l border-[var(--accent-bright)]/55 theme-transition" />
      <span className="absolute right-0 bottom-0 h-3 w-3 rounded-br-xl border-r border-b border-[var(--accent-bright)]/55 theme-transition" />
    </div>
  );
}
