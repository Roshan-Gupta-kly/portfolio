"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, BrainCircuit, Database, RotateCcw } from "lucide-react";
import { PROFILE } from "@/lib/constants";
import { useTheme } from "@/hooks/useTheme";
import { useMousePosition } from "@/hooks/useMousePosition";
import { assemblyAudio } from "@/lib/assemblyAudio";

const RobotScene = dynamic(() => import("@/components/RobotScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className="h-60 w-60 rounded-full border border-[var(--accent-bright)]/35 opacity-55 theme-transition"
        style={{ boxShadow: "0 0 70px -12px var(--accent-glow)" }}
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

type AssemblyPhase = "assembling" | "ignition" | "complete";

export function HeroSection({ hasCustomModel }: HeroSectionProps) {
  const { tokens } = useTheme();
  const mouse = useMousePosition();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [assemblyPhase, setAssemblyPhase] = useState<AssemblyPhase>("assembling");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    if (mq.matches) {
      setAssemblyPhase("complete");
    }
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        setAssemblyPhase("complete");
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleAssemblyPhase = useCallback((phase: AssemblyPhase) => {
    setAssemblyPhase(phase);
  }, []);

  const handleReplay = useCallback(() => {
    if (reducedMotion) return;
    assemblyAudio.unlock();
    setAssemblyPhase("assembling");
    setReplayKey((prev) => prev + 1);
  }, [reducedMotion]);

  // Show hero typography smoothly starting on reactor ignition (or immediately if reduced motion)
  const textRevealed =
    reducedMotion || assemblyPhase === "ignition" || assemblyPhase === "complete";

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full flex-col items-center justify-end overflow-x-clip bg-[var(--bg-primary)] pt-[124px] pb-12 theme-transition md:pt-[154px] md:pb-10"
    >
      {/* Subtle architectural lab grid fading into deep background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] theme-transition"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--accent-bright) 1px, transparent 1px), linear-gradient(to bottom, var(--accent-bright) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 68% 58% at 50% 42%, black 0%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 58% at 50% 42%, black 0%, transparent 78%)",
        }}
      />

      {/* Ambient halo glow behind the robot stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] left-1/2 h-[540px] w-[760px] -translate-x-1/2 opacity-35 blur-3xl theme-transition"
        style={{
          background:
            "radial-gradient(ellipse 52% 48% at 50% 48%, var(--accent-glow) 0%, transparent 74%)",
        }}
      />

      {/* Bottom floor horizon illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[38vh] opacity-30 theme-transition"
        style={{
          background:
            "radial-gradient(ellipse 62% 52% at 50% 100%, var(--accent-glow) 0%, transparent 70%)",
        }}
      />

      {/* Centered 3D Humanoid Robot & Holographic Platform Stage */}
      <div className="relative z-10 h-[380px] w-full max-w-6xl overflow-hidden sm:h-[430px] lg:h-[470px]">
        <RobotScene
          accentColor={tokens.accent}
          accentBright={tokens.accentBright}
          mouseX={mouse.normalizedX}
          mouseY={mouse.normalizedY}
          hasCustomModel={hasCustomModel}
          reducedMotion={reducedMotion}
          replayKey={replayKey}
          onAssemblyPhase={handleAssemblyPhase}
        />

        {/* Subtle bottom & side fade into page surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent theme-transition"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--bg-primary)] to-transparent theme-transition"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--bg-primary)] to-transparent theme-transition"
        />

        {/* Optional minimal Replay Assembly button (appears cleanly once suit finishes locking) */}
        {!reducedMotion && assemblyPhase === "complete" && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={handleReplay}
            aria-label="Replay robot assembly animation"
            title="Replay Assembly"
            className="absolute right-4 bottom-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--bg-primary)]/70 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#F5F2EE]/70 uppercase backdrop-blur-md theme-transition hover:border-[var(--accent-bright)]/70 hover:text-[#F5F2EE] cursor-pointer sm:right-6 sm:bottom-5"
          >
            <RotateCcw className="h-3 w-3 text-[var(--accent-bright)] theme-transition" aria-hidden="true" />
            <span className="hidden sm:inline">Replay</span>
          </motion.button>
        )}
      </div>

      {/* Hero Typography & Three Skill Indicators — synchronized with ignition */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={textRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 -mt-3 flex w-full max-w-4xl flex-col items-center px-6 text-center"
      >
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-[2.6rem] leading-[1.02] font-bold tracking-[0.09em] uppercase sm:text-6xl lg:text-[4.65rem]">
          <span className="text-[#F5F2EE]">{PROFILE.firstName} </span>
          <span
            className="theme-transition"
            style={{
              color: "var(--accent-bright)",
              textShadow: "0 0 26px var(--accent-glow), 0 0 56px var(--accent-soft)",
            }}
          >
            {PROFILE.lastName}
          </span>
        </h1>

        {/* Role Line Flanked by Precision HUD Rules */}
        <div className="mt-4 flex w-full max-w-[44rem] items-center justify-center gap-4 sm:gap-6">
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-gradient-to-r from-transparent via-[var(--accent)]/60 to-[var(--accent-bright)] sm:block theme-transition"
          />
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#F5F2EE]/90 uppercase sm:text-[13px]">
            {PROFILE.roleLine}
          </p>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-gradient-to-l from-transparent via-[var(--accent)]/60 to-[var(--accent-bright)] sm:block theme-transition"
          />
        </div>

        {/* Tagline */}
        <p className="mt-3 max-w-xl text-sm font-normal tracking-[0.02em] text-[#F5F2EE]/68 sm:text-[15px]">
          {PROFILE.tagline}
        </p>

        {/* Three Minimal Skill Indicators */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-y-4">
          {HERO_PILLARS.map(({ label, Icon }, idx) => (
            <motion.div
              key={label}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={textRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{
                duration: 0.55,
                delay: reducedMotion ? 0 : 0.14 + idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center"
            >
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="mx-6 hidden h-10 w-px bg-gradient-to-b from-transparent via-[var(--accent-bright)]/65 to-transparent sm:block theme-transition"
                />
              )}
              <div className="group flex min-w-[138px] flex-col items-center gap-2 px-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)]/50 theme-transition group-hover:border-[var(--accent-bright)]/70"
                  style={{ boxShadow: "0 0 18px -6px var(--accent-glow)" }}
                >
                  <Icon
                    className="h-5 w-5 stroke-[1.6] theme-transition"
                    style={{ color: "var(--accent-bright)" }}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-xs font-medium tracking-[0.08em] text-[#F5F2EE]/82">
                  {label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
