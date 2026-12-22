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
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-24 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6 }}
      >
        {/* Heading */}
        <div className="mb-12 flex items-center gap-4">
          <span
            aria-hidden="true"
            className="h-[2px] w-10 bg-[var(--accent)] theme-transition"
            style={{ boxShadow: "0 0 12px var(--accent-glow)" }}
          />
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-[0.06em] uppercase sm:text-4xl">
            <span className="text-[#F5F2F2]">Technical </span>
            <span className="text-[var(--accent)] theme-transition">Skills</span>
          </h2>
        </div>

        {/* Four categorized card grids */}
        <div className="space-y-10">
          {SKILL_CATEGORIES.map((category) => (
            <div key={category.id}>
              <h3 className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-[#F5F2F2]/75 uppercase sm:text-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] theme-transition" />
                {category.title}
              </h3>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {category.items.map((skill) => {
                  const Icon = ICON_MAP[skill.icon];
                  return (
                    <div
                      key={skill.name}
                      className="group flex flex-col items-center justify-center gap-3 rounded-xl border border-[#1a1a1a] bg-[#050505] px-4 py-5 text-center theme-transition hover:border-[var(--accent)]"
                      style={{
                        boxShadow: "inset 0 0 0 1px rgba(245,242,242,0.02)",
                      }}
                    >
                      <Icon
                        className="h-6 w-6 stroke-[1.6] text-[#F5F2F2] theme-transition group-hover:text-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium tracking-wide text-[#F5F2F2]/85 sm:text-sm">
                        {skill.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
