"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Binary,
  Boxes,
  BrainCircuit,
  Code2,
  Compass,
  Container,
  Database,
  Flame,
  GitBranch,
  Github,
  Globe,
  Layers,
  LineChart,
  Link2,
  Radio,
  Search,
  Server,
  Share2,
  Sparkles,
  Table2,
  Terminal,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { SKILL_CATEGORIES, type SkillIconName } from "@/lib/skills";
import { CircuitBackdrop, HudCorners, SectionHeader, SectionWaveArc } from "@/components/SciFiPrimitives";

const ICON_MAP: Record<SkillIconName, LucideIcon> = {
  code: Code2,
  database: Database,
  binary: Binary,
  table: Table2,
  chart: LineChart,
  brain: BrainCircuit,
  layers: Layers,
  flame: Flame,
  link: Link2,
  sparkles: Sparkles,
  search: Search,
  server: Server,
  workflow: Workflow,
  zap: Zap,
  radio: Radio,
  boxes: Boxes,
  compass: Compass,
  share: Share2,
  gitBranch: GitBranch,
  github: Github,
  container: Container,
  terminal: Terminal,
  barChart: BarChart3,
  globe: Globe,
};

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="relative w-full scroll-mt-24 overflow-hidden bg-[var(--bg-primary)] pt-8 pb-16 theme-transition"
    >
      <CircuitBackdrop />

      {/* Subtle ambient side glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-0 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-22 blur-3xl theme-transition"
        style={{
          background:
            "radial-gradient(circle, var(--accent-glow) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionHeader primary="Technical" accent="Skills" />

          {/* 2x2 glowing glass panel grid anchored by a left HUD node-rail */}
          <div className="relative lg:pl-10">
            {/* Vertical glowing HUD rail (desktop) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-8 bottom-8 left-2.5 hidden w-px lg:block"
              style={{
                background:
                  "linear-gradient(180deg, transparent 0%, var(--accent-bright) 18%, var(--accent) 50%, var(--accent-bright) 82%, transparent 100%)",
                opacity: 0.5,
              }}
            />

            {/* Two glowing circular nodes matching the two rows */}
            {[0, 1].map((nodeIdx) => (
              <span
                key={nodeIdx}
                aria-hidden="true"
                className="pointer-events-none absolute left-[3px] hidden h-3.5 w-3.5 items-center justify-center rounded-full border border-[var(--accent-bright)] bg-[var(--bg-primary)] lg:flex theme-transition"
                style={{
                  top: nodeIdx === 0 ? "22%" : "72%",
                  boxShadow: "0 0 14px var(--accent-glow)",
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-bright)]" />
              </span>
            ))}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {SKILL_CATEGORIES.map((category, catIdx) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: catIdx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="hud-glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-7"
                >
                  <HudCorners className="opacity-65" />

                  {/* Top internal specular glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, var(--accent-bright) 50%, transparent 100%)",
                      opacity: 0.45,
                    }}
                  />

                  {/* Category title */}
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <h3
                      className="text-xs font-semibold tracking-[0.18em] uppercase sm:text-[13px] theme-transition"
                      style={{ color: "var(--accent-bright)" }}
                    >
                      {category.title}
                    </h3>
                    <span className="text-[11px] font-medium tracking-[0.12em] text-[#F5F2EE]/42">
                      {category.items.length}
                    </span>
                  </div>

                  {/* Icon Grid */}
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {category.items.map((skill) => {
                      const Icon = ICON_MAP[skill.icon];
                      return (
                        <div
                          key={skill.name}
                          className="group flex flex-col items-center justify-start gap-2.5 rounded-xl border border-transparent bg-white/[0.015] px-2 py-3 text-center theme-transition hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)]/55"
                        >
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent)]/22 bg-[#040a14]/70 theme-transition group-hover:border-[var(--accent-bright)]/70"
                            style={{
                              boxShadow: "0 0 14px -8px var(--accent-glow)",
                            }}
                          >
                            <Icon
                              className="h-5 w-5 stroke-[1.6] text-[#F5F2EE]/90 theme-transition group-hover:text-[var(--accent-bright)]"
                              aria-hidden="true"
                            />
                          </div>
                          <span className="text-[11px] font-medium leading-tight text-[#F5F2EE]/80 theme-transition group-hover:text-[#F5F2EE]">
                            {skill.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="mt-14">
        <SectionWaveArc flip />
      </div>
    </section>
  );
}
