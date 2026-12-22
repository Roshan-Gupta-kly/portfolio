"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, BrainCircuit, Database } from "lucide-react";
import { PROFILE } from "@/lib/constants";
import { useTheme } from "@/hooks/useTheme";
import { useMousePosition } from "@/hooks/useMousePosition";

const RobotScene = dynamic(() => import("@/components/RobotScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className="h-56 w-56 rounded-full border border-[var(--accent)]/40 opacity-50 theme-transition"
        style={{ boxShadow: "0 0 60px -10px var(--accent-glow)" }}
      />
    </div>
  ),
});

interface HeroSectionProps {
  hasCustomModel: boolean;
}

const HERO_PILLARS = [
  { label: "Data Science", Icon: BarChart3 },
  { label: "Data Engineering", Icon: Database },
  { label: "Machine Learning & AI", Icon: BrainCircuit },
];

export function HeroSection({ hasCustomModel }: HeroSectionProps) {
  const { tokens } = useTheme();
  const mouse = useMousePosition();
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-clip bg-[#050505] pt-24 pb-16 sm:pt-32"
    >
      {/* Subtle bottom atmospheric theme glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] opacity-35 theme-transition"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 100%, var(--accent-glow) 0%, transparent 72%)",
        }}
      />

      {/* Centered 3D Robot Platform Canvas */}
      <div className="relative z-10 h-[360px] w-full max-w-5xl overflow-hidden sm:h-[430px] lg:h-[470px]">
        <RobotScene
          accentColor={tokens.accent}
          mouseX={mouse.normalizedX}
          mouseY={mouse.normalizedY}
          hasCustomModel={hasCustomModel}
          reducedMotion={reducedMotion}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050505] to-transparent"
        />
      </div>

      {/* Hero Identity Directly Below 3D Platform */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 mt-1 flex w-full max-w-4xl flex-col items-center px-6 text-center"
      >
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-[0.06em] uppercase sm:text-6xl lg:text-7xl">
          <span className="text-[#F5F2F2]">{PROFILE.firstName} </span>
          <span
            className="theme-transition"
            style={{
              color: "var(--accent)",
              textShadow: "0 0 28px var(--accent-glow)",
            }}
          >
            {PROFILE.lastName}
          </span>
        </h1>

        {/* Subtitle flanked by thin theme lines */}
        <div className="mt-4 flex w-full max-w-2xl items-center justify-center gap-4 sm:gap-6">
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-[var(--accent)]/80 sm:block theme-transition"
          />
          <p className="text-xs font-medium tracking-[0.14em] text-[#F5F2F2]/90 uppercase sm:text-sm">
            {PROFILE.roleLine}
          </p>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-[var(--accent)]/80 sm:block theme-transition"
          />
        </div>

        {/* Tagline */}
        <p className="mt-4 max-w-xl text-sm text-[#F5F2F2]/70 sm:text-base">
          {PROFILE.tagline}
        </p>

        {/* Three minimal category indicators with thin vertical dividers */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-y-4">
          {HERO_PILLARS.map(({ label, Icon }, idx) => (
            <div key={label} className="flex items-center">
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="mx-5 hidden h-10 w-px bg-[var(--accent)]/70 sm:block theme-transition"
                />
              )}
              <div className="flex min-w-[130px] flex-col items-center gap-2 px-3">
                <Icon
                  className="h-6 w-6 stroke-[1.6] theme-transition"
                  style={{ color: "var(--accent)" }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium tracking-wide text-[#F5F2F2]/85">
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
